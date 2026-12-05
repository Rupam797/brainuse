# Brainuse ProGuard Rules

# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-dontwarn com.facebook.react.**

# Google Sign-In
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**

# JWT / Jackson
-keep class io.jsonwebtoken.** { *; }
-dontwarn io.jsonwebtoken.**

# Room
-keep class * extends androidx.room.RoomDatabase { *; }
-keep @androidx.room.Entity class * { *; }

# Keep accessibility service
-keep class com.scrollcount.counter.** { *; }

# Keep widget provider
-keep class com.scrollcount.counter.BrainuseWidgetProvider { *; }

# OkHttp
-dontwarn okhttp3.**
-dontwarn okio.**

# General Android
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
