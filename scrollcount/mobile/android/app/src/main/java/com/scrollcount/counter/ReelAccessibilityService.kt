package com.scrollcount.counter

import android.accessibilityservice.AccessibilityService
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

    // Debounced hide mechanism to prevent transient UI/keyboards from making overlay vanish
    private val hideOverlayRunnable = Runnable {
        if (activePackageName != null) {
            activePackageName = null
            isCurrentlyInReelScreen = false
            notifyForegroundAppChanged(null)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        Log.i("ReelAccessibility", "ReelAccessibilityService connected and ready")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return

        val pkgName = event.packageName?.toString() ?: return

        // 1. If it's a transient system package (keyboard, system UI, volume, sharesheet), DO NOT hide
        if (isTransientOrSystemPackage(pkgName)) {
            return
        }

        // 2. If it's not a target app (e.g. user went to Home, WhatsApp, etc.), schedule a debounced hide
        if (!isTargetApp(pkgName)) {
            if (activePackageName != null) {
                // Wait 1500ms before hiding to prevent accidental vanishing during quick transitions
                mainHandler.removeCallbacks(hideOverlayRunnable)
                mainHandler.postDelayed(hideOverlayRunnable, HIDE_DEBOUNCE_MS)
            }
            return
        }

        // 3. User is in target app: cancel any pending hide!
        mainHandler.removeCallbacks(hideOverlayRunnable)

        // Show overlay if newly entering or if overlay was hidden
        if (activePackageName != pkgName) {
            activePackageName = pkgName
            notifyForegroundAppChanged(pkgName)
        }

        val now = SystemClock.uptimeMillis()

        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED,
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> {
                // Verify screen hierarchy context
                try {
                    val root = rootInActiveWindow
                    val source = event.source
                    val isReel = ReelDetectionRules.isAppReelScreen(pkgName, root, source)
                    if (isReel) {
                        isCurrentlyInReelScreen = true
                        lastReelDetectedTimestamp = now
                    } else if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
                        // Only reset state immediately if a major new window state opened that is clearly not a reel
                        if (now - lastReelDetectedTimestamp > REEL_GRACE_PERIOD_MS) {
                            isCurrentlyInReelScreen = false
                        }
                    }
                    root?.recycle()
                    source?.recycle()
                } catch (e: Exception) {
                    Log.w("ReelAccessibility", "Error checking window content", e)
                }
            }

            AccessibilityEvent.TYPE_VIEW_SCROLLED -> {
                // Process scroll event if inside a verified reel interface
                if (now - lastScrollTimestamp >= ReelDetectionRules.SWIPE_DEBOUNCE_MS) {
                    var isReel = isCurrentlyInReelScreen || (now - lastReelDetectedTimestamp <= REEL_GRACE_PERIOD_MS)

                    // Secondary check: examine the scrolling view or active window directly
                    if (!isReel) {
                        try {
                            val source = event.source
                            val root = rootInActiveWindow
                            isReel = ReelDetectionRules.isAppReelScreen(pkgName, root, source)
                            source?.recycle()
                            root?.recycle()
                        } catch (e: Exception) {
                            Log.w("ReelAccessibility", "Error checking scroll root", e)
                        }
                    }

                    if (isReel) {
                        // Check if it's purely horizontal scrolling (e.g. story swiping)
                        val isPureHorizontal = event.scrollDeltaX != 0 && event.scrollDeltaY == 0
                        if (!isPureHorizontal) {
                            lastScrollTimestamp = now
                            lastReelDetectedTimestamp = now
                            isCurrentlyInReelScreen = true
                            handleReelSwipe(pkgName)
                        }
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

                Log.d("ReelAccessibility", "Reel swipe counted: $appKey -> $updatedCount")

                // Update floating overlay service
                FloatingCounterService.updateCount(applicationContext, updatedCount, appKey)

                // Notify React Native bridge event emitter
                ScrollCounterModule.notifyReelCountChanged(updatedCount, appKey)
            } catch (e: Exception) {
                Log.e("ReelAccessibility", "Error handling reel swipe", e)
            }
        }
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
        private const val HIDE_DEBOUNCE_MS = 1500L
        private const val REEL_GRACE_PERIOD_MS = 3000L

        var instance: ReelAccessibilityService? = null
            private set

        fun isRunning(): Boolean = instance != null
    }
}
