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
import android.widget.TextView
import com.scrollcount.R

class FloatingCounterView(private val context: Context) {

    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val mainHandler = Handler(Looper.getMainLooper())

    private var overlayView: View? = null
    private var params: WindowManager.LayoutParams? = null
    private var isAddedToWindow = false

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

            tvReelsCount = view.findViewById(R.id.tv_reels_count)
            tvTimer = view.findViewById(R.id.tv_timer)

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
                tvReelsCount = null
                tvTimer = null
            }
        }
    }

    fun isShowing(): Boolean = overlayView?.visibility == View.VISIBLE
}
