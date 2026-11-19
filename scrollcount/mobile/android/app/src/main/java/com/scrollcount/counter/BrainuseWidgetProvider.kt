package com.scrollcount.counter

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.scrollcount.MainActivity
import com.scrollcount.R
import com.scrollcount.db.AppDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class BrainuseWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        updateAllWidgets(context)
    }

    companion object {
        fun updateAllWidgets(context: Context) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val componentName = ComponentName(context, BrainuseWidgetProvider::class.java)
            val ids = appWidgetManager.getAppWidgetIds(componentName)
            if (ids != null && ids.isNotEmpty()) {
                for (id in ids) {
                    updateAppWidget(context, appWidgetManager, id)
                }
            }
        }

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            CoroutineScope(Dispatchers.IO).launch {
                try {
                    val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    val todayStr = dateFormat.format(Date())
                    val db = AppDatabase.getDatabase(context)
                    val todayStats = db.dailyStatsDao().getStatsForDate(todayStr)
                    val totalReels = todayStats.sumOf { it.reelsCount }

                    val prefs = context.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
                    val goal = prefs.getInt("daily_limit_goal", 100)

                    // Brain health using ratio-based logic (matches dashboard)
                    val effectiveGoal = if (goal > 0) goal else 100
                    val ratio = totalReels.toFloat() / effectiveGoal.toFloat()
                    val brainRes = when {
                        ratio < 0.20f -> R.drawable.brain_1
                        ratio < 0.40f -> R.drawable.brain_2
                        ratio < 0.60f -> R.drawable.brain_3
                        ratio < 0.80f -> R.drawable.brain_4
                        ratio < 1.00f -> R.drawable.brain_5
                        else -> R.drawable.brain_6
                    }

                    // Compute streak: consecutive days (going backwards) with tracking data
                    val calendar = Calendar.getInstance()
                    var streak = 0
                    for (i in 0..60) {
                        val dayStr = dateFormat.format(calendar.time)
                        val dayStats = db.dailyStatsDao().getStatsForDate(dayStr)
                        if (dayStats.isNotEmpty()) {
                            streak++
                            calendar.add(Calendar.DAY_OF_YEAR, -1)
                        } else if (i == 0) {
                            // Today might not have data yet, check yesterday
                            calendar.add(Calendar.DAY_OF_YEAR, -1)
                        } else {
                            break
                        }
                    }
                    if (streak == 0) streak = 1

                    // Build RemoteViews
                    val views = RemoteViews(context.packageName, R.layout.widget_brainuse)
                    views.setTextViewText(R.id.tv_widget_count, totalReels.toString())
                    views.setTextViewText(R.id.tv_widget_goal, "of $goal reels\ntoday")
                    views.setImageViewResource(R.id.iv_widget_brain, brainRes)

                    // Dynamic streak text
                    val streakLabel = if (streak == 1) "day" else "days"
                    views.setTextViewText(R.id.tv_widget_streak, "🔥 $streak $streakLabel")

                    // Click opens MainActivity
                    val launchIntent = Intent(context, MainActivity::class.java).apply {
                        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                    }
                    val pendingIntent = PendingIntent.getActivity(
                        context,
                        0,
                        launchIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                    views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

                    appWidgetManager.updateAppWidget(appWidgetId, views)
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }
    }
}
