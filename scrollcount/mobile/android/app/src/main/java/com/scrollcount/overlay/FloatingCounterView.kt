package com.scrollcount.overlay

import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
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

    private var ivBrainHealth: ImageView? = null
    private var tvReelsCount: TextView? = null
    private var tvTimer: TextView? = null

    // Drag coordinates
    private var initialX = 0
    private var initialY = 0
    private var initialTouchX = 0f
    private var initialTouchY = 0f

    init {
        mainHandler.post {
            ensureViewInitialized()
        }
    }

    private fun ensureViewInitialized() {
        if (overlayView != null) return

        try {
            val inflater = LayoutInflater.from(context)
            val view = inflater.inflate(R.layout.floating_counter, null)
            overlayView = view

            ivBrainHealth = view.findViewById(R.id.iv_brain_health)
            tvReelsCount = view.findViewById(R.id.tv_reels_count)
            tvTimer = view.findViewById(R.id.tv_timer)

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

            // Initially gone until show() is invoked
            view.visibility = View.GONE
            windowManager.addView(view, params)
            isAddedToWindow = true
        } catch (e: Exception) {
            Log.e("FloatingCounterView", "Error initializing overlay view", e)
        }
    }

    fun show() {
        mainHandler.post {
            try {
                if (!isAddedToWindow || overlayView == null) {
                    ensureViewInitialized()
                }
                overlayView?.visibility = View.VISIBLE
            } catch (e: Exception) {
                Log.e("FloatingCounterView", "Error showing overlay", e)
            }
        }
    }

    fun hide() {
        mainHandler.post {
            try {
                overlayView?.visibility = View.GONE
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

            // Health levels 1 to 6:
            // As count increases, brain health level degrades:
            // Level 1: < 20% of goal (Fresh, happy)
            // Level 2: 20% - 39% of goal (Mild concern)
            // Level 3: 40% - 59% of goal (Sitting / fatigued)
            // Level 4: 60% - 79% of goal (Exhausted)
            // Level 5: 80% - 99% of goal (Critical melting)
            // Level 6: >= 100% of goal (Fully melted slime)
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

    private fun setupDragListener() {
        overlayView?.setOnTouchListener { _, event ->
            val p = params ?: return@setOnTouchListener false
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = p.x
                    initialY = p.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    p.x = initialX + (event.rawX - initialTouchX).toInt()
                    p.y = initialY + (event.rawY - initialTouchY).toInt()
                    try {
                        if (isAddedToWindow && overlayView != null) {
                            windowManager.updateViewLayout(overlayView, p)
                        }
                    } catch (e: Exception) {
                        Log.e("FloatingCounterView", "Error updating layout on drag", e)
                    }
                    true
                }
                else -> false
            }
        }
    }

    fun destroy() {
        mainHandler.post {
            try {
                if (isAddedToWindow && overlayView != null) {
                    windowManager.removeView(overlayView)
                }
            } catch (e: Exception) {
                Log.e("FloatingCounterView", "Error destroying overlay", e)
            } finally {
                isAddedToWindow = false
                overlayView = null
                ivBrainHealth = null
                tvReelsCount = null
                tvTimer = null
            }
        }
    }

    fun isShowing(): Boolean = overlayView?.visibility == View.VISIBLE
}
