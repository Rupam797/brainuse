package com.scrollcount.counter

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import com.scrollcount.MainActivity
import com.scrollcount.R
import java.util.Locale

class LimitBlockedActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_limit_blocked)
        applyThemeAndContent()
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        applyThemeAndContent()
    }

    private fun isDarkModeEnabled(): Boolean {
        val prefs = getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        return when (prefs.getString("theme_preference", "system")) {
            "dark" -> true
            "light" -> false
            else -> {
                val nightFlags = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                nightFlags == Configuration.UI_MODE_NIGHT_YES
            }
        }
    }

    private fun applyThemeAndContent() {
        val isDark = isDarkModeEnabled()
        val density = resources.displayMetrics.density
        val dp: (Int) -> Int = { value -> (value * density).toInt() }

        val root = findViewById<LinearLayout>(R.id.limit_root)
        val card = findViewById<LinearLayout>(R.id.limit_card)
        val badge = findViewById<TextView>(R.id.tv_limit_pro_badge)
        val title = findViewById<TextView>(R.id.tv_limit_title)
        val message = findViewById<TextView>(R.id.tv_limit_message)
        val statsBox = findViewById<LinearLayout>(R.id.limit_stats_box)
        val countTv = findViewById<TextView>(R.id.tv_limit_count)
        val appNoteTv = findViewById<TextView>(R.id.tv_limit_app_note)
        val homeBtn = findViewById<Button>(R.id.btn_limit_home)
        val openBtn = findViewById<Button>(R.id.btn_limit_open_app)

        root.setBackgroundColor(Color.parseColor(if (isDark) "#000000" else "#FAF8F5"))

        val cardBg = GradientDrawable().apply {
            setColor(Color.parseColor(if (isDark) "#141414" else "#FFFFFF"))
            cornerRadius = dp(24).toFloat()
            setStroke(dp(1), Color.parseColor(if (isDark) "#2A2A2A" else "#ECE6DC"))
        }
        card.background = cardBg

        val badgeBg = GradientDrawable().apply {
            setColor(Color.parseColor(if (isDark) "#291815" else "#FDEBE7"))
            cornerRadius = dp(99).toFloat()
            setStroke(dp(1), Color.parseColor(if (isDark) "#5E2B23" else "#F7C5BA"))
        }
        badge.background = badgeBg
        badge.setTextColor(Color.parseColor(if (isDark) "#FA8572" else "#C0503B"))

        title.setTextColor(Color.parseColor(if (isDark) "#FFFFFF" else "#1E2022"))
        val secondaryColor = Color.parseColor(if (isDark) "#9E9E9E" else "#6B7280")
        message.setTextColor(secondaryColor)
        appNoteTv.setTextColor(secondaryColor)

        val statsBg = GradientDrawable().apply {
            setColor(Color.parseColor(if (isDark) "#1C1C1C" else "#FAF8F5"))
            cornerRadius = dp(16).toFloat()
            setStroke(dp(1), Color.parseColor(if (isDark) "#2A2A2A" else "#ECE6DC"))
        }
        statsBox.background = statsBg

        val primaryBg = GradientDrawable().apply {
            setColor(Color.parseColor(if (isDark) "#FA8572" else "#C0503B"))
            cornerRadius = dp(14).toFloat()
        }
        homeBtn.background = primaryBg
        homeBtn.stateListAnimator = null

        val secondaryBg = GradientDrawable().apply {
            setColor(Color.parseColor(if (isDark) "#222222" else "#F2EFE9"))
            cornerRadius = dp(14).toFloat()
        }
        openBtn.background = secondaryBg
        openBtn.setTextColor(Color.parseColor(if (isDark) "#FFFFFF" else "#1E2022"))
        openBtn.stateListAnimator = null

        val blockedApp = intent?.getStringExtra(EXTRA_BLOCKED_APP) ?: "social"
        val totalReels = intent?.getIntExtra(EXTRA_TOTAL_REELS, 0) ?: 0
        val dailyLimit = intent?.getIntExtra(EXTRA_DAILY_LIMIT, 100) ?: 100

        val appDisplay = when (blockedApp.lowercase(Locale.US)) {
            "instagram" -> "Instagram"
            "facebook" -> "Facebook"
            "youtube" -> "YouTube"
            else -> "Reels App"
        }

        countTv.setTextColor(Color.parseColor(if (isDark) "#FA8572" else "#C0503B"))
        countTv.text = "$totalReels / $dailyLimit reels today"
        appNoteTv.text = "Blocked: $appDisplay  •  Unlocks at midnight"
        message.text =
            "You crossed your daily limit of $dailyLimit reels. Instagram, Facebook & YouTube are closed for today to protect your focus."

        homeBtn.setOnClickListener {
            val homeIntent = Intent(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_HOME)
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            startActivity(homeIntent)
            finish()
        }

        openBtn.setOnClickListener {
            val appIntent = Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            startActivity(appIntent)
            finish()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        val homeIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_HOME)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        startActivity(homeIntent)
        finish()
    }

    companion object {
        const val EXTRA_BLOCKED_APP = "extra_blocked_app"
        const val EXTRA_TOTAL_REELS = "extra_total_reels"
        const val EXTRA_DAILY_LIMIT = "extra_daily_limit"
    }
}
