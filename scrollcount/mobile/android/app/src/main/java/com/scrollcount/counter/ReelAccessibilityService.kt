package com.scrollcount.counter

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.os.SystemClock
import android.view.accessibility.AccessibilityEvent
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
    private var lastScrollTimestamp = 0L
    private var activePackageName: String? = null
    private var isCurrentlyInReelScreen = false

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return

        val pkgName = event.packageName?.toString() ?: return
        if (pkgName != ReelDetectionRules.PACKAGE_INSTAGRAM && pkgName != ReelDetectionRules.PACKAGE_FACEBOOK) {
            // User left target apps
            if (activePackageName != null) {
                notifyForegroundAppChanged(null)
                activePackageName = null
                isCurrentlyInReelScreen = false
            }
            return
        }

        // Notify overlay that target app is in foreground
        if (activePackageName != pkgName) {
            activePackageName = pkgName
            notifyForegroundAppChanged(pkgName)
        }

        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED,
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> {
                // Verify screen hierarchy context
                rootInActiveWindow?.let { root ->
                    isCurrentlyInReelScreen = ReelDetectionRules.isAppReelScreen(pkgName, root)
                    root.recycle()
                }
            }

            AccessibilityEvent.TYPE_VIEW_SCROLLED -> {
                // Process scroll event if inside a verified reel interface
                val now = SystemClock.uptimeMillis()
                if (now - lastScrollTimestamp >= ReelDetectionRules.SWIPE_DEBOUNCE_MS) {
                    val root = rootInActiveWindow
                    val isReel = ReelDetectionRules.isAppReelScreen(pkgName, root)
                    root?.recycle()

                    if (isReel || isCurrentlyInReelScreen) {
                        lastScrollTimestamp = now
                        handleReelSwipe(pkgName)
                    }
                }
            }
        }
    }

    override fun onInterrupt() {
        // Required by AccessibilityService
    }

    override fun onDestroy() {
        super.onDestroy()
        instance = null
    }

    private fun handleReelSwipe(packageName: String) {
        val appKey = if (packageName == ReelDetectionRules.PACKAGE_INSTAGRAM) "instagram" else "facebook"
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        serviceScope.launch {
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

            // Update floating overlay service
            FloatingCounterService.updateCount(applicationContext, updatedCount, appKey)

            // Notify React Native bridge event emitter
            ScrollCounterModule.notifyReelCountChanged(updatedCount, appKey)
        }
    }

    private fun notifyForegroundAppChanged(packageName: String?) {
        val intent = Intent(this, FloatingCounterService::class.java).apply {
            action = if (packageName != null) {
                FloatingCounterService.ACTION_SHOW_OVERLAY
            } else {
                FloatingCounterService.ACTION_HIDE_OVERLAY
            }
            putExtra(FloatingCounterService.EXTRA_APP_NAME, packageName)
        }
        startService(intent)
    }

    companion object {
        var instance: ReelAccessibilityService? = null
            private set

        fun isRunning(): Boolean = instance != null
    }
}
