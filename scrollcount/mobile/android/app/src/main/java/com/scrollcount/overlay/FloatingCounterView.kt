package com.scrollcount.overlay

import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.TextView
import com.scrollcount.R

class FloatingCounterView(private val context: Context) {

    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private var overlayView: View? = null
    private var params: WindowManager.LayoutParams? = null

    private var tvReelsCount: TextView? = null
    private var tvTimer: TextView? = null

    // Drag coordinates
    private var initialX = 0
    private var initialY = 0
    private var initialTouchX = 0f
    private var initialTouchY = 0f

    fun show() {
        if (overlayView != null) return

        val inflater = LayoutInflater.from(context)
        overlayView = inflater.inflate(R.layout.floating_counter, null)

        tvReelsCount = overlayView?.findViewById(R.id.tv_reels_count)
        tvTimer = overlayView?.findViewById(R.id.tv_timer)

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
            y = 200
        }

        setupDragListener()
        windowManager.addView(overlayView, params)
    }

    fun hide() {
        if (overlayView != null) {
            windowManager.removeView(overlayView)
            overlayView = null
            tvReelsCount = null
            tvTimer = null
        }
    }

    fun updateReelsCount(count: Int) {
        tvReelsCount?.post {
            tvReelsCount?.text = count.toString()
        }
    }

    fun updateTimer(seconds: Int) {
        val mm = seconds / 60
        val ss = seconds % 60
        val timeFormatted = String.format("%02d:%02d", mm, ss)
        tvTimer?.post {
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
                    windowManager.updateViewLayout(overlayView, p)
                    true
                }
                else -> false
            }
        }
    }

    fun isShowing(): Boolean = overlayView != null
}
