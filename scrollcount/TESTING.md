# ScrollCount - Manual Testing Checklist

Use this checklist to perform end-to-end verification of ScrollCount on a physical Android device and backend container.

---

## 1. Backend Verification

- [ ] **Docker Containers Boot**
  - Run `docker-compose up -d`.
  - Verify both `scrollcount-mysql` and `scrollcount-backend` are running and healthy:
    `docker-compose ps`
- [ ] **Flyway Migration**
  - Verify database tables created: `users`, `daily_stats`, `flyway_schema_history`.
- [ ] **Swagger Documentation**
  - Open `http://localhost:8080/swagger-ui.html` in browser.
  - Verify all auth and stats endpoints are documented.
- [ ] **Automated Unit & Integration Tests**
  - Run `cd backend && ./mvnw test` (or `mvn test`).
  - Verify `StatsServiceTest` and `StatsSyncIntegrationTest` pass.

---

## 2. Onboarding & Permissions Flow

- [ ] **Clean App Launch**
  - Launch app on device. Onboarding screen appears if permissions are missing.
- [ ] **Accessibility Disclosure Dialog**
  - Tap "Grant Permission" on Step 1 (Accessibility).
  - Verify the Google Play disclosure dialog pops up explaining why Accessibility is needed and confirming that no screen content is read.
  - Tap "Open Settings" and enable **ScrollCount**.
  - Return to app: verify Step 1 status changes to "Permission Granted" (green badge).
- [ ] **Overlay Permission**
  - Tap "Grant Permission" on Step 2 (Overlay).
  - Enable "Allow display over other apps".
  - Return to app: verify Step 2 turns green.
- [ ] **Usage Access Permission**
  - Tap "Grant Permission" on Step 3 (Usage Access).
  - Allow access in system settings.
  - Return to app: verify Step 3 turns green.
- [ ] **Proceed**
  - Tap "Get Started" to navigate to the Auth flow.

---

## 3. Authentication & Account Management

- [ ] **User Registration**
  - Register with a valid name, email, and password (≥6 chars).
  - Verify token received and navigation proceeds to MainTabs (Dashboard).
- [ ] **User Login**
  - Log out from Settings screen.
  - Sign in with the registered credentials.
- [ ] **Offline Skip**
  - Test "Use Offline Without Account": verify dashboard opens and local tracking works without login.
- [ ] **Delete Account ("Delete my data")**
  - Go to Settings > Delete Account & Data.
  - Confirm dialog: verify account and all synced stats are wiped from backend MySQL and user is returned to Auth screen.

---

## 4. Reel Counting & Swipe Detection

- [ ] **Instagram Reel Swiping**
  - Open Instagram on device.
  - Navigate to the **Reels** tab.
  - Observe floating overlay pill appear: `Reels: 0 | 00:00`.
  - Swipe up to the next reel.
  - Verify counter immediately increments to `1`.
  - Rapid double swipe: verify debouncing (~700ms) prevents double counting for a single swipe gesture.
- [ ] **False-Positive Prevention**
  - In Instagram, navigate to:
    - Direct Messages (inbox) -> Scroll up/down. Verify count **does not** increment.
    - Main Home Feed -> Scroll posts. Verify count **does not** increment.
    - User Profile -> Scroll grid. Verify count **does not** increment.
- [ ] **Facebook Video Swiping**
  - Open Facebook app.
  - Navigate to Reels / Shorts player.
  - Verify overlay updates and counts increments upon vertical swipe.
  - Scroll main News Feed: verify count does not increment.

---

## 5. Floating Overlay Pill

- [ ] **Draggable Behavior**
  - Touch and drag the overlay pill to different positions on screen.
  - Verify smooth movement and that touch releases maintain new position.
- [ ] **Live Session Timer**
  - Keep Reel open for 30 seconds.
  - Verify timer increments: `00:01`, `00:02`, ..., `00:30`.
- [ ] **Auto-Hide Behavior**
  - Press Home button to exit Instagram/Facebook.
  - Verify the floating overlay pill automatically hides.
  - Return to Instagram: verify pill reappears.

---

## 6. Dashboard & Room Persistence

- [ ] **Live Dashboard Updates**
  - Open ScrollCount app.
  - Verify today's count reflects the reels counted in the previous test.
  - Verify per-app breakdown correctly allocates counts between Instagram and Facebook.
  - Verify daily goal progress bar fills proportionally.
- [ ] **Data Persistence Across Restarts**
  - Force close ScrollCount app via recent apps switcher.
  - Re-open ScrollCount: verify today's counts and time remain intact from Room DB.

---

## 7. Analytics & Charts

- [ ] **Time Range Toggles**
  - Open **Analytics** tab.
  - Toggle between **Today**, **Past 7 Days**, and **Past 30 Days**.
  - Verify bar charts (reels) and line charts (minutes) render without errors.
- [ ] **Streaks & Most Used App**
  - Verify Current Streak and Longest Streak indicators show accurate day counts.
  - Verify the "Most Used" app card accurately reflects whether Instagram or Facebook had more views.

---

## 8. Share Summary Card

- [ ] **Visual Preview**
  - Open **Share** tab.
  - Verify high-resolution gradient card renders with today's count, duration, and app breakdown.
- [ ] **Export Image (react-native-view-shot + react-native-share)**
  - Tap "Share Image Card".
  - Verify Android system share sheet appears with the generated PNG image preview.
  - Select an app (e.g., WhatsApp, Telegram, or Save to Device) and verify the image card is created cleanly without clipping.

---

## 9. Background Sync (WorkManager)

- [ ] **Manual Sync**
  - On Dashboard, pull-down to refresh.
  - Check MySQL database: `SELECT * FROM daily_stats;`
  - Verify row inserted/updated with user ID, app name, date, reel count, and seconds.
- [ ] **Periodic Background Sync**
  - Verify `SyncWorker` is registered in `WorkManager` with a 15-minute interval.
