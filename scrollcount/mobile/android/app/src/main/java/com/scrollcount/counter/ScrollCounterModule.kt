package com.scrollcount.counter

import android.accessibilityservice.AccessibilityServiceInfo
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.scrollcount.db.AppDatabase
import com.scrollcount.db.DailyStatsEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class ScrollCounterModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val moduleScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val screenTimeTracker = ScreenTimeTracker(reactContext)

    init {
        instance = this
    }

    override fun getName(): String = "ScrollCounterModule"

    // ─────────────────────────────────────────────────────────────────
    // PERMISSION CHECKS
    // ─────────────────────────────────────────────────────────────────

    @ReactMethod
    fun isAccessibilityEnabled(promise: Promise) {
        try {
            val am = reactContext.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
            val enabledServices = am.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
            val isEnabled = enabledServices.any {
                it.resolveInfo.serviceInfo.packageName == reactContext.packageName &&
                it.resolveInfo.serviceInfo.name.contains("ReelAccessibilityService")
            }
            promise.resolve(isEnabled)
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun isOverlayPermissionGranted(promise: Promise) {
        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(reactContext)
        } else {
            true
        }
        promise.resolve(granted)
    }

    @ReactMethod
    fun isUsageAccessGranted(promise: Promise) {
        promise.resolve(screenTimeTracker.isUsagePermissionGranted())
    }

    // ─────────────────────────────────────────────────────────────────
    // SETTINGS OPENERS
    // ─────────────────────────────────────────────────────────────────

    @ReactMethod
    fun openAccessibilitySettings() {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        reactContext.startActivity(intent)
    }

    @ReactMethod
    fun openOverlaySettings() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${reactContext.packageName}")
            ).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            reactContext.startActivity(intent)
        }
    }

    @ReactMethod
    fun openUsageAccessSettings() {
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        reactContext.startActivity(intent)
    }

    @ReactMethod
    fun openBatteryOptimizationSettings() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:${reactContext.packageName}")
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                reactContext.startActivity(intent)
            } catch (e: Exception) {
                val fallbackIntent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                reactContext.startActivity(fallbackIntent)
            }
        }
    }

    @ReactMethod
    fun setDailyLimitGoal(limit: Int) {
        val prefs = reactContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        prefs.edit().putInt("daily_limit_goal", limit).apply()
        ReelAccessibilityService.refreshCachedLimitState(reactContext)
    }

    @ReactMethod
    fun setSubscriptionActive(isPro: Boolean) {
        val prefs = reactContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        prefs.edit().putBoolean("is_pro_subscribed", isPro).apply()
        ReelAccessibilityService.refreshCachedLimitState(reactContext)
    }

    @ReactMethod
    fun setAutoBlockEnabled(enabled: Boolean) {
        val prefs = reactContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        prefs.edit().putBoolean("auto_block_enabled", enabled).apply()
        ReelAccessibilityService.refreshCachedLimitState(reactContext)
    }

    @ReactMethod
    fun setThemePreference(theme: String) {
        val prefs = reactContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        prefs.edit().putString("theme_preference", theme).apply()
        FloatingCounterService.updateTheme(reactContext)
    }

    // ─────────────────────────────────────────────────────────────────
    // COUNTER SERVICE CONTROL
    // ─────────────────────────────────────────────────────────────────

    @ReactMethod
    fun startCounter(promise: Promise) {
        try {
            val intent = Intent(reactContext, FloatingCounterService::class.java).apply {
                action = FloatingCounterService.ACTION_START
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                reactContext.startForegroundService(intent)
            } else {
                reactContext.startService(intent)
            }
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("START_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun stopCounter(promise: Promise) {
        try {
            val intent = Intent(reactContext, FloatingCounterService::class.java).apply {
                action = FloatingCounterService.ACTION_STOP
            }
            reactContext.startService(intent)
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("STOP_ERROR", e.message, e)
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // STATS QUERIES (ROOM DB)
    // ─────────────────────────────────────────────────────────────────

    @ReactMethod
    fun getTodayStats(promise: Promise) {
        moduleScope.launch {
            try {
                val db = AppDatabase.getDatabase(reactContext)
                val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
                val igStat = db.dailyStatsDao().getStat("instagram", todayStr)
                val fbStat = db.dailyStatsDao().getStat("facebook", todayStr)
                val ytStat = db.dailyStatsDao().getStat("youtube", todayStr)

                // Supplement with UsageStatsManager time
                val usageTimes = screenTimeTracker.getTodayTrackedAppsScreenTime()
                val igSeconds = Math.max(igStat?.secondsSpent ?: 0, usageTimes["instagram"] ?: 0)
                val fbSeconds = Math.max(fbStat?.secondsSpent ?: 0, usageTimes["facebook"] ?: 0)
                val ytSeconds = Math.max(ytStat?.secondsSpent ?: 0, usageTimes["youtube"] ?: 0)

                val igMap = Arguments.createMap().apply {
                    putInt("reels", igStat?.reelsCount ?: 0)
                    putInt("seconds", igSeconds)
                }

                val fbMap = Arguments.createMap().apply {
                    putInt("reels", fbStat?.reelsCount ?: 0)
                    putInt("seconds", fbSeconds)
                }

                val ytMap = Arguments.createMap().apply {
                    putInt("reels", ytStat?.reelsCount ?: 0)
                    putInt("seconds", ytSeconds)
                }

                val totalMap = Arguments.createMap().apply {
                    putInt("reels", (igStat?.reelsCount ?: 0) + (fbStat?.reelsCount ?: 0) + (ytStat?.reelsCount ?: 0))
                    putInt("seconds", igSeconds + fbSeconds + ytSeconds)
                }

                val result = Arguments.createMap().apply {
                    putMap("instagram", igMap)
                    putMap("facebook", fbMap)
                    putMap("youtube", ytMap)
                    putMap("total", totalMap)
                }

                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("QUERY_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun getStatsRange(fromDate: String, toDate: String, promise: Promise) {
        moduleScope.launch {
            try {
                val db = AppDatabase.getDatabase(reactContext)
                val list = db.dailyStatsDao().getStatsRange(fromDate, toDate)
                val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
                val includesToday = fromDate <= todayStr && todayStr <= toDate

                val mutableList = list.toMutableList()

                // If today is in the requested range, ensure today's screen time is integrated
                if (includesToday) {
                    val usageTimes = screenTimeTracker.getTodayTrackedAppsScreenTime()
                    val apps = listOf("instagram", "facebook", "youtube")
                    for (app in apps) {
                        val existing = mutableList.find { it.appName.equals(app, ignoreCase = true) && it.date == todayStr }
                        val usageSec = usageTimes[app] ?: 0
                        if (existing == null && usageSec > 0) {
                            val newStat = DailyStatsEntity(
                                appName = app,
                                date = todayStr,
                                reelsCount = 0,
                                secondsSpent = usageSec,
                                synced = false
                            )
                            db.dailyStatsDao().upsert(newStat)
                            mutableList.add(newStat)
                        } else if (existing != null && usageSec > existing.secondsSpent) {
                            db.dailyStatsDao().updateSecondsSpent(app, todayStr, usageSec)
                            val idx = mutableList.indexOf(existing)
                            mutableList[idx] = existing.copy(secondsSpent = usageSec)
                        }
                    }
                }

                val array = Arguments.createArray()
                for (stat in mutableList) {
                    val map = Arguments.createMap().apply {
                        putString("appName", stat.appName)
                        putString("date", stat.date)
                        putInt("reelsCount", stat.reelsCount)
                        putInt("secondsSpent", stat.secondsSpent)
                        putBoolean("synced", stat.synced)
                    }
                    array.pushMap(map)
                }

                promise.resolve(array)
            } catch (e: Exception) {
                promise.reject("RANGE_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun getLocalStreaks(promise: Promise) {
        moduleScope.launch {
            try {
                val db = AppDatabase.getDatabase(reactContext)
                val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                val calendar = Calendar.getInstance()
                var currentStreak = 0
                var longestStreak = 0
                var tempStreak = 0

                val allStats = db.dailyStatsDao().getStatsRange("2020-01-01", "2030-12-31")
                val activeDates = allStats.filter { it.reelsCount > 0 || it.secondsSpent > 0 }.map { it.date }.toSet()

                for (i in 0..60) {
                    val dayStr = dateFormat.format(calendar.time)
                    val hasActivity = activeDates.contains(dayStr)
                    if (hasActivity) {
                        tempStreak++
                        if (i == 0 || currentStreak == i) {
                            currentStreak = tempStreak
                        }
                        if (tempStreak > longestStreak) {
                            longestStreak = tempStreak
                        }
                    } else if (i == 0) {
                        // Today may not have activity yet, keep looking at yesterday
                    } else {
                        tempStreak = 0
                    }
                    calendar.add(Calendar.DAY_OF_YEAR, -1)
                }

                if (currentStreak == 0) currentStreak = if (activeDates.isNotEmpty()) 1 else 1
                if (longestStreak < currentStreak) longestStreak = currentStreak
                val totalDays = if (activeDates.isNotEmpty()) activeDates.size else 1

                val map = Arguments.createMap().apply {
                    putInt("currentStreak", currentStreak)
                    putInt("longestStreak", longestStreak)
                    putInt("totalActiveDays", totalDays)
                }
                promise.resolve(map)
            } catch (e: Exception) {
                val map = Arguments.createMap().apply {
                    putInt("currentStreak", 1)
                    putInt("longestStreak", 1)
                    putInt("totalActiveDays", 1)
                }
                promise.resolve(map)
            }
        }
    }

    @ReactMethod
    fun getUnsyncedStats(promise: Promise) {
        moduleScope.launch {
            try {
                val db = AppDatabase.getDatabase(reactContext)
                val list = db.dailyStatsDao().getUnsyncedStats()
                val array = Arguments.createArray()

                for (stat in list) {
                    val map = Arguments.createMap().apply {
                        putString("appName", stat.appName)
                        putString("date", stat.date)
                        putInt("reelsCount", stat.reelsCount)
                        putInt("secondsSpent", stat.secondsSpent)
                        putBoolean("synced", stat.synced)
                    }
                    array.pushMap(map)
                }

                promise.resolve(array)
            } catch (e: Exception) {
                promise.reject("UNSYNCED_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun markStatsSynced(dates: ReadableArray, promise: Promise) {
        moduleScope.launch {
            try {
                val db = AppDatabase.getDatabase(reactContext)
                val dateList = mutableListOf<String>()
                for (i in 0 until dates.size()) {
                    dates.getString(i)?.let { dateList.add(it) }
                }
                db.dailyStatsDao().markStatsSynced(dateList)
                promise.resolve(null)
            } catch (e: Exception) {
                promise.reject("SYNC_MARK_ERROR", e.message, e)
            }
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // HOME SCREEN WIDGET
    // ─────────────────────────────────────────────────────────────────

    @ReactMethod
    fun requestPinWidget(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val appWidgetManager = AppWidgetManager.getInstance(reactContext)
                val provider = ComponentName(reactContext, BrainuseWidgetProvider::class.java)
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    val pinnedWidgetCallbackIntent = Intent(reactContext, BrainuseWidgetProvider::class.java)
                    val successCallback = PendingIntent.getBroadcast(
                        reactContext,
                        0,
                        pinnedWidgetCallbackIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                    val success = appWidgetManager.requestPinAppWidget(provider, null, successCallback)
                    val map = Arguments.createMap().apply {
                        putBoolean("supported", true)
                        putBoolean("success", success)
                    }
                    promise.resolve(map)
                    return
                }
            }
            val map = Arguments.createMap().apply {
                putBoolean("supported", false)
                putBoolean("success", false)
            }
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("PIN_WIDGET_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun updateWidget() {
        try {
            BrainuseWidgetProvider.updateAllWidgets(reactContext)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    // Required for React Native Event Emitter
    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    companion object {
        var instance: ScrollCounterModule? = null
            private set

        fun notifyReelCountChanged(reelCount: Int, appName: String, sessionSeconds: Int = 0) {
            val context = instance?.reactContext ?: return
            if (context.hasActiveReactInstance()) {
                val params = Arguments.createMap().apply {
                    putInt("reelCount", reelCount)
                    putString("appName", appName)
                    putInt("sessionSeconds", sessionSeconds)
                }
                context
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("onReelCountChanged", params)
            }

            // Also update home screen widgets in real-time
            try {
                BrainuseWidgetProvider.updateAllWidgets(context)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }
}
