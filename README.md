# BRAINUSE (ScrollCount) 🧠⚡

> **Mindful Short-Form Video Tracking, Real-Time Floating Dynamic Island, Android Home Screen Widget, Offline-First Room Architecture & Spring Boot Backend.**

---

## 📑 Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Full System Architecture](#2-full-system-architecture)
3. [Database Architecture & Data Dictionary](#3-database-architecture--data-dictionary)
4. [Entity-Relationship Diagrams (ERD)](#4-entity-relationship-diagrams-erd)
5. [Data Flow Diagrams (DFD)](#5-data-flow-diagrams-dfd)
   - [DFD Level 0: Context Diagram](#dfd-level-0-context-diagram)
   - [DFD Level 1: System Data Flow](#dfd-level-1-system-data-flow)
   - [DFD Level 2: Reel Detection & Sync Pipeline](#dfd-level-2-reel-detection--sync-pipeline)
6. [Core System Components](#6-core-system-components)
   - [Native Android Engine (Kotlin)](#native-android-engine-kotlin)
   - [React Native Frontend (TypeScript)](#react-native-frontend-typescript)
   - [Spring Boot 3 REST Backend (Java 21)](#spring-boot-3-rest-backend-java-21)
7. [API Specification & Endpoints](#7-api-specification--endpoints)
8. [Security, Privacy & Android Permissions](#8-security-privacy--android-permissions)
9. [Deployment & Installation Guide](#9-deployment--installation-guide)

---

## 1. Executive Summary

**BRAINUSE** (internally package-named `com.scrollcount`) is an open-source, privacy-first mobile application and companion backend service designed to curb short-form video addiction across **Instagram Reels**, **YouTube Shorts**, and **Facebook Reels**.

### Key Capabilities:
- **Zero-Latency Swipe Tracking**: Utilizes Android's `AccessibilityService` to identify vertical swipe gestures within target short-form video containers without capturing screen pixels or reading user text.
- **Interactive Floating Dynamic Island**: An Apple-style draggable overlay pill (`FloatingCounterView`) displayed exclusively while watching short-form videos. Automatically hides when exiting target apps or when the screen turns off. Supports tap-to-expand timer counting and dual Dark/Light mode theme switching.
- **Home Screen AppWidget**: Native Android 2x2 widget featuring a circular reel counter, dynamic 6-level brain health mascot, streak counter (`🔥 X days`), and quick launch shortcut.
- **Offline-First Architecture**: Powered by on-device SQLite (Room ORM). Functions seamlessly with zero network connectivity and synchronizes aggregated metrics to the cloud when connected.
- **Detailed Usage Analytics**: Per-app breakdown dashboards (Instagram, YouTube, Facebook), circular goal rings, multi-day bar and line trend charts, streak tracking, and personalized performance insights.

---

## 2. Full System Architecture

```mermaid
graph TD
    subgraph "Android Client (Device)"
        subgraph "Native Android Subsystem (Kotlin)"
            AS["ReelAccessibilityService<br/>(Gesture & Window Detection)"]
            FCS["FloatingCounterService<br/>(Overlay WindowManager)"]
            FCV["FloatingCounterView<br/>(Dynamic Island Pill)"]
            STT["ScreenTimeTracker<br/>(UsageStatsManager)"]
            BWP["BrainuseWidgetProvider<br/>(RemoteViews AppWidget)"]
            RDB[("Room Database<br/>(daily_stats.db)")]
            SCM["ScrollCounterModule<br/>(React Native JNI Bridge)"]
        end

        subgraph "React Native UI Layer (TypeScript)"
            RN_STORE["Zustand Stores<br/>(useStatsStore, useSettingsStore, useAuthStore)"]
            RN_SCREENS["Screens<br/>(Dashboard, Progress/Analytics, Battle, Settings)"]
            RN_COMP["Components & Theme<br/>(AppBackground, ChartCard, Icons, Dual Themes)"]
        end
    end

    subgraph "Cloud Backend Subsystem"
        SB["Spring Boot 3.2.5 Backend<br/>(Java 21 / Spring Security / JWT)"]
        FLYWAY["Flyway Migration Engine"]
        MDB[("MySQL 8.0 Database<br/>(users, daily_stats)")]
    end

    %% Client Interactions
    AS -->|"Swipe detected & debounced"| RDB
    AS -->|"Update count & app"| FCS
    FCS -->|"Render state & theme"| FCV
    AS -->|"Emit onReelCountChanged"| SCM
    STT -->|"Aggregate screen time"| SCM
    SCM -->|"Async Promises & Events"| RN_STORE
    RN_STORE -->|"Reactive State"| RN_SCREENS
    RDB -->|"Daily Stats & Streaks"| BWP

    %% Cloud Sync
    SCM -->|"POST /api/stats/sync (JWT)"| SB
    SB -->|"Validate Schema"| FLYWAY
    SB -->|"JPA Hibernate ORM"| MDB
```

---

## 3. Database Architecture & Data Dictionary

BRAINUSE utilizes a hybrid database architecture:
1. **Local Embedded Database**: Android Room (SQLite) for instantaneous offline persistence, local streaks, and widget data.
2. **Cloud Database**: MySQL 8.0 with Flyway migrations for user authentication and cross-device synced daily aggregates.

---

### 3.1 Local Database: Android Room (`daily_stats`)

* **Entity Class**: `com.scrollcount.db.DailyStatsEntity`
* **DAO Interface**: `com.scrollcount.db.DailyStatsDao`
* **Database Class**: `com.scrollcount.db.AppDatabase`
* **Location on Device**: `/data/data/com.scrollcount/databases/daily_stats.db`

#### SQLite Schema Definition:
```sql
CREATE TABLE IF NOT EXISTS daily_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    app_name TEXT NOT NULL,
    date TEXT NOT NULL,
    reels_count INTEGER NOT NULL DEFAULT 0,
    seconds_spent INTEGER NOT NULL DEFAULT 0,
    synced INTEGER NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS index_daily_stats_app_name_date 
ON daily_stats(app_name, date);

CREATE INDEX IF NOT EXISTS index_daily_stats_synced 
ON daily_stats(synced);
```

#### Local Data Dictionary:
| Column Name | SQLite Type | Nullable | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto-Inc | Surrogate local primary key |
| `app_name` | `TEXT` | NO | None | Identifier: `instagram`, `facebook`, `youtube` |
| `date` | `TEXT` | NO | None | Date formatted as ISO local `YYYY-MM-DD` |
| `reels_count` | `INTEGER` | NO | `0` | Number of short-form videos scrolled |
| `seconds_spent`| `INTEGER` | NO | `0` | Seconds spent inside the application |
| `synced` | `INTEGER` | NO | `0` | Boolean flag (`0` = unsynced, `1` = synced with cloud) |

---

### 3.2 Cloud Database: MySQL 8.0 Schema

* **Migration Script**: `V1__create_tables.sql`
* **Character Set**: `utf8mb4`
* **Collation**: `utf8mb4_unicode_ci`

```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE daily_stats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    app_name VARCHAR(100) NOT NULL,
    stat_date DATE NOT NULL,
    reels_count INT NOT NULL DEFAULT 0,
    seconds_spent INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_daily_stats_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_app_date UNIQUE (user_id, app_name, stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_daily_stats_user_date ON daily_stats(user_id, stat_date);
CREATE INDEX idx_daily_stats_app ON daily_stats(app_name);
```

#### Cloud Data Dictionary:

#### Table: `users`
| Column Name | SQL Type | Nullable | Key | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | PK | Auto-Inc | Unique User ID |
| `name` | `VARCHAR(100)` | NO | | None | User's display name |
| `email` | `VARCHAR(255)` | NO | UK | None | Unique login email address |
| `password_hash`| `VARCHAR(255)` | NO | | None | BCrypt encrypted password hash |
| `created_at` | `TIMESTAMP` | YES | | `CURRENT_TIMESTAMP` | Account registration timestamp |

#### Table: `daily_stats`
| Column Name | SQL Type | Nullable | Key | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | NO | PK | Auto-Inc | Unique Stat Record ID |
| `user_id` | `BIGINT` | NO | FK | None | References `users(id)` with Cascade Delete |
| `app_name` | `VARCHAR(100)` | NO | IDX | None | `instagram`, `facebook`, `youtube` |
| `stat_date` | `DATE` | NO | IDX | None | Calendar date (`YYYY-MM-DD`) |
| `reels_count` | `INT` | NO | | `0` | Aggregated reel swipes for the day |
| `seconds_spent`| `INT` | NO | | `0` | Total time spent in seconds |
| `updated_at` | `TIMESTAMP` | YES | | `CURRENT_TIMESTAMP` | Timestamp of last synchronization update |

---

## 4. Entity-Relationship Diagrams (ERD)

```mermaid
erDiagram
    USERS ||--o{ DAILY_STATS : "has many"
    
    USERS {
        BIGINT id PK "Auto Increment"
        VARCHAR name "User full name"
        VARCHAR email UK "Unique email address"
        VARCHAR password_hash "BCrypt hash"
        TIMESTAMP created_at "Registration timestamp"
    }

    DAILY_STATS {
        BIGINT id PK "Auto Increment"
        BIGINT user_id FK "References users(id)"
        VARCHAR app_name "instagram | facebook | youtube"
        DATE stat_date "Date YYYY-MM-DD"
        INT reels_count "Aggregated reel count"
        INT seconds_spent "Active seconds tracked"
        TIMESTAMP updated_at "Auto-updated timestamp"
    }

    LOCAL_ROOM_DAILY_STATS {
        INTEGER id PK "Auto Increment (Room)"
        TEXT app_name "App key"
        TEXT date "Local date YYYY-MM-DD"
        INTEGER reels_count "Local counter"
        INTEGER seconds_spent "Screen time seconds"
        INTEGER synced "0 = pending, 1 = synced"
    }
```

---

## 5. Data Flow Diagrams (DFD)

### DFD Level 0: Context Diagram

```mermaid
flowchart TD
    User([User])
    OS([Android Operating System])
    BrainuseApp[BRAINUSE Mobile Client]
    CloudBackend[Spring Boot 3 Cloud API]
    MySQLDB[(MySQL 8 Database)]

    User -->|"Scrolls Reels & Shorts"| OS
    OS -->|"AccessibilityEvents & UsageStats"| BrainuseApp
    BrainuseApp -->|"Displays Floating Dynamic Island"| User
    BrainuseApp -->|"Updates Home Screen Widget"| OS
    BrainuseApp -->|"HTTPS Batch Sync (JWT)"| CloudBackend
    CloudBackend -->|"Upsert Daily Aggregates"| MySQLDB
    CloudBackend -->|"Summary & Streak Responses"| BrainuseApp
```

---

### DFD Level 1: System Data Flow

```mermaid
flowchart LR
    subgraph "Perception Layer"
        EVT["Accessibility & Touch Events"]
        PKG["Active Window Package Manager"]
    end

    subgraph "Processing & Persistence (Mobile)"
        P1["1.0 Gesture Filtering & Debounce Engine"]
        P2["2.0 Window Manager Overlay Controller"]
        P3["3.0 Room SQLite Storage Engine"]
        P4["4.0 Bridge Serializer (ScrollCounterModule)"]
    end

    subgraph "Presentation Layer"
        UI1["Dynamic Island Floating Overlay"]
        UI2["Home Screen 2x2 AppWidget"]
        UI3["React Native Analytics Dashboard"]
    end

    subgraph "Backend Cloud"
        P5["5.0 Spring Security & Stats Service"]
        DB[(Cloud MySQL)]
    end

    EVT --> P1
    PKG --> P1
    P1 -->|"Swipe Validated"| P2
    P1 -->|"Increment Count"| P3
    P2 -->|"Display / Hide Pill"| UI1
    P3 -->|"Fetch Today Counts"| UI2
    P3 -->|"Query Range Stats"| P4
    P4 -->|"Zustand Store Actions"| UI3
    P3 -->|"Unsynced Rows"| P5
    P5 -->|"Idempotent Upsert"| DB
```

---

### DFD Level 2: Reel Detection & Sync Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Instagram as Instagram / YouTube / Facebook
    participant Service as ReelAccessibilityService
    participant Overlay as FloatingCounterService
    participant Room as Room AppDatabase
    participant Bridge as ScrollCounterModule
    participant UI as AnalyticsScreen (Zustand)
    participant Cloud as Spring Boot API

    User->>Instagram: Performs vertical swipe on Reel
    Instagram->>Service: onAccessibilityEvent(TYPE_VIEW_SCROLLED)
    Service->>Service: Check active window package & debounce (650ms)
    alt Valid Reel Swipe
        Service->>Room: dao.incrementReelCount(appKey, todayDate)
        Service->>Overlay: FloatingCounterService.updateCount(count)
        Overlay->>Overlay: Update text & Brain Health Avatar
        Service->>Bridge: notifyReelCountChanged(count, appKey)
        Bridge->>UI: updateLiveReelCount()
        UI->>UI: Re-render Chart & Progress Ring in real-time
    else Background or Feed Scroll
        Service->>Service: Suppress event (ignore)
    end

    opt Periodic or Manual Cloud Sync
        UI->>Bridge: getUnsyncedStats()
        Bridge->>Room: dao.getUnsyncedStats()
        Room-->>Bridge: List<DailyStatsEntity>
        Bridge->>Cloud: POST /api/stats/sync
        Cloud->>Cloud: Upsert daily_stats rows
        Cloud-->>Bridge: HTTP 200 OK
        Bridge->>Room: dao.markStatsSynced(dates)
    end
```

---

## 6. Core System Components

### Native Android Engine (Kotlin)

#### 1. `ReelAccessibilityService.kt`
- **Responsibility**: Detects scrolling gestures inside target applications (`com.instagram.android`, `com.google.android.youtube`, `com.facebook.katana`).
- **Active Window Inspection**: Checks `rootInActiveWindow?.packageName` to guarantee the user is genuinely inside a target app rather than receiving background notifications or sync events.
- **Debounce Mechanism**: Employs a `650ms` swipe debounce window to ensure one full swipe counts strictly as one reel.
- **Auto-Hide On Exit**: Dispatches an instant hide command (`200ms` debounce) to the floating overlay when the focused foreground application switches to a launcher, settings, or any non-target app.

#### 2. `FloatingCounterService.kt` & `FloatingCounterView.kt`
- **Responsibility**: Manages the system overlay window (`WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY`).
- **Dynamic Island Aesthetic**: Styled with a 24dp pill radius, subtle borders, and Mascot health indicator.
- **Tap-to-Expand Interaction**:
  - **Default View (Compact)**: Displays `[🧠] Reels: X`.
  - **Tapped View (Expanded)**: Expands to reveal divider and active session duration `[🧠] Reels: X | MM:SS`.
  - **Auto-Collapse**: Automatically collapses back to compact mode after 6 seconds of inactivity.
- **Theme Adaptation**: Dynamically switches background drawables and typography between Light Mode (warm white pill `#FFFFFF` with `#E8E5DF` border) and Dark Mode (deep obsidian pill `#140F1B` with `#362943` border).
- **Screen-Off Receiver**: Listens for `Intent.ACTION_SCREEN_OFF` to pause timers and remove overlay from the screen when the phone locks.

#### 3. `BrainuseWidgetProvider.kt`
- **Responsibility**: RemoteViews AppWidget for the Android Home Screen.
- **Layout (`widget_brainuse.xml`)**:
  - Warm peach card background (`#FBECE5`) with 24dp rounded corners.
  - Circular progress container displaying current reels count and goal (`of 100 reels today`).
  - Terracotta star sparkles (`✦`).
  - Real-time flame streak badge (`🔥 X days`).
  - Dynamic 6-level Brain Mascot avatar.
- **One-Tap Launch**: Clicking the widget opens `MainActivity` directly.

#### 4. `ScreenTimeTracker.kt`
- **Responsibility**: Queries Android `UsageStatsManager` to aggregate precise foreground session durations for Instagram, YouTube, and Facebook without maintaining a power-draining continuous background clock.

#### 5. `ScrollCounterModule.kt`
- **Responsibility**: React Native JNI Bridge exposing permission checkers, setting openers, Room DB queries, local streak calculators, and real-time event emitters to TypeScript.

---

### React Native Frontend (TypeScript)

#### 1. State Management (`Zustand`)
- `useStatsStore`: Manages `todayStats`, `rangeStats`, `streaks`, tracking state, and offline/online synchronizations.
- `useSettingsStore`: Manages user goals (`dailyLimitGoal`), theme preference (`'system' | 'light' | 'dark'`), and permission statuses.
- `useAuthStore`: Handles JWT tokens, user profile metadata, login, and registration.

#### 2. Reactive Theme Engine (`theme.ts`)
- **Light Theme**: Warm ivory background (`#FAF8F5`), solid white cards (`#FFFFFF`), terracotta primary brand accents (`#C0503B`), and crisp typography.
- **Dark Theme**: Deep velvet midnight obsidian gradient (`#1E0D22` → `#07030A`), dark glass cards (`rgba(28, 21, 38, 0.90)`), and amber/coral highlights.

#### 3. Screens:
- **`DashboardScreen`**: Floating animated brain mascot with tap physics, live animated counter, social app pills, and quick profile modal.
- **`AnalyticsScreen`**: Circular goal ring, per-app detailed breakdown cards (Instagram pink, YouTube red, Facebook blue), streak summary grid, bar and line charts, and performance insight bullets.
- **`WidgetPromptScreen`**: Interactive mockup of the home screen widget guiding users through the Android widget pin procedure.
- **`ShareScreen`**: Social graphic card generation using `react-native-view-shot` for sharing daily achievements.
- **`SettingsScreen`**: Granular tracking toggles, daily limit picker, theme switcher, permission checks, and account management.

---

### Spring Boot 3 REST Backend (Java 21)

- **Framework**: Spring Boot 3.2.5 on Java 21 LTS.
- **Security**: Spring Security 6 with stateless `JwtAuthFilter` and `BCryptPasswordEncoder`.
- **Data Access**: Spring Data JPA / Hibernate communicating with MySQL 8.
- **Migrations**: Automated Flyway schema migrations on startup.
- **Documentation**: SpringDoc OpenAPI / Swagger 3 UI at `/swagger-ui.html`.

---

## 7. API Specification & Endpoints

Base URL: `http://<host>:8080/api`

### 7.1 Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Response | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | None | `RegisterRequest` (name, email, password) | `AuthResponse` (token, refresh, user) | Register new user account |
| `POST` | `/api/auth/login` | None | `LoginRequest` (email, password) | `AuthResponse` (token, refresh, user) | Authenticate user and issue JWT |
| `POST` | `/api/auth/refresh` | None | `RefreshRequest` (refreshToken) | `AuthResponse` (new accessToken) | Refresh expired JWT access token |

---

### 7.2 Statistics Endpoints (`/api/stats`)

All stats endpoints require `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Query Params | Request Body | Response | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/stats/sync` | None | `SyncRequest` (`List<DailyStatDto>`) | `{"synced": <int>}` | Bulk upsert daily metrics (idempotent) |
| `GET` | `/api/stats/summary`| `range=day\|week\|month` | None | `SummaryResponse` | Total reels, seconds, per-app breakdown |
| `GET` | `/api/stats/breakdown`| `from=YYYY-MM-DD&to=YYYY-MM-DD` | None | `BreakdownResponse` | Day-by-day stats array |
| `GET` | `/api/stats/streaks`| None | None | `StreakResponse` | Current streak, longest streak, active days |

---

### 7.3 User Management (`/api/users`)

| Method | Endpoint | Auth | Response | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/users/me` | Bearer Token | `UserDto` | Get authenticated user profile |
| `DELETE` | `/api/users/me` | Bearer Token | HTTP 204 No Content | Delete user account and all data (GDPR) |

---

## 8. Security, Privacy & Android Permissions

BRAINUSE was constructed with a strict privacy-first foundation to comply with Google Play Developer Policies:

### 1. Android Accessibility Service (`ReelAccessibilityService`)
- **Strict Limitation**: Declared with `android:canRetrieveWindowContent="false"`.
- **No Text Reading**: The service **never** calls `getText()`, `getContentDescription()`, or reads keystrokes/passwords/DMs.
- **Event Filtering**: Only listens to `TYPE_VIEW_SCROLLED` and `TYPE_WINDOW_STATE_CHANGED` events emitted by the verified package identifiers of Instagram, YouTube, and Facebook.

### 2. Display Over Other Apps (`SYSTEM_ALERT_WINDOW`)
- Allows rendering the lightweight, non-focusable overlay pill above video playback views.
- Marked with `FLAG_NOT_FOCUSABLE` and `FLAG_LAYOUT_NO_LIMITS` so touches outside the pill pass directly through to the underlying video players.

### 3. Usage Stats Access (`PACKAGE_USAGE_STATS`)
- Used exclusively to query foreground timestamps from the system `UsageStatsManager` for Instagram, YouTube, and Facebook to compute screen time without running persistent background drains.

---

## 9. Deployment & Installation Guide

### Prerequisites
- **Node.js**: v18.0.0 or later
- **JDK**: Java Development Kit 21 LTS
- **Android SDK**: API Level 34 (compileSdk: 34, minSdk: 24)
- **Docker & Docker Compose** (for backend & MySQL)
- **Physical Android Device** with USB Debugging enabled

---

### Step 1: Boot Backend & MySQL (Docker)

```bash
cd scrollcount
docker-compose up --build -d
```
Verify the backend is live at `http://localhost:8080/swagger-ui.html`.

---

### Step 2: Configure Mobile Client

If running on a physical Android phone over USB:
```bash
# Reverse port 8080 so your phone can reach localhost:8080
adb reverse tcp:8080 tcp:8080
```

Verify `scrollcount/mobile/src/api/client.ts`:
```typescript
const BASE_URL = 'http://localhost:8080/api';
```

---

### Step 3: Install Dependencies & Run

```bash
# Install NPM dependencies
cd scrollcount/mobile
npm install

# Run TypeScript compiler check
npx tsc --noEmit

# Build and install Release APK on connected phone
cd android
./gradlew assembleRelease

# Push and install via ADB
adb push app/build/outputs/apk/release/app-release.apk /data/local/tmp/Brainuse.apk
adb shell pm install -r /data/local/tmp/Brainuse.apk
```

---

### Step 4: Troubleshooting Reel Detection Rules

When Instagram, YouTube, or Facebook push app updates that alter their layout structures:
1. Open the target app to a Reel or Short.
2. Dump the UI hierarchy:
   ```bash
   adb shell uiautomator dump /sdcard/ui_dump.xml
   adb pull /sdcard/ui_dump.xml .
   ```
3. Inspect `ui_dump.xml` for container class names or resource IDs.
4. Update **[`ReelDetectionRules.kt`](scrollcount/mobile/android/app/src/main/java/com/scrollcount/counter/ReelDetectionRules.kt)** accordingly.
5. Rebuild and re-install with `./gradlew assembleRelease`.

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
