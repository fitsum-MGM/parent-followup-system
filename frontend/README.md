<div align="center">

# 🏫 Tana Hayk Secondary School — Web Frontend

> **Est. 1965 • Bahir Dar, Ethiopia**
> *"Excellence in Education"*

A modern, lightning-fast React frontend for the Tana Hayk School Management System. Built with Vite and React Query, offering role-based dashboards, a stunning dark/light theme, and seamless bilingual (Amharic & English) support.

[![React](https://img.shields.io/badge/React-18.0%2B-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0%2B-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4%2B-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Query](https://img.shields.io/badge/React_Query-5.0%2B-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query/latest)

</div>

<br />

## ✨ Key Features

*   **⚡ Blazing Fast**: Powered by Vite for instant HMR and optimized production builds.
*   **🌍 Bilingual Context (i18n)**: Instant switching between **Ahmaric (አማርኛ)** and English.
*   **🌗 Glassmorphism UI**: Beautiful, fully responsive design using Tailwind CSS with glassmorphic cards, dynamic gradient orbs, and native dark/light mode toggling.
*   **👥 Role-Specific Dashboards**: 7 distinct layouts automatically routed based on JWT claims (Admin, Principal, Dept Head, Teacher, Librarian, Parent, Student).
*   **🔄 Smart Caching**: Integrated `@tanstack/react-query` for automatic API refetching, background updates, and optimal loading states.

---

## 🏛️ Frontend Architecture

```mermaid
graph TD
    User(User Interaction) --> Router[React Router DOM]
    
    subgraph Core Providers
        Router --> Auth[AuthContext: JWT handling]
        Router --> Theme[ThemeContext: Dark/Light]
        Router --> Lang[LanguageContext: i18n]
    end

    subgraph Pages & Layout
        Auth --> Navbar[Role-Based Navbar]
        Auth --> Dash[7 Different Dashboards]
    end

    subgraph Data Layer
        Dash --> RQ[React Query: useQuery / useMutation]
        RQ --> Services[API Services Layer]
        Services --> Axios[Axios + JWT Interceptors]
    end

    Axios -->|HTTP Requests| Backend[(Django API)]
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
*   Node.js 18+
*   npm or yarn
*   Running Tana Hayk Django Backend

### 2. Local Setup
```bash
# Navigate to frontend directory
cd frontend

# Install all dependencies
npm install

# Build Tailwind CSS processing
npm install -D tailwindcss postcss autoprefixer
```

### 3. Environment Configuration
Create a `.env` file in the `frontend/` root:
```env
# Point to your local Django Backend URL
VITE_API_URL=http://localhost:8000/api
```

### 4. Run Development Server
```bash
npm run dev
```
*The app will be available at `http://localhost:5173/`*

### 5. Production Build
```bash
npm run build
npm run preview
```

---

## 📂 Project Structure

```text
frontend/
├── src/
│   ├── components/      # Reusable UI (Navbar, Cards, Modals)
│   ├── context/         # AuthProvider & ThemeProvider
│   ├── i18n/            # Amharic & English translations
│   ├── pages/           # 7 Dashboards + Login/Register
│   ├── services/        # Axios API clients
│   │   ├── api.js       # Base instance + JWT Interceptor
│   │   ├── userService.js
│   │   ├── academicsService.js
│   │   ├── communicationService.js
│   │   └── libraryService.js
│   ├── App.jsx          # Root Router Guard
│   ├── index.css        # Tailwind generic layers & CSS Variables
│   └── main.jsx         # QueryClientProvider & Root DOM
│
├── .env                 # API URL config
├── tailwind.config.js   # Custom colors & animations
├── vite.config.js       # Build tooling
└── package.json         # Node dependencies
```

---

## 🛡️ Authentication & Routing Flow

1.  **Public Routes**: `/login` and `/register`.
2.  **JWT Handling**: On login, `access_token` and `refresh_token` are stored in `localStorage`.
3.  **Axios Interceptor**: `api.js` automatically intercepts 401 Unauthorized errors and calls `/api/users/token/refresh/` to silent-refresh the session.
4.  **Protected Routes**: `<ProtectedRoute />` wraps dashboards. If a user logs in but tries to navigate to a dashboard they don't have privileges for (e.g., a Student accessing `/admin`), they are forcibly redirected back to their assigned base route.

---

## 🎨 Theming & Styling Strategy

The frontend strictly uses **Tailwind CSS**, but enhances it with CSS Custom Properties to allow instant theme swapping:
- `bg-slate-900` paired with `backdrop-blur-xl` for modern glass aesthetics.
- Background radial gradients (`FloatingControls`) give the interface a fluid, premium feel.

---

## 📦 Core Dependencies
*   `react-router-dom`: SPA Routing
*   `@tanstack/react-query`: Data fetching & Cache invalidation
*   `axios`: HTTP Interceptors
*   `lucide-react`: SVG Icons
