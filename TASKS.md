# Tasks

## TASK-001 · Android App (Capacitor + Android Studio)

**Goal:** Wrap the existing React/Vite web app as a native Android APK using Capacitor.

### Steps

#### 1. Install Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
```

#### 2. Initialize Capacitor
```bash
npx cap init "Cigarette Tracker" "com.motis88.cigarettetracker" --web-dir dist
```

#### 3. Build the web app
```bash
npm run build
```

#### 4. Add Android platform
```bash
npx cap add android
```

#### 5. Sync assets into Android project
```bash
npx cap sync android
```

#### 6. Open in Android Studio
```bash
npx cap open android
```

#### 7. In Android Studio
- Wait for Gradle sync to complete
- Connect a device or start an emulator
- Click **Run ▶** to build and install the APK

---

### Notes
- Requires **Android Studio** installed and `ANDROID_HOME` / `JAVA_HOME` env vars set
- Min SDK: 22, Target SDK: 34 (Capacitor defaults)
- App data continues to use `localStorage` (persisted inside the WebView)
- To generate a signed release APK: **Build → Generate Signed Bundle / APK** in Android Studio

### Fix needed before building
- Remove empty ruleset `.dashboard {}` from [src/App.css](src/App.css#L61)
