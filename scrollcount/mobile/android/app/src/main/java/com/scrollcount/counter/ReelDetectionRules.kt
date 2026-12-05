package com.scrollcount.counter

import android.view.accessibility.AccessibilityNodeInfo

/**
 * High-precision, zero-false-positive detection rules for Instagram Reels,
 * Facebook Reels, and YouTube Shorts.
 *
 * Distinguishes between:
 * 1. ACTUAL vertical full-screen Reels/Shorts viewers (counted).
 * 2. Regular feeds (Instagram home feed, stories, explore grid, profile,
 *    YouTube home/search feed, Facebook news feed) (STRICTLY NOT COUNTED).
 */
object ReelDetectionRules {

    // Target application packages
    const val PACKAGE_INSTAGRAM = "com.instagram.android"
    const val PACKAGE_INSTAGRAM_LITE = "com.instagram.lite"

    const val PACKAGE_FACEBOOK = "com.facebook.katana"
    const val PACKAGE_FACEBOOK_LITE = "com.facebook.lite"
    const val PACKAGE_FACEBOOK_BETA = "com.facebook.wakizashi"

    const val PACKAGE_YOUTUBE = "com.google.android.youtube"
    const val PACKAGE_YOUTUBE_REVANCED = "app.revanced.android.youtube"

    // Debounce window (ms) to ensure one swipe gesture equals strictly one count
    const val SWIPE_DEBOUNCE_MS = 650L

    fun isTargetPackage(packageName: String): Boolean {
        return packageName == PACKAGE_INSTAGRAM ||
               packageName == PACKAGE_INSTAGRAM_LITE ||
               packageName == PACKAGE_FACEBOOK ||
               packageName == PACKAGE_FACEBOOK_LITE ||
               packageName == PACKAGE_FACEBOOK_BETA ||
               packageName == PACKAGE_YOUTUBE ||
               packageName == PACKAGE_YOUTUBE_REVANCED
    }

    fun getAppKey(packageName: String): String {
        return when {
            packageName.contains("instagram") -> "instagram"
            packageName.contains("facebook") -> "facebook"
            packageName.contains("youtube") -> "youtube"
            else -> "other"
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // INSTAGRAM DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object Instagram {
        // Elements that ONLY exist in the full-screen vertical Reels viewer
        val REEL_VIEWER_IDS = listOf(
            "com.instagram.android:id/clips_viewer_view_pager",
            "com.instagram.android:id/clips_video_container",
            "com.instagram.android:id/clips_viewer_container",
            "com.instagram.android:id/clips_item_container",
            "com.instagram.android:id/clips_swipe_refresh_layout",
            "com.instagram.android:id/reel_viewer_root",
            "com.instagram.android:id/clips_author_button",
            "com.instagram.android:id/clips_audio_pill",
            "com.instagram.android:id/clips_action_bar",
            "com.instagram.android:id/clips_remix_button"
        )

        // Strict elements that indicate the user is on normal feed, explore, profile, or DMs
        val NON_REEL_FEED_IDS = listOf(
            "com.instagram.android:id/feed_recycler_view",
            "com.instagram.android:id/sticky_header_list",
            "com.instagram.android:id/main_feed",
            "com.instagram.android:id/story_tray",
            "com.instagram.android:id/action_bar_search_edit_text",
            "com.instagram.android:id/explore_root",
            "com.instagram.android:id/profile_header",
            "com.instagram.android:id/direct_message_list",
            "com.instagram.android:id/inbox_container",
            "com.instagram.android:id/comments_recycler_view"
        )

        val REEL_TEXT_KEYWORDS = listOf(
            "remix this reel",
            "share reel",
            "original audio"
        )

        fun isNonReelScreen(rootNode: AccessibilityNodeInfo?): Boolean {
            if (rootNode == null) return false
            for (id in NON_REEL_FEED_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }
            return false
        }

        fun isReelScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            // If root contains feed/explore/profile indicators, it is NOT a full-screen Reel
            if (rootNode != null && isNonReelScreen(rootNode)) {
                return false
            }

            // Check if source node is part of the Reels viewer
            if (sourceNode != null && isReelNode(sourceNode, "instagram")) {
                return true
            }

            if (rootNode == null) return false

            // Check for known Instagram Reels View IDs
            for (id in REEL_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // Check for strict unique Reels keywords
            for (keyword in REEL_TEXT_KEYWORDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByText(keyword)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            return scanNodeHierarchy(rootNode, "instagram")
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // FACEBOOK DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object Facebook {
        val REEL_VIEWER_IDS = listOf(
            "com.facebook.katana:id/warion_reel_viewer",
            "com.facebook.katana:id/fb_shorts_container",
            "com.facebook.katana:id/fb_shorts_viewer_view_pager",
            "com.facebook.katana:id/reel_video_view"
        )

        val NON_REEL_FEED_IDS = listOf(
            "com.facebook.katana:id/news_feed",
            "com.facebook.katana:id/feed_composer",
            "com.facebook.katana:id/feed_story_message",
            "com.facebook.katana:id/story_tray",
            "com.facebook.katana:id/feed_recycler_view",
            "com.facebook.katana:id/comments_list"
        )

        fun isNonReelScreen(rootNode: AccessibilityNodeInfo?): Boolean {
            if (rootNode == null) return false
            for (id in NON_REEL_FEED_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }
            return false
        }

        fun isReelScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            if (rootNode != null && isNonReelScreen(rootNode)) {
                return false
            }

            if (sourceNode != null && isReelNode(sourceNode, "facebook")) {
                return true
            }

            if (rootNode == null) return false

            for (id in REEL_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            return scanNodeHierarchy(rootNode, "facebook")
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // YOUTUBE SHORTS DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object YouTube {
        val SHORTS_VIEWER_IDS = listOf(
            "com.google.android.youtube:id/reel_recycler",
            "com.google.android.youtube:id/reel_player_page_view",
            "com.google.android.youtube:id/reel_watch_fragment",
            "com.google.android.youtube:id/shorts_container",
            "com.google.android.youtube:id/reel_player_view",
            "com.google.android.youtube:id/reel_video_link_container"
        )

        val NON_SHORTS_FEED_IDS = listOf(
            "com.google.android.youtube:id/results_recycler_view",
            "com.google.android.youtube:id/comments",
            "com.google.android.youtube:id/channel_header"
        )

        fun isNonShortsScreen(rootNode: AccessibilityNodeInfo?): Boolean {
            if (rootNode == null) return false
            // If reel_recycler is present, it's Shorts, not normal feed
            try {
                val shortsNodes = rootNode.findAccessibilityNodeInfosByViewId("com.google.android.youtube:id/reel_recycler")
                if (!shortsNodes.isNullOrEmpty()) {
                    shortsNodes.forEach { it.recycle() }
                    return false
                }
            } catch (_: Exception) {}

            for (id in NON_SHORTS_FEED_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }
            return false
        }

        fun isShortsScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            if (rootNode != null && isNonShortsScreen(rootNode)) {
                return false
            }

            if (sourceNode != null && isReelNode(sourceNode, "youtube")) {
                return true
            }

            if (rootNode == null) return false

            for (id in SHORTS_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            return scanNodeHierarchy(rootNode, "youtube")
        }
    }

    /**
     * Dispatcher to check reel screen status by package name.
     */
    fun isAppReelScreen(
        packageName: String,
        rootNode: AccessibilityNodeInfo?,
        sourceNode: AccessibilityNodeInfo? = null
    ): Boolean {
        return when {
            packageName.contains("instagram") -> Instagram.isReelScreen(rootNode, sourceNode)
            packageName.contains("facebook") -> Facebook.isReelScreen(rootNode, sourceNode)
            packageName.contains("youtube") -> YouTube.isShortsScreen(rootNode, sourceNode)
            else -> false
        }
    }

    /**
     * Fast check whether a single node matches reel characteristics.
     * STRICT: No generic like buttons, no LithoView, no loose "shorts" bottom tab matches.
     */
    private fun isReelNode(node: AccessibilityNodeInfo, appKey: String): Boolean {
        val viewId = node.viewIdResourceName?.lowercase() ?: ""
        val desc = node.contentDescription?.toString()?.lowercase() ?: ""
        val className = node.className?.toString() ?: ""

        when (appKey) {
            "instagram" -> {
                // Must be a clips viewer container or clips component
                if (viewId.contains("clips_viewer_view_pager") ||
                    viewId.contains("clips_video_container") ||
                    viewId.contains("clips_viewer_container") ||
                    viewId.contains("clips_item_container") ||
                    viewId.contains("clips_swipe_refresh_layout") ||
                    viewId.contains("clips_author_button") ||
                    viewId.contains("clips_audio_pill") ||
                    viewId.contains("clips_action_bar")) {
                    return true
                }
                if (desc.contains("remix this reel") || desc.contains("reel by ")) {
                    return true
                }
                if (className.contains("ReboundViewPager") && !viewId.contains("feed")) {
                    return true
                }
            }
            "facebook" -> {
                if (viewId.contains("warion_reel_viewer") ||
                    viewId.contains("fb_shorts_container") ||
                    viewId.contains("fb_shorts_viewer_view_pager") ||
                    viewId.contains("reel_video_view")) {
                    return true
                }
                if (desc.contains("remix this reel")) {
                    return true
                }
            }
            "youtube" -> {
                if (viewId.contains("reel_recycler") ||
                    viewId.contains("reel_player_page_view") ||
                    viewId.contains("reel_watch_fragment") ||
                    viewId.contains("shorts_container") ||
                    viewId.contains("reel_player_view")) {
                    return true
                }
                if (className.contains("ReelPlayerView")) {
                    return true
                }
            }
        }
        return false
    }

    /**
     * Checks if the scrolling source node belongs to a known NON-REEL feed
     * (Home feed, search results, comments, stories, profile).
     */
    fun isNonReelScrollSource(source: AccessibilityNodeInfo?, appKey: String): Boolean {
        if (source == null) return false
        val viewId = source.viewIdResourceName?.lowercase() ?: ""
        val desc = source.contentDescription?.toString()?.lowercase() ?: ""

        when (appKey) {
            "instagram" -> {
                if (viewId.contains("feed_recycler_view") ||
                    viewId.contains("sticky_header") ||
                    viewId.contains("main_feed") ||
                    viewId.contains("story_tray") ||
                    viewId.contains("comments_recycler_view") ||
                    viewId.contains("inbox") ||
                    viewId.contains("direct_message") ||
                    viewId.contains("explore")) {
                    return true
                }
            }
            "facebook" -> {
                if (viewId.contains("news_feed") ||
                    viewId.contains("feed_composer") ||
                    viewId.contains("feed_story") ||
                    viewId.contains("story_tray") ||
                    viewId.contains("feed_recycler_view") ||
                    viewId.contains("comments_list")) {
                    return true
                }
            }
            "youtube" -> {
                if (viewId.contains("results_recycler_view") ||
                    viewId.contains("watch_while_layout") ||
                    viewId.contains("comments") ||
                    desc.contains("search results") ||
                    desc.contains("explore")) {
                    return true
                }
            }
        }
        return false
    }

    /**
     * Verifies with high confidence whether an incoming scroll event is an actual Reel swipe.
     */
    fun isVerifiedReelSwipe(
        packageName: String,
        rootNode: AccessibilityNodeInfo?,
        sourceNode: AccessibilityNodeInfo?
    ): Boolean {
        val appKey = getAppKey(packageName)

        // 1. Direct disqualification: Is the scrolling view a known feed?
        if (sourceNode != null && isNonReelScrollSource(sourceNode, appKey)) {
            return false
        }

        // 2. Direct check on the scrolling node
        if (sourceNode != null) {
            val sId = sourceNode.viewIdResourceName?.lowercase() ?: ""
            val sClass = sourceNode.className?.toString() ?: ""

            when (appKey) {
                "instagram" -> {
                    if (sId.contains("clips_viewer_view_pager") ||
                        sId.contains("clips_item_container") ||
                        sId.contains("clips_video_container") ||
                        sId.contains("clips_swipe_refresh_layout") ||
                        sClass.contains("ReboundViewPager")) {
                        return true
                    }
                }
                "facebook" -> {
                    if (sId.contains("warion_reel_viewer") ||
                        sId.contains("fb_shorts_viewer_view_pager") ||
                        sId.contains("fb_shorts_container") ||
                        sId.contains("reel_video_view")) {
                        return true
                    }
                }
                "youtube" -> {
                    if (sId.contains("reel_recycler") ||
                        sId.contains("reel_player_page_view") ||
                        sId.contains("shorts_container")) {
                        return true
                    }
                }
            }

            // Check up to 4 parent levels for the reel pager container
            try {
                var parent = sourceNode.parent
                var depth = 0
                while (parent != null && depth < 4) {
                    val pId = parent.viewIdResourceName?.lowercase() ?: ""
                    val pClass = parent.className?.toString() ?: ""

                    when (appKey) {
                        "instagram" -> {
                            if (pId.contains("clips_viewer_view_pager") ||
                                pId.contains("clips_video_container") ||
                                pId.contains("clips_viewer_container") ||
                                pClass.contains("ReboundViewPager")) {
                                parent.recycle()
                                return true
                            }
                        }
                        "facebook" -> {
                            if (pId.contains("warion_reel_viewer") ||
                                pId.contains("fb_shorts_viewer_view_pager") ||
                                pId.contains("fb_shorts_container")) {
                                parent.recycle()
                                return true
                            }
                        }
                        "youtube" -> {
                            if (pId.contains("reel_recycler") ||
                                pId.contains("shorts_container") ||
                                pId.contains("reel_watch_fragment")) {
                                parent.recycle()
                                return true
                            }
                        }
                    }
                    val prev = parent
                    parent = parent.parent
                    prev.recycle()
                    depth++
                }
                parent?.recycle()
            } catch (_: Exception) {}
        }

        // 3. Fallback: Check if the entire screen hierarchy is confirmed as a Reel screen
        return isAppReelScreen(packageName, rootNode, sourceNode)
    }

    /**
     * Scans top levels of node hierarchy (max 30 nodes) for strict reel indicators.
     */
    private fun scanNodeHierarchy(root: AccessibilityNodeInfo, appKey: String): Boolean {
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var visited = 0
        val maxNodes = 30

        while (queue.isNotEmpty() && visited < maxNodes) {
            val current = queue.removeFirst()
            visited++

            if (isReelNode(current, appKey)) {
                return true
            }

            for (i in 0 until current.childCount) {
                val child = current.getChild(i) ?: continue
                queue.add(child)
            }
        }
        return false
    }
}
