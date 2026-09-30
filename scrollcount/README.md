# ScrollCount ⚡

**ScrollCount** is a privacy-first Android application and companion backend that tracks how many Instagram Reels and Facebook short videos you watch each day, shows a real-time floating draggable overlay pill over those apps, and delivers rich usage analytics and shareable summary cards.

---

## Architecture & Tech Stack

```
scrollcount/
├── mobile/             # Bare React Native (TypeScript) + Custom Kotlin Native Module
│   ├── android/        # Room SQLite DB, ReelAccessibilityService, FloatingOverlay, ScreenTime
│   └── src/            # React Navigation, Zustand, react-native-gifted-charts, react-native-view-shot
├── backend/            # Spring Boot 3 (Java 21), Spring Data JPA, Spring Security + JWT, Flyway
├── docker-compose.yml  # MySQL 8 + Spring Boot containerization
├── README.md           # Setup, physical device guide & troubleshooting
└── TESTING.md          # Manual verification checklist
```

- **Mobile**: React Native 0.74 (Bare workflow, TypeScript) + Kotlin native module
- **Local DB**: Room (SQLite on-device, persists across app restarts, resets at midnight)
- **Backend**: Spring Boot 3.2.5, Java 21, Spring Web, Spring Data JPA, Flyway migrations, Lombok, JWT (BCrypt)
- **Database**: MySQL 8.0 (Stores daily aggregates only: `reels_count`, `seconds_spent`; zero per-reel event logs)
- **OS**: Android only (API 24+). iOS is not supported.

---

## 1. Quick Start with Docker (Backend + MySQL)

Boot MySQL and the Spring Boot backend with a single command:

```bash
docker-compose up --build -d
```

- **Backend API**: `http://localhost:8080/api`
- **Swagger / OpenAPI Documentation**: `http://localhost:8080/swagger-ui.html`
- **MySQL Database**: `localhost:3306` (Database: `scrollcount`, User: `scrollcount`, Pass: `scrollcount123`)

To verify the backend is running:
```bash
curl http://localhost:8080/swagger-ui.html
```

---

## 2. Running the Mobile App on a Physical Android Device

> **Why Physical Device?**
> Instagram and Facebook frequently fail or restrict reel video feeds inside standard Android emulators due to OpenGL, DRM, and Play Integrity checks. Testing swipe detection **must** be performed on a real physical Android device.

### Prerequisites:
1. Android device running Android 7.0 (API 24) or newer.
2. USB Debugging enabled on your Android device:
   - Go to **Settings** > **About Phone** > Tap **Build Number** 7 times.
   - Go to **Settings** > **Developer Options** > Enable **USB Debugging**.
3. Connect device to your computer via USB.
4. Run `adb devices` and ensure your device appears as `device`.

### Steps:

1. **Install Node dependencies:**
   ```bash
   cd mobile
   npm install
   ```

2. **Configure Backend URL for Physical Device:**
   On a physical device, `10.0.2.2` will not resolve. You have two options:

   - **Option A (Recommended: ADB Reverse):**
     Forward port 8080 from your device to your PC:
     ```bash
     adb reverse tcp:8080 tcp:8080
     ```
     Then set `API_URL=http://localhost:8080/api` in `mobile/src/api/client.ts`.

   - **Option B (LAN IP):**
     Find your PC's local Wi-Fi IP (e.g. `192.168.1.50`) and update `BASE_URL` in `mobile/src/api/client.ts` to `http://192.168.1.50:8080/api`. Make sure your phone and PC are on the same Wi-Fi.

3. **Start the Metro Bundler:**
   ```bash
   npm start
   ```

4. **Build and install the debug APK on your phone:**
   ```bash
   npm run android
   ```

---

## 3. Granting the 3 Required Android Permissions

When you first open ScrollCount, you will be guided through an onboarding screen to grant 3 specific permissions:

### Step 1: Accessibility Service (`ReelAccessibilityService`)
- **Why it is needed:** Detects scroll gestures exclusively when Instagram or Facebook video screens are active to increment the reel counter.
- **Privacy Disclosure:** ScrollCount **never** reads, captures, or transmits screen content, text, comments, or direct messages.
- **How to grant:**
  1. Tap **Grant Permission** on Step 1.
  2. Review the mandatory in-app disclosure dialog and tap **Open Settings**.
  3. Under **Downloaded Apps / Installed Services**, select **ScrollCount**.
  4. Toggle the switch to **ON** and accept the Android system prompt.

### Step 2: Display Over Other Apps (`SYSTEM_ALERT_WINDOW`)
- **Why it is needed:** Allows the floating draggable pill ("Reels: N | mm:ss") to stay visible over Instagram and Facebook while you watch reels.
- **How to grant:**
  1. Tap **Grant Permission** on Step 2.
  2. In the Android settings list, find **ScrollCount**.
  3. Toggle **Allow display over other apps** to **ON**.

### Step 3: Usage Access (`PACKAGE_USAGE_STATS`)
- **Why it is needed:** Accurately calculates total daily screen time inside Instagram and Facebook without draining battery.
- **How to grant:**
  1. Tap **Grant Permission** on Step 3.
  2. Find **ScrollCount** in the Usage Access list.
  3. Toggle **Permit usage access** to **ON**.

---

## 4. Troubleshooting: When Reel Detection Breaks After an App Update

Instagram and Facebook regularly update their layout view hierarchies and view IDs (e.g., obfuscating or renaming resource IDs). All detection logic is intentionally decoupled into a single configuration file:

📁 **[`ReelDetectionRules.kt`](mobile/android/app/src/main/java/com/scrollcount/counter/ReelDetectionRules.kt)**

### Diagnostic Procedure:
1. Open Instagram/Facebook on your device and navigate to a Reel.
2. Inspect the live UI hierarchy using **Android Studio Layout Inspector** or run:
   ```bash
   adb shell uiautomator dump /sdcard/window_dump.xml
   adb pull /sdcard/window_dump.xml .
   ```
3. Search `window_dump.xml` for the view IDs or container classes active during video playback.
4. Update `ReelDetectionRules.kt`:
   - Add new container classes into `REEL_CONTAINER_CLASSES`.
   - Add new clips/video view IDs into `REEL_VIEWER_IDS`.
   - Add any newly introduced feed/inbox containers to `IGNORED_SCREEN_INDICATORS` to prevent false positives in DMs or feed scrolling.
5. Rebuild and deploy:
   ```bash
   cd mobile && npm run android
   ```

---

## 5. Security & Privacy Highlights

- **Zero Content Scraping**: The accessibility service strictly inspects event types (`TYPE_VIEW_SCROLLED`) and view resource identifier presence. It **never calls** `getText()` on nodes.
- **Offline First**: All counts and durations are stored locally in Room SQLite first. The app remains fully functional without an internet connection.
- **Aggregated Server Sync**: The backend database only accepts daily aggregates (`reels_count`, `seconds_spent`). No timestamps, per-reel records, or behavioral trails are retained.
- **GDPR / Google Play Compliance**: Users can delete their account and all synced data at any time via **Settings** > **Delete Account & Data**.
