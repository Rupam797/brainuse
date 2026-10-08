package com.scrollcount.counter

import android.view.accessibility.AccessibilityNodeInfo

/**
 * Centralized detection rules for Instagram Reels, Facebook Reels/Videos, and YouTube Shorts.
 * Uses a multi-layered detection strategy:
 * 1. Known View IDs (with package prefix or suffix)
 * 2. Accessibility text & content descriptions (resilient against view ID obfuscation)
 * 3. Scrolling container types & gesture direction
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
        val REEL_VIEWER_IDS = listOf(
            "com.instagram.android:id/clips_video_container",
            "com.instagram.android:id/clips_viewer_container",
            "com.instagram.android:id/reel_viewer_root",
            "com.instagram.android:id/clips_viewer_view_pager",
            "com.instagram.android:id/clips_swipe_refresh_layout",
            "com.instagram.android:id/clips_item_container",
            "com.instagram.android:id/clips_author_button",
            "com.instagram.android:id/video_container",
            "com.instagram.android:id/reel_viewer_title",
            "com.instagram.android:id/like_button",
            "com.instagram.android:id/comment_button"
        )

        val REEL_TEXT_KEYWORDS = listOf(
            "reel by",
            "reels",
            "original audio",
            "remix this reel",
            "share reel",
            "use audio",
            "audio",
            "remix"
        )

        // Strict screens that are definitely NOT reels (e.g. DM conversation thread)
        val EXCLUSIVE_NON_REEL_IDS = listOf(
            "com.instagram.android:id/direct_message_list",
            "com.instagram.android:id/inbox_container",
            "com.instagram.android:id/profile_header"
        )

        fun isReelScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            // 1. Check source node directly if provided
            if (sourceNode != null && isReelNode(sourceNode, "instagram")) {
                return true
            }

            if (rootNode == null) return false

            // 2. Check for known Instagram Reels View IDs
            for (id in REEL_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 3. Check for Reels content description or text keywords
            for (keyword in REEL_TEXT_KEYWORDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByText(keyword)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 4. Traversal check for partial ID or description match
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
            "com.facebook.katana:id/reel_video_view",
            "com.facebook.katana:id/fb_shorts_viewer_view_pager",
            "com.facebook.katana:id/fb_shorts",
            "com.facebook.katana:id/warion",
            "com.facebook.katana:id/reel"
        )

        val REEL_TEXT_KEYWORDS = listOf(
            "reels",
            "reel by",
            "reels and short videos",
            "reels video",
            "shorts",
            "remix this reel",
            "leave a comment",
            "send in messenger",
            "share this video",
            "original audio",
            "facebook reels",
            "watch and reels"
        )

        fun isReelScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            // 1. Check source node directly if provided
            if (sourceNode != null && isReelNode(sourceNode, "facebook")) {
                return true
            }

            if (rootNode == null) return false

            // 2. Check known Facebook Reel IDs
            for (id in REEL_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 3. Check text/keywords
            for (keyword in REEL_TEXT_KEYWORDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByText(keyword)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 4. Traversal scan for Litho / dynamic components
            return scanNodeHierarchy(rootNode, "facebook")
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // YOUTUBE SHORTS DETECTION RULES
    // ─────────────────────────────────────────────────────────────────
    object YouTube {
        val SHORTS_VIEWER_IDS = listOf(
            "com.google.android.youtube:id/reel_player_page_view",
            "com.google.android.youtube:id/reel_watch_fragment",
            "com.google.android.youtube:id/reel_recycler",
            "com.google.android.youtube:id/shorts_container",
            "com.google.android.youtube:id/reel_player_view",
            "com.google.android.youtube:id/reel_player_overlay",
            "com.google.android.youtube:id/shorts_shelf_item",
            "com.google.android.youtube:id/reel_video_link_container"
        )

        val SHORTS_TEXT_KEYWORDS = listOf(
            "dislike this video",
            "like this video along with",
            "shorts",
            "remix",
            "use this sound",
            "sound -"
        )

        fun isShortsScreen(rootNode: AccessibilityNodeInfo?, sourceNode: AccessibilityNodeInfo? = null): Boolean {
            if (rootNode == null && sourceNode == null) return false

            // 1. Check source node directly
            if (sourceNode != null && isReelNode(sourceNode, "youtube")) {
                return true
            }

            if (rootNode == null) return false

            // 2. Check for YouTube Shorts View IDs
            for (id in SHORTS_VIEWER_IDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByViewId(id)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 3. Check for unique YouTube Shorts keywords
            for (keyword in SHORTS_TEXT_KEYWORDS) {
                try {
                    val nodes = rootNode.findAccessibilityNodeInfosByText(keyword)
                    if (!nodes.isNullOrEmpty()) {
                        nodes.forEach { it.recycle() }
                        return true
                    }
                } catch (_: Exception) {}
            }

            // 4. Traversal scan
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
     */
    private fun isReelNode(node: AccessibilityNodeInfo, appKey: String): Boolean {
        val viewId = node.viewIdResourceName?.lowercase() ?: ""
        val desc = node.contentDescription?.toString()?.lowercase() ?: ""
        val text = node.text?.toString()?.lowercase() ?: ""
        val className = node.className?.toString() ?: ""

        when (appKey) {
            "instagram" -> {
                if (viewId.contains("clips") || viewId.contains("reel") || viewId.contains("like_button")) return true
                if (desc.contains("reel") || desc.contains("audio") || desc.contains("remix")) return true
                if (text.contains("reels") || text.contains("audio")) return true
                if (className.contains("ReboundViewPager") || className.contains("ViewPager2")) return true
            }
            "facebook" -> {
                if (viewId.contains("reel") || viewId.contains("shorts") || viewId.contains("warion")) return true
                if (desc.contains("reel") || desc.contains("shorts") || desc.contains("remix")) return true
                if (text.contains("reels") || text.contains("shorts")) return true
                if (className.contains("ViewPager2") || className.contains("LithoView")) return true
            }
            "youtube" -> {
                if (viewId.contains("reel") || viewId.contains("shorts")) return true
                if (desc.contains("dislike this video") || desc.contains("shorts") || desc.contains("remix")) return true
                if (text.contains("shorts") || text.contains("remix")) return true
                if (className.contains("ReelPlayerView") || className.contains("ViewPager2")) return true
            }
        }
        return false
    }

    /**
     * Scans top levels of node hierarchy (max 40 nodes) for reel indicators.
     */
    private fun scanNodeHierarchy(root: AccessibilityNodeInfo, appKey: String): Boolean {
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var visited = 0
        val maxNodes = 40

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
