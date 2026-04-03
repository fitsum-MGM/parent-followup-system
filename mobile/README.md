<div align="center">

# 🏫 Tana Hayk Secondary School — Mobile App

> **Est. 1965 • Bahir Dar, Ethiopia**
> *"Excellence in Education in your Pocket"*

A premium, cross-platform React Native mobile application for the Tana Hayk School Management System. Built with Expo, delivering role-specific navigation, offline-friendly data caching, and native-feeling glass UIs for iOS and Android.

[![Expo](https://img.shields.io/badge/Expo-51.0%2B-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.74%2B-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![React Query](https://img.shields.io/badge/React_Query-5.0%2B-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query/latest)
[![Navigation](https://img.shields.io/badge/React_Navigation-6.0%2B-8B5CF6?logo=react&logoColor=white)](https://reactnavigation.org/)

</div>

<br />

## ✨ Mobile-First Features

*   **📱 Native & Fluid**: Leverages React Navigation for smooth, gesture-driven stack transitions.
*   **🔐 Secure Vault**: Uses `expo-secure-store` for encrypted JWT storage (unlike generic AsyncStorage).
*   **🌗 Adaptive Themes**: Uses a global `ThemeContext` tracking system preferences or manual overwrites (Dark/Light).
*   **🌍 i18n Built-In**: Real-time language toggling (Amharic & English) without app restarts.
*   **🧩 31+ Granular Screens**: Every feature (Grades, Timetable, Behavior, Library) is strictly broken down into highly focused, single-purpose screens instead of monolithic dashboards.

---

## 🏛️ Mobile Architecture

```mermaid
graph TD
    App(Expo App Entry) --> Providers[Theme + i18n + Auth Providers]
    
    subgraph Navigation Stack
        Providers --> Router[React Navigation Container]
        Router --> Public[Auth: Login / Register]
        Router --> Protected[7 Role-Based Dashboards]
    end

    subgraph Modular Screens
        Protected --> Sub[Role Subdirectories: /admin, /parent, etc.]
        Sub --> UI[Typed Card Renderers: Avatar, GradeBox, EventList]
    end

    subgraph Data Sync
        UI --> RQ[useQuery / useMutation Hooks]
        RQ --> Axios[Axios Interceptors]
        Axios --> Secure[Expo Secure Store: Tokens]
    end

    Axios -->|Wireless HTTP| Server[(LAN Django Backend)]
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
*   Node.js 18+
*   [Expo CLI](https://docs.expo.dev/get-started/installation/)
*   Expo Go App installed on your physical iOS/Android device (or Android Studio Emulator)
*   **Crucial:** Running Django Backend on your local network.

### 2. Local Setup
```bash
# Navigate to mobile directory
cd mobile

# Install dependencies
npm install
```

### 3. Network Configuration
Mobile devices cannot access `localhost`. You must point the app to your computer's local local IP address. 

Create a `.env` file in the `mobile/` root:
```env
# Replace 192.168.x.x with your PC's actual IPv4 address
EXPO_PUBLIC_API_URL=http://192.168.1.100:8000/api
```
*(Tip: On Windows, use `ipconfig` to find your IPv4 Address. Ensure your firewall allows port 8000).*

### 4. Run Development Server
```bash
npx expo start -c
```
1. Scan the QR code generated in the terminal using your phone's camera (iOS) or the Expo Go app (Android).
2. The app will bundle and stream directly to your device.

---

## 📂 Project Structure

```text
mobile/
├── /assets/             # Splash screens & icons
├── /hooks/              # Custom Hooks 
│   ├── useApi.jsx       # Generic data fetchers & mutators
│   └── useTheme.jsx     # Stylesheet generators
├── /screens/            # View Templates
│   ├── /admin/          # 8 Admin-only functional screens
│   ├── /teacher/        # 4 Teacher-only functional screens
│   ├── /student/        # Student portal screens
│   ├── /parent/         # Parent tracking screens
│   ├── /principal/      # Executive summary screens
│   ├── /depthead/       # Dept tracking screens
│   ├── /librarian/      # Book/Loan flow screens
│   ├── AdminDashboard.jsx  # Main entry point (and 6 others)
│   ├── LoginScreen.jsx     # Auth Flow
│   ├── RegisterScreen.jsx  # New user creation
│   └── ProfileScreen.jsx   # Profile editing & Logout
├── ThemeContext.jsx     # Dark/Light/Glass logic
├── i18n.jsx             # Translators
├── api.jsx              # Axios + SecureStore Interceptors
└── App.jsx              # Navigation Router
```

---

## 🖥️ Screen Ecosystem & Flow

Instead of massive scrolling dashboards, the app uses a **Hub-and-Spoke** model.

1.  **The Hub**: The user logs in and lands on their respective `[Role]Dashboard.jsx`. 
2.  **The Spokes**: The dashboard features a clean grid of "Quick Action" buttons. Selecting an action pushes a new screen onto the stack (e.g., `AdminGradesScreen`).
3.  **UI Consistency**: All fetched items are drawn using specific Card components mapped to their data type:
    *   *Users* → Avatar Initials + Name + Banner
    *   *Grades* → High-contrast Score Boxes mapped to subjects
    *   *Attendance* → Visual status dots (🟢 Present, 🔴 Absent, 🟡 Late)
    *   *Timetable* → Chronological Day/Time blocks

---

## 🔧 Deep Links & Security
- **Auth Guarding**: On app boot, `SecureStore` is checked for an `access_token`. If invalid or expired, the user is forced back to `LoginScreen`.
- **Registration**: Includes a polished 2-step process (Role Selection Grid → Profile Information Form) mirroring the web interface.
- **Log Out**: Deep-cleans `SecureStore` of tokens and profile info before resetting the navigation stack to prevent back-button spoofing.

## 📦 Core Dependencies
*   `expo`: SDK Framework
*   `react-native`: UI Primitives
*   `@react-navigation/native-stack`: Stack routing
*   `expo-secure-store`: Keychain token storage
*   `expo-linear-gradient` & `expo-blur`: Glassmorphism visuals
*   `@tanstack/react-query`: API state management
