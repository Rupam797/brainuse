package com.scrollcount.counter

import android.view.accessibility.AccessibilityNodeInfo

/**
 * Centralized detection rules for reels and short videos.
 * Keep all view-IDs, class names, container types, and screen filters here
 * so that updates from Instagram or Facebook UI changes only require editing this file.
 */
object ReelDetectionRules {

    // Target application packages
    const val PACKAGE_INSTAGRAM = "com.instagram.android"
    const val PACKAGE_FACEBOOK = "com.facebook.katana"

    // Debounce window (ms) to ensure one swipe gesture equals strictly one count
    const val SWIPE_DEBOUNCE_MS = 700L

    // ─────────────────────────────────────────────────────────────────
    // INSTAGRAM DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object Instagram {
        // Reel container ViewPager / RecyclerView class names
        val REEL_CONTAINER_CLASSES = listOf(
            "androidx.viewpager2.widget.ViewPager2",
            "androidx.recyclerview.widget.RecyclerView",
            "com.instagram.common.ui.widget.reboundviewpager.ReboundViewPager"
        )

        // Known View IDs present exclusively inside Reel viewer screens
        val REEL_VIEWER_IDS = listOf(
            "com.instagram.android:id/clips_video_container",
            "com.instagram.android:id/reel_viewer_root",
            "com.instagram.android:id/clips_viewer_view_pager",
            "com.instagram.android:id/clips_swipe_refresh_layout",
            "com.instagram.android:id/like_button",
            "com.instagram.android:id/clips_author_button"
        )

        // View IDs identifying non-reel screens that MUST BE IGNORED
        // Feed, Direct Messages, Stories, Explore Grid, Profile
        val IGNORED_SCREEN_INDICATORS = listOf(
            "com.instagram.android:id/direct_message_list",
            "com.instagram.android:id/inbox_container",
            "com.instagram.android:id/profile_header",
            "com.instagram.android:id/feed_recycler_view",
            "com.instagram.android:id/row_feed_photo_profile_imageview",
            "com.instagram.android:id/explore_grid"
        )

        /**
         * Determines if the active window contains elements matching the Instagram Reels viewer
         * and does not contain non-reel screen markers (e.g. DM inbox, feed, profile).
         */
        fun isReelScreen(rootNode: AccessibilityNodeInfo?): Boolean {
            if (rootNode == null) return false

            // Check if this screen is an ignored surface (Feed, DMs, Profile)
            for (ignoredId in IGNORED_SCREEN_INDICATORS) {
                val nodes = rootNode.findAccessibilityNodeInfosByViewId(ignoredId)
                if (!nodes.isNullOrEmpty()) {
                    nodes.forEach { it.recycle() }
                    return false
                }
            }

            // Check for reel container or viewer IDs
            for (viewerId in REEL_VIEWER_IDS) {
                val nodes = rootNode.findAccessibilityNodeInfosByViewId(viewerId)
                if (!nodes.isNullOrEmpty()) {
                    nodes.forEach { it.recycle() }
                    return true
                }
            }

            return false
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // FACEBOOK DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object Facebook {
        // Facebook video / reel player containers
        val REEL_CONTAINER_CLASSES = listOf(
            "androidx.viewpager2.widget.ViewPager2",
            "androidx.recyclerview.widget.RecyclerView"
        )

        // View IDs indicating Facebook Reels / Watch short video player
        val REEL_VIEWER_IDS = listOf(
            "com.facebook.katana:id/warion_reel_viewer",
            "com.facebook.katana:id/fb_shorts_container",
            "com.facebook.katana:id/reel_video_view",
            "com.facebook.katana:id/fb_shorts_viewer_view_pager"
        )

        // View IDs indicating Facebook News Feed, Groups, Marketplace, or Messenger
        val IGNORED_SCREEN_INDICATORS = listOf(
            "com.facebook.katana:id/feed_stream",
            "com.facebook.katana:id/marketplace_search",
            "com.facebook.katana:id/groups_tab",
            "com.facebook.katana:id/messages_jewel"
        )

        /**
         * Determines if the active window is Facebook Reels/Shorts and not main feed or marketplace.
         */
        fun isReelScreen(rootNode: AccessibilityNodeInfo?): Boolean {
            if (rootNode == null) return false

            // Check for non-reel markers
            for (ignoredId in IGNORED_SCREEN_INDICATORS) {
                val nodes = rootNode.findAccessibilityNodeInfosByViewId(ignoredId)
                if (!nodes.isNullOrEmpty()) {
                    nodes.forEach { it.recycle() }
                    return false
                }
            }

            // Check for Facebook reel markers
            for (viewerId in REEL_VIEWER_IDS) {
                val nodes = rootNode.findAccessibilityNodeInfosByViewId(viewerId)
                if (!nodes.isNullOrEmpty()) {
                    nodes.forEach { it.recycle() }
                    return true
                }
            }

            return false
        }
    }

    /**
     * Dispatcher to check reel screen status by package name.
     */
    fun isAppReelScreen(packageName: String, rootNode: AccessibilityNodeInfo?): Boolean {
        return when (packageName) {
            PACKAGE_INSTAGRAM -> Instagram.isReelScreen(rootNode)
            PACKAGE_FACEBOOK -> Facebook.isReelScreen(rootNode)
            else -> false
        }
    }
}
