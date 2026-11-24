package com.scrollcount.overlay

import android.content.Context
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.Log
import android.view.GestureDetector
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageView
import android.widget.TextView
import com.scrollcount.R

class FloatingCounterView(private val context: Context) {

    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val mainHandler = Handler(Looper.getMainLooper())

    private var overlayView: View? = null
    private var params: WindowManager.LayoutParams? = null
    private var isAddedToWindow = false

    private var pillRoot: View? = null
    private var ivBrainHealth: ImageView? = null
    private var tvReelsLabel: TextView? = null
    private var tvReelsCount: TextView? = null
    private var tvDivider: TextView? = null
    private var tvTimer: TextView? = null

    // Drag coordinates
    private var initialX = 0
    private var initialY = 0
    private var initialTouchX = 0f
    private var initialTouchY = 0f
    private var isDragging = false

    // Timer expansion state (hidden by default, shown on tap)
    private var isTimerExpanded = false
    private val autoCollapseRunnable = Runnable {
        collapseTimer()
    }

    init {
        mainHandler.post {
            ensureViewInitialized()
        }
    }

    private fun ensureViewInitialized(): Boolean {
        if (!Settings.canDrawOverlays(context)) {
            Log.w("FloatingCounterView", "SYSTEM_ALERT_WINDOW not granted, delaying overlay creation")
            return false
        }

        if (isAddedToWindow && overlayView != null) {
            return true
        }

        try {
            if (overlayView == null) {
                val inflater = LayoutInflater.from(context)
                val view = inflater.inflate(R.layout.floating_counter, null)
                overlayView = view

                pillRoot = view.findViewById(R.id.pill_root)
                ivBrainHealth = view.findViewById(R.id.iv_brain_health)
                tvReelsLabel = view.findViewById(R.id.tv_reels_label)
                tvReelsCount = view.findViewById(R.id.tv_reels_count)
                tvDivider = view.findViewById(R.id.tv_divider)
                tvTimer = view.findViewById(R.id.tv_timer)

                // Timer is hidden by default
                tvDivider?.visibility = View.GONE
                tvTimer?.visibility = View.GONE
                isTimerExpanded = false

                applyTheme()
                updateBrainHealth(0)

                val layoutType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                } else {
                    @Suppress("DEPRECATION")
                    WindowManager.LayoutParams.TYPE_PHONE
                }

                params = WindowManager.LayoutParams(
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    layoutType,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT
                ).apply {
                    gravity = Gravity.TOP or Gravity.START
                    x = 40
                    y = 250
                }

                setupDragListener()
            }

            if (!isAddedToWindow && overlayView != null && params != null) {
                overlayView?.visibility = View.GONE
                windowManager.addView(overlayView, params)
                isAddedToWindow = true
            }
            return isAddedToWindow
        } catch (e: Exception) {
            Log.e("FloatingCounterView", "Error initializing overlay view", e)
            isAddedToWindow = false
            return false
        }
    }

    fun applyTheme() {
        try {
            val prefs = context.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
            val themePref = prefs.getString("theme_preference", "system")
            val isDark = when (themePref) {
                "dark" -> true
                "light" -> false
                else -> {
                    val nightMode = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                    nightMode == Configuration.UI_MODE_NIGHT_YES
                }
            }

            pillRoot?.let { root ->
                if (isDark) {
                    root.setBackgroundResource(R.drawable.bg_floating_pill_dark)
                    tvReelsLabel?.setTextColor(Color.parseColor("#E57368"))
                    tvReelsCount?.setTextColor(Color.parseColor("#FFFFFF"))
                    tvDivider?.setTextColor(Color.parseColor("#66FFFFFF"))
                    tvTimer?.setTextColor(Color.parseColor("#E57368"))
                } else {
                    root.setBackgroundResource(R.drawable.bg_floating_pill_light)
                    tvReelsLabel?.setTextColor(Color.parseColor("#C0503B"))
                    tvReelsCount?.setTextColor(Color.parseColor("#1E2022"))
                    tvDivider?.setTextColor(Color.parseColor("#9E988F"))
                    tvTimer?.setTextColor(Color.parseColor("#C0503B"))
                }
            }
        } catch (e: Exception) {
            Log.e("FloatingCounterView", "Error applying theme", e)
        }
    }

    fun show() {
        mainHandler.post {
            try {
                if (!ensureViewInitialized()) {
                    return@post
                }
                applyTheme()
                if (overlayView?.visibility != View.VISIBLE) {
                    collapseTimer()
                }
                overlayView?.visibility = View.VISIBLE
                if (isAddedToWindow && overlayView != null && params != null) {
                    windowManager.updateViewLayout(overlayView, params)
                }
            } catch (e: Exception) {
                Log.e("FloatingCounterView", "Error showing overlay", e)
            }
        }
    }

    fun hide() {
        mainHandler.post {
            try {
                collapseTimer()
                overlayView?.visibility = View.GONE
                if (isAddedToWindow && overlayView != null && params != null) {
                    windowManager.updateViewLayout(overlayView, params)
                }
            } catch (e: Exception) {
                Log.e("FloatingCounterView", "Error hiding overlay", e)
            }
        }
    }

    fun updateReelsCount(count: Int) {
        mainHandler.post {
            tvReelsCount?.text = count.toString()
            updateBrainHealth(count)
        }
    }

    private fun updateBrainHealth(count: Int) {
        try {
            val prefs = context.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
            val dailyGoal = prefs.getInt("daily_limit_goal", 100)

            val ratio = if (dailyGoal > 0) count.toFloat() / dailyGoal.toFloat() else 0f
            val drawableRes = when {
                ratio < 0.20f -> R.drawable.brain_1
                ratio < 0.40f -> R.drawable.brain_2
                ratio < 0.60f -> R.drawable.brain_3
                ratio < 0.80f -> R.drawable.brain_4
                ratio < 1.00f -> R.drawable.brain_5
                else -> R.drawable.brain_6
            }

            ivBrainHealth?.setImageResource(drawableRes)
        } catch (e: Exception) {
            Log.e("FloatingCounterView", "Error updating brain health image", e)
        }
    }

    fun updateTimer(seconds: Int) {
        val mm = seconds / 60
        val ss = seconds % 60
        val timeFormatted = String.format("%02d:%02d", mm, ss)
        mainHandler.post {
            tvTimer?.text = timeFormatted
        }
    }

    private fun expandTimer() {
        isTimerExpanded = true
        mainHandler.removeCallbacks(autoCollapseRunnable)
        tvDivider?.visibility = View.VISIBLE
        tvTimer?.visibility = View.VISIBLE
        updateLayoutSafely()
        // Auto-collapse after 6 seconds of inactivity
        mainHandler.postDelayed(autoCollapseRunnable, 6000L)
    }

    private fun collapseTimer() {
        isTimerExpanded = false
        mainHandler.removeCallbacks(autoCollapseRunnable)
        tvDivider?.visibility = View.GONE
        tvTimer?.visibility = View.GONE
        updateLayoutSafely()
    }

    fun toggleTimerVisibility() {
        if (isTimerExpanded) {
            collapseTimer()
        } else {
            expandTimer()
        }
    }

    private fun updateLayoutSafely() {
        try {
            if (isAddedToWindow && overlayView != null && params != null) {
                windowManager.updateViewLayout(overlayView, params)
            }
        } catch (e: Exception) {
            Log.e("FloatingCounterView", "Error updating view layout", e)
        }
    }

    private fun setupDragListener() {
        val gestureDetector = GestureDetector(context, object : GestureDetector.SimpleOnGestureListener() {
            override fun onSingleTapUp(e: MotionEvent): Boolean {
                toggleTimerVisibility()
                return true
            }
        })

        overlayView?.setOnTouchListener { _, event ->
            val consumed = gestureDetector.onTouchEvent(event)
            if (consumed) {
                return@setOnTouchListener true
            }

            val p = params ?: return@setOnTouchListener false
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = p.x
                    initialY = p.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    isDragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val deltaX = event.rawX - initialTouchX
                    val deltaY = event.rawY - initialTouchY
                    if (!isDragging && Math.hypot(deltaX.toDouble(), deltaY.toDouble()) > 10) {
                        isDragging = true
                    }
                    if (isDragging) {
                        p.x = initialX + deltaX.toInt()
                        p.y = initialY + deltaY.toInt()
                        updateLayoutSafely()
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    true
                }
                else -> false
            }
        }
    }

    fun destroy() {
        mainHandler.post {
            try {
                mainHandler.removeCallbacks(autoCollapseRunnable)
                if (isAddedToWindow && overlayView != null) {
                    windowManager.removeView(overlayView)
                }
            } catch (e: Exception) {
                Log.e("FloatingCounterView", "Error destroying overlay", e)
            } finally {
                isAddedToWindow = false
                overlayView = null
                pillRoot = null
                ivBrainHealth = null
                tvReelsLabel = null
                tvReelsCount = null
                tvDivider = null
                tvTimer = null
            }
        }
    }

    fun isShowing(): Boolean = overlayView?.visibility == View.VISIBLE
}
