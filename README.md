<div align="center">
  <div style="background-color: white; padding: 10px; border-radius: 12px; display: inline-block; margin-bottom: 20px;">
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
    </svg>
  </div>
  
  <h1 align="center">Tana Hayk School Management System</h1>
  <p align="center"><strong>The Operating System for Educational Excellence</strong></p>

  <p align="center">
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#deployment">Deployment</a>
  </p>
</div>

---

## 🌟 Overview

Tana Hayk is a comprehensive, multi-tenant digital ecosystem engineered to manage every aspect of a modern educational institution. Built with absolute precision using **Django REST Framework** and **React (+ Vite)**, the platform handles complex roles, asynchronous scheduling, real-time communications, and academic record-keeping with exceptional performance.

## ✨ Core Capabilities

### 🛡️ 8-Tier Role-Based Architecture

Dedicated, high-security dashboard experiences tailored specifically to individual workflows:

- **Admin**: System configuration and global oversight.
- **Principal**: Academic oversight, analytics, and staff management.
- **Registrar**: Student enrollment, classroom assignments, and academic year planning.
- **Teacher**: Grading, attendance tracking, and specialized subject management.
- **Student**: Grade viewing, timetable tracking, and library access.
- **Parent**: Direct insight into their child’s attendance, behavior, and academic performance.
- **Librarian**: Complete book catalog management and loan tracking.
- **Department Head**: Teacher assignments and department-specific planning.

### 📚 Academic Engine

- **Grading & Exams**: Robust grade entry, exam scheduling, and transcript generation.
- **Attendance**: Daily tracking with historical pattern analysis for principals and parents.
- **Behavioral Tracking**: Immutable disciplinary records tightly integrated with parent notifications.

### 🏫 Operational Tools

- **Library Management**: Full CRUD on book inventory, digital loan issuance, and return deadline tracking.
- **Communications**: Instant school-wide announcements, event scheduling, and direct messaging framework.
- **Timetables**: Intelligent schedule rendering per classroom, teacher, and student.

---

## 🏗️ Technical Architecture

### **Backend (Django / DRF)**

- **Framework**: Django 6.0.2 + Django REST Framework
- **Database**: PostgreSQL / SQLite (Development)
- **Authentication**: JWT (JSON Web Tokens) via `djangorestframework-simplejwt`
- **Serving**: Gunicorn + WhiteNoise (for static assets)
- **Environment**: Python 3.10+, `python-dotenv`

### **Frontend (Vite / React)**

- **Framework**: React 19 + Vite
- **Styling**: TailwindCSS v4 with Advanced Glassmorphism & custom utility classes
- **Routing**: React Router DOM v7
- **Data Fetching**: Axios + TanStack React Query v5
- **Icons**: Lucide React

---

## 🚀 Quick Start (Local Development)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # (Unix/Mac: source venv/Scripts/activate)
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The platform is now running locally. Frontend: `http://localhost:5173` | Backend API: `http://localhost:8000`

---

## 🌍 100% Ready for Deployment

This repository is pre-configured for instant zero-configuration deployment via **Render**.

### Deployment Checklist (Completed ✅)

- [x] `render.yaml` Blueprint configured for Web Service + Managed PostgreSQL.
- [x] `build.sh` script handles `pip install`, `collectstatic`, and database `migrations`.
- [x] Production web server (`gunicorn`) ready.
- [x] `whitenoise` middleware configured for highly-efficient static file routing.
- [x] Universal CORS settings bound to environment variables.
- [x] Python `.gitignore` properly excluding runtime artifacts.

### How to Deploy

1. Push this code to GitHub.
2. Sign in to **[Render](https://render.com)**.
3. Click **New +** -> **Blueprint**.
4. Select your repository and apply.
5. Render will automatically provision the database and launch the Django API.

_See [`deployment_guide.md`](deployment_guide.md) in the docs array for granular cloud-setup details._

---

<div align="center">
  <p>Engineered by <strong>our team</strong></p>
  <p>Version 1.0.0-stable</p>
</div>
