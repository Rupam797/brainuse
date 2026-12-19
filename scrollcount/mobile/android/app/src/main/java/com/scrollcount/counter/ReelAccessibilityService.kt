package com.scrollcount.counter

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import androidx.core.content.ContextCompat
import com.scrollcount.db.AppDatabase
import com.scrollcount.db.DailyStatsEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class ReelAccessibilityService : AccessibilityService() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val mainHandler = Handler(Looper.getMainLooper())
    private var lastScrollTimestamp = 0L
    private var activePackageName: String? = null
    private var isCurrentlyInReelScreen = false
    private var lastReelDetectedTimestamp = 0L
    private var isHideScheduled = false

    @Volatile
    private var cachedDateStr: String = ""

    @Volatile
    private var cachedTotalTodayReels: Int = 0

    @Volatile
    private var lastLockActionTimestamp: Long = 0L

    // Debounced hide mechanism: runs when exiting target apps (Instagram, YouTube, Facebook)
    private val hideOverlayRunnable = Runnable {
        isHideScheduled = false
        if (activePackageName != null) {
            activePackageName = null
            isCurrentlyInReelScreen = false
            notifyForegroundAppChanged(null)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        refreshTodayTotalCache()
        Log.i("ReelAccessibility", "ReelAccessibilityService connected and ready")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return

        // 1. Identify what app is currently in the active foreground window
        val activeRoot = try { rootInActiveWindow } catch (_: Exception) { null }
        val foregroundPkg = activeRoot?.packageName?.toString() ?: event.packageName?.toString() ?: return
        activeRoot?.recycle()

        // 2. Ignore transient system packages (keyboards, volume controls, share sheets)
        if (isTransientOrSystemPackage(foregroundPkg)) {
            return
        }

        // 3. Check if the active window is one of our target apps (Instagram, YouTube, Facebook)
        if (!isTargetApp(foregroundPkg)) {
            // User left target apps (e.g. Home screen, app switcher, other apps)
            if (activePackageName != null && !isHideScheduled) {
                isHideScheduled = true
                mainHandler.postDelayed(hideOverlayRunnable, HIDE_DEBOUNCE_MS)
            }
            return
        }

        // 4. User IS actively viewing a target app! Cancel any pending hide
        if (isHideScheduled) {
            mainHandler.removeCallbacks(hideOverlayRunnable)
            isHideScheduled = false
        }

        // Refresh daily cache on midnight rollover
        val currentDateStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        if (cachedDateStr != currentDateStr) {
            refreshTodayTotalCache()
        }

        // Pro Auto-Lock: Close & block Instagram, Facebook, or YouTube if daily limit is crossed
        if (isAutoLockArmedAndExceeded(currentDateStr)) {
            enforceAppBlock(foregroundPkg)
            return
        }

        // Show overlay if newly entering target app or if it was hidden
        if (activePackageName != foregroundPkg) {
            activePackageName = foregroundPkg
            notifyForegroundAppChanged(foregroundPkg)
        }

        val now = SystemClock.uptimeMillis()

        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED,
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> {
                // Verify screen hierarchy context
                try {
                    val root = rootInActiveWindow
                    val source = event.source
                    val isReel = ReelDetectionRules.isAppReelScreen(foregroundPkg, root, source)
                    if (isReel) {
                        isCurrentlyInReelScreen = true
                        lastReelDetectedTimestamp = now
                    } else if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED ||
                        (ReelDetectionRules.getAppKey(foregroundPkg) == "facebook" &&
                            ReelDetectionRules.Facebook.isCommentsOpen(root))
                    ) {
                        isCurrentlyInReelScreen = false
                    }
                    if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED &&
                        ReelDetectionRules.getAppKey(foregroundPkg) == "facebook"
                    ) {
                        Log.i(
                            "ReelAccessibility",
                            "FB window state: isReel=$isReel, cls=${event.className}, srcId=${source?.viewIdResourceName}"
                        )
                    }
                    root?.recycle()
                    source?.recycle()
                } catch (e: Exception) {
                    Log.w("ReelAccessibility", "Error checking window content", e)
                }
            }

            AccessibilityEvent.TYPE_VIEW_SELECTED -> {
                val eventPkg = event.packageName?.toString() ?: foregroundPkg
                if (ReelDetectionRules.getAppKey(eventPkg) == "facebook") {
                    val src = event.source
                    Log.i(
                        "ReelAccessibility",
                        "FB selected: inReel=$isCurrentlyInReelScreen, srcClass=${src?.className}, srcId=${src?.viewIdResourceName}, from=${event.fromIndex}, to=${event.toIndex}"
                    )
                    src?.recycle()
                }
            }

            AccessibilityEvent.TYPE_VIEW_SCROLLED -> {
                // Ensure scroll event actually came from the target package
                val eventPkg = event.packageName?.toString() ?: foregroundPkg
                if (!isTargetApp(eventPkg)) return

                val appKey = ReelDetectionRules.getAppKey(eventPkg)
                val source = event.source

                // 1. HARD DISQUALIFICATION: If the scrolling node is a known non-reel feed
                // (Home feed, search results, comments, stories, profile) or horizontal-only scroller
                val isDisqualifiedFeed = ReelDetectionRules.isNonReelScrollSource(source, appKey)
                val isHorizOnly = appKey == "facebook" && ReelDetectionRules.Facebook.isHorizontalOnlyScrollNode(source)
                if (isDisqualifiedFeed || isHorizOnly) {
                    if (appKey == "facebook") {
                        Log.i(
                            "ReelAccessibility",
                            "FB scroll disqualified: feed=$isDisqualifiedFeed, horiz=$isHorizOnly, srcClass=${source?.className}, srcId=${source?.viewIdResourceName}"
                        )
                    }
                    isCurrentlyInReelScreen = false
                    source?.recycle()
                    return
                }

                // 2. Strict verification: Is this actually a Reel / Shorts swipe?
                val root = try { rootInActiveWindow } catch (_: Exception) { null }
                var isReelSwipe = ReelDetectionRules.isVerifiedReelSwipe(eventPkg, root, source)

                // Mid-fling grace fallback for Facebook when active Reels state was just verified
                if (!isReelSwipe &&
                    appKey == "facebook" &&
                    isCurrentlyInReelScreen &&
                    (now - lastReelDetectedTimestamp <= REEL_GRACE_PERIOD_MS) &&
                    !ReelDetectionRules.Facebook.isCommentsOpen(root)
                ) {
                    isReelSwipe = true
                }

                if (appKey == "facebook") {
                    Log.i(
                        "ReelAccessibility",
                        "FB scroll eval: verified=$isReelSwipe, inReel=$isCurrentlyInReelScreen, srcClass=${source?.className}, srcId=${source?.viewIdResourceName}, dx=${event.scrollDeltaX}, dy=${event.scrollDeltaY}, from=${event.fromIndex}, to=${event.toIndex}"
                    )
                }

                root?.recycle()
                source?.recycle()

                if (!isReelSwipe) {
                    return
                }

                // 3. Debounce window to ensure one swipe gesture equals strictly one count
                if (now - lastScrollTimestamp >= ReelDetectionRules.SWIPE_DEBOUNCE_MS) {
                    val isPureHorizontal = event.scrollDeltaX != 0 && event.scrollDeltaY == 0
                    if (!isPureHorizontal) {
                        lastScrollTimestamp = now
                        lastReelDetectedTimestamp = now
                        isCurrentlyInReelScreen = true
                        handleReelSwipe(eventPkg)
                    } else if (appKey == "facebook") {
                        Log.i("ReelAccessibility", "FB scroll skipped: pureHorizontal dx=${event.scrollDeltaX}")
                    }
                }
            }
        }
    }

    private fun isTargetApp(packageName: String): Boolean {
        return ReelDetectionRules.isTargetPackage(packageName)
    }

    private fun isTransientOrSystemPackage(packageName: String): Boolean {
        return packageName == "android" ||
                packageName.startsWith("com.android.systemui") ||
                packageName.startsWith("com.android.inputmethod") ||
                packageName.startsWith("com.google.android.inputmethod") ||
                packageName.startsWith("com.samsung.android.honeyboard") ||
                packageName.startsWith("com.oppo.keyboard") ||
                packageName.startsWith("com.oplus.keyboard") ||
                packageName.startsWith("com.baidu.input") ||
                packageName.startsWith("com.touchtype.swiftkey") ||
                packageName.startsWith("com.google.android.gms") ||
                packageName.startsWith("com.android.intentresolver") ||
                packageName.startsWith("com.oplus.audiorelated") ||
                packageName.startsWith("com.coloros.safecenter") ||
                packageName.startsWith("com.oplus.safecenter") ||
                packageName.startsWith("com.oplus.gesture")
    }

    override fun onInterrupt() {
        // Required by AccessibilityService
    }

    override fun onDestroy() {
        super.onDestroy()
        mainHandler.removeCallbacks(hideOverlayRunnable)
        isHideScheduled = false
        instance = null
    }

    private fun handleReelSwipe(packageName: String) {
        val appKey = ReelDetectionRules.getAppKey(packageName)
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        serviceScope.launch {
            try {
                val db = AppDatabase.getDatabase(applicationContext)
                val dao = db.dailyStatsDao()

                val existing = dao.getStat(appKey, todayStr)
                val updatedCount: Int

                if (existing != null) {
                    dao.incrementReelCount(appKey, todayStr, 1)
                    updatedCount = existing.reelsCount + 1
                } else {
                    val newStat = DailyStatsEntity(
                        appName = appKey,
                        date = todayStr,
                        reelsCount = 1,
                        secondsSpent = 0,
                        synced = false
                    )
                    dao.upsert(newStat)
                    updatedCount = 1
                }

                val todayStats = dao.getStatsForDate(todayStr)
                val totalTodayReels = todayStats.sumOf { it.reelsCount }
                cachedDateStr = todayStr
                cachedTotalTodayReels = totalTodayReels

                Log.d("ReelAccessibility", "Reel swipe counted: $appKey -> $updatedCount (today total=$totalTodayReels)")

                // Update floating overlay service
                FloatingCounterService.updateCount(applicationContext, updatedCount, appKey)

                // Notify React Native bridge event emitter
                ScrollCounterModule.notifyReelCountChanged(updatedCount, appKey)

                // Pro Auto-Lock: Immediately close the app if user just crossed daily limit
                if (isAutoLockArmedAndExceeded(todayStr)) {
                    mainHandler.post {
                        enforceAppBlock(packageName)
                    }
                }
            } catch (e: Exception) {
                Log.e("ReelAccessibility", "Error handling reel swipe", e)
            }
        }
    }

    private fun refreshTodayTotalCache() {
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        serviceScope.launch {
            try {
                val db = AppDatabase.getDatabase(applicationContext)
                val stats = db.dailyStatsDao().getStatsForDate(todayStr)
                cachedDateStr = todayStr
                cachedTotalTodayReels = stats.sumOf { it.reelsCount }
            } catch (e: Exception) {
                Log.w("ReelAccessibility", "Error refreshing today total cache", e)
            }
        }
    }

    private fun isAutoLockArmedAndExceeded(todayStr: String): Boolean {
        val prefs = applicationContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        val isPro = prefs.getBoolean("is_pro_subscribed", false)
        val autoBlockEnabled = prefs.getBoolean("auto_block_enabled", true)
        val dailyLimit = prefs.getInt("daily_limit_goal", 100)
        if (!isPro || !autoBlockEnabled || dailyLimit <= 0) return false
        return cachedDateStr == todayStr && cachedTotalTodayReels >= dailyLimit
    }

    private fun enforceAppBlock(packageName: String) {
        val now = SystemClock.uptimeMillis()
        if (now - lastLockActionTimestamp < LOCK_THROTTLE_MS) return
        lastLockActionTimestamp = now

        val prefs = applicationContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        val dailyLimit = prefs.getInt("daily_limit_goal", 100)
        val totalReels = cachedTotalTodayReels
        val appKey = ReelDetectionRules.getAppKey(packageName)

        Log.i("ReelAccessibility", "Daily limit exceeded ($totalReels/$dailyLimit) -> blocking $appKey")

        if (activePackageName != null) {
            activePackageName = null
            isCurrentlyInReelScreen = false
            notifyForegroundAppChanged(null)
        }

        performGlobalAction(GLOBAL_ACTION_HOME)

        mainHandler.postDelayed({
            try {
                val lockIntent = Intent(applicationContext, LimitBlockedActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                    putExtra(LimitBlockedActivity.EXTRA_BLOCKED_APP, appKey)
                    putExtra(LimitBlockedActivity.EXTRA_TOTAL_REELS, totalReels)
                    putExtra(LimitBlockedActivity.EXTRA_DAILY_LIMIT, dailyLimit)
                }
                applicationContext.startActivity(lockIntent)
            } catch (e: Exception) {
                Log.e("ReelAccessibility", "Error launching LimitBlockedActivity", e)
            }
        }, 140L)
    }

    private fun notifyForegroundAppChanged(packageName: String?) {
        try {
            val appKey = if (packageName != null) ReelDetectionRules.getAppKey(packageName) else null
            val intent = Intent(this, FloatingCounterService::class.java).apply {
                action = if (packageName != null) {
                    FloatingCounterService.ACTION_SHOW_OVERLAY
                } else {
                    FloatingCounterService.ACTION_HIDE_OVERLAY
                }
                putExtra(FloatingCounterService.EXTRA_APP_NAME, appKey ?: packageName)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(this, intent)
            } else {
                startService(intent)
            }
        } catch (e: Exception) {
            Log.e("ReelAccessibility", "Error starting FloatingCounterService", e)
        }
    }

    companion object {
        private const val HIDE_DEBOUNCE_MS = 200L
        private const val REEL_GRACE_PERIOD_MS = 3000L
        private const val LOCK_THROTTLE_MS = 1200L

        var instance: ReelAccessibilityService? = null
            private set

        fun isRunning(): Boolean = instance != null

        fun refreshCachedLimitState(context: Context) {
            instance?.refreshTodayTotalCache()
        }
    }
}
