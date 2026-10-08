package com.scrollcount.counter

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Build
import android.os.Process
import java.util.Calendar

class ScreenTimeTracker(private val context: Context) {

    private val usageStatsManager =
        context.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager

    /**
     * Checks if PACKAGE_USAGE_STATS permission has been granted by user in Settings.
     */
    fun isUsagePermissionGranted(): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager
            ?: return false
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    /**
     * Queries daily foreground screen time for a specific package name since local midnight.
     * @return Screen time in seconds
     */
    fun getDailyScreenTimeSeconds(packageName: String): Int {
        if (!isUsagePermissionGranted() || usageStatsManager == null) {
            return 0
        }

        val calendar = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val startTime = calendar.timeInMillis
        val endTime = System.currentTimeMillis()

        val stats = usageStatsManager.queryUsageStats(
            UsageStatsManager.INTERVAL_DAILY,
            startTime,
            endTime
        )

        val targetStat = stats?.firstOrNull { it.packageName == packageName }
        val totalMillis = targetStat?.totalTimeInForeground ?: 0L
        return (totalMillis / 1000).toInt()
    }

    /**
     * Gets combined screen time for Instagram, Facebook, and YouTube for today in seconds.
     */
    fun getTodayTrackedAppsScreenTime(): Map<String, Int> {
        val igTime = getDailyScreenTimeSeconds(ReelDetectionRules.PACKAGE_INSTAGRAM)
        val fbTime = getDailyScreenTimeSeconds(ReelDetectionRules.PACKAGE_FACEBOOK)
        val ytTime = getDailyScreenTimeSeconds(ReelDetectionRules.PACKAGE_YOUTUBE)
        return mapOf(
            "instagram" to igTime,
            "facebook" to fbTime,
            "youtube" to ytTime
        )
    }
}
