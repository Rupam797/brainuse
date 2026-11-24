package com.scrollcount.counter

import android.app.*
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import com.scrollcount.MainActivity
import com.scrollcount.R
import com.scrollcount.db.AppDatabase
import com.scrollcount.overlay.FloatingCounterView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class FloatingCounterService : Service() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var floatingView: FloatingCounterView? = null
    private val timerHandler = Handler(Looper.getMainLooper())
    private var sessionSeconds = 0
    private var isTimerRunning = false
    private var currentAppName: String? = null

    private val screenReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == Intent.ACTION_SCREEN_OFF) {
                floatingView?.hide()
                stopTimer()
            }
        }
    }

    private val timerRunnable = object : Runnable {
        override fun run() {
            sessionSeconds++
            floatingView?.updateTimer(sessionSeconds)

            // Every 10 seconds, update daily seconds spent in Room DB
            if (sessionSeconds % 10 == 0 && currentAppName != null) {
                persistTimeSpent(currentAppName!!, sessionSeconds)
            }

            timerHandler.postDelayed(this, 1000)
        }
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        floatingView = FloatingCounterView(this)
        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildNotification("ScrollCount is active"))

        try {
            val filter = IntentFilter(Intent.ACTION_SCREEN_OFF)
            registerReceiver(screenReceiver, filter)
        } catch (e: Exception) {
            android.util.Log.e("FloatingCounterService", "Error registering screen receiver", e)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                // Service started by user toggle
                floatingView?.applyTheme()
            }

            ACTION_STOP -> {
                stopTimer()
                floatingView?.destroy()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }

            ACTION_SHOW_OVERLAY -> {
                val appName = intent.getStringExtra(EXTRA_APP_NAME)
                currentAppName = appName
                floatingView?.applyTheme()
                floatingView?.show()
                startTimer()
                loadTodayCount(appName)
            }

            ACTION_HIDE_OVERLAY -> {
                floatingView?.hide()
                stopTimer()
            }

            ACTION_UPDATE_COUNT -> {
                val count = intent.getIntExtra(EXTRA_COUNT, 0)
                val appName = intent.getStringExtra(EXTRA_APP_NAME)
                if (appName != null) {
                    currentAppName = appName
                }
                floatingView?.applyTheme()
                floatingView?.show()
                floatingView?.updateReelsCount(count)
                startTimer()
            }

            ACTION_UPDATE_THEME -> {
                floatingView?.applyTheme()
            }
        }

        return START_STICKY
    }

    private fun startTimer() {
        if (!isTimerRunning) {
            isTimerRunning = true
            sessionSeconds = 0
            timerHandler.post(timerRunnable)
        }
    }

    private fun stopTimer() {
        if (isTimerRunning) {
            isTimerRunning = false
            timerHandler.removeCallbacks(timerRunnable)
            if (currentAppName != null && sessionSeconds > 0) {
                persistTimeSpent(currentAppName!!, sessionSeconds)
            }
        }
    }

    private fun loadTodayCount(appName: String?) {
        if (appName == null) return
        val appKey = ReelDetectionRules.getAppKey(appName)
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        serviceScope.launch {
            val db = AppDatabase.getDatabase(applicationContext)
            val stat = db.dailyStatsDao().getStat(appKey, todayStr)
            val count = stat?.reelsCount ?: 0
            floatingView?.updateReelsCount(count)
        }
    }

    private fun persistTimeSpent(appName: String, secondsToAdd: Int) {
        val appKey = ReelDetectionRules.getAppKey(appName)
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        serviceScope.launch {
            val db = AppDatabase.getDatabase(applicationContext)
            val dao = db.dailyStatsDao()
            val existing = dao.getStat(appKey, todayStr)
            val totalSeconds = (existing?.secondsSpent ?: 0) + secondsToAdd
            dao.updateSecondsSpent(appKey, todayStr, totalSeconds)
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.notification_channel_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.notification_channel_desc)
                setShowBadge(false)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("BRAINUSE")
            .setContentText(text)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setSilent(true)
            .build()
    }

    override fun onDestroy() {
        super.onDestroy()
        stopTimer()
        try {
            unregisterReceiver(screenReceiver)
        } catch (_: Exception) {}
        floatingView?.destroy()
        floatingView = null
        instance = null
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        const val CHANNEL_ID = "scrollcount_channel"
        const val NOTIFICATION_ID = 1001

        const val ACTION_START = "com.scrollcount.action.START"
        const val ACTION_STOP = "com.scrollcount.action.STOP"
        const val ACTION_SHOW_OVERLAY = "com.scrollcount.action.SHOW_OVERLAY"
        const val ACTION_HIDE_OVERLAY = "com.scrollcount.action.HIDE_OVERLAY"
        const val ACTION_UPDATE_COUNT = "com.scrollcount.action.UPDATE_COUNT"
        const val ACTION_UPDATE_THEME = "com.scrollcount.action.UPDATE_THEME"

        const val EXTRA_APP_NAME = "extra_app_name"
        const val EXTRA_COUNT = "extra_count"

        var instance: FloatingCounterService? = null
            private set

        fun updateCount(context: Context, count: Int, appName: String) {
            try {
                val intent = Intent(context, FloatingCounterService::class.java).apply {
                    action = ACTION_UPDATE_COUNT
                    putExtra(EXTRA_COUNT, count)
                    putExtra(EXTRA_APP_NAME, appName)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    androidx.core.content.ContextCompat.startForegroundService(context, intent)
                } else {
                    context.startService(intent)
                }
            } catch (e: Exception) {
                android.util.Log.e("FloatingCounterService", "Error updating count", e)
            }
        }

        fun updateTheme(context: Context) {
            try {
                val intent = Intent(context, FloatingCounterService::class.java).apply {
                    action = ACTION_UPDATE_THEME
                }
                context.startService(intent)
            } catch (e: Exception) {
                android.util.Log.e("FloatingCounterService", "Error updating theme", e)
            }
        }
    }
}
