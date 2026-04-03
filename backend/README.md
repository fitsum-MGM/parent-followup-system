<div align="center">

# 🏫 Tana Hayk Secondary School — Backend API

> **Est. 1965 • Bahir Dar, Ethiopia**
> *"Excellence in Education"*

A robust, enterprise-grade Django REST Framework backend powering the Tana Hayk School Management System. Features role-based access control, JWT authentication, and comprehensive modules for academics, library, and communication.

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-5.0%2B-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![DRF](https://img.shields.io/badge/DRF-3.14%2B-red?logo=django&logoColor=white)](https://www.django-rest-framework.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

<br />

## 🌟 Key Features

*   **🔐 7-Tier Role-Based Authentication**: Custom JWT authentication supporting Admin, Principal, Department Head, Teacher, Librarian, Parent, and Student roles limit data access precisely.
*   **📚 Academic Core**: Track student enrollment, daily homeroom attendance, subject-specific grades, disciplinary records, and behavior notes.
*   **📖 Library Module**: Full inventory management with checkout/return workflows and available copy tracking.
*   **💬 Communication Hub**: Internal direct messaging, school-wide announcements, notification feeds, and calendar events.
*   **⚡ Service-Layer Architecture**: Complex business logic decoupled from Django views into pure Python service functions, ensuring testability.

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client[Web / Mobile Clients] -->|JWT Auth via API| DRF(Django REST Framework)
    
    subgraph Django Backend
        DRF --> Views[API Views / ViewSets]
        Views --> Services[Service Layer: Business Logic]
        Services --> ORM[Django ORM]
    end
    
    subgraph Data Models
        ORM --> Users_App[Users API: Roles & Auth]
        ORM --> Academics_App[Academics API: Grades, Timetable]
        ORM --> Lib_App[Library API: Books, Loans]
        ORM --> Comm_App[Communication API: Messaging]
    end

    ORM --> DB[(PostgreSQL / SQLite)]
```

---

## 👥 Role Access Matrix

The system dynamically filters querysets based on the requesting user's role.

| Module | Admin | Principal | Dept. Head | Teacher | Librarian | Parent | Student |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Users** | Full | Read Only | - | - | - | - | - |
| **Grades** | Full | View All | Dept Only | Own Classes | - | Children Only | Self Only |
| **Attendance**| Full | View All | View All | Own Classes | - | Children Only | Self Only |
| **Timetable** | Full | View All | Dept Only | Own Classes | - | Children Only | Self Only |
| **Library** | Full | - | - | - | Full | Children Only | Self Only |
| **Sys Config**| Full | - | - | - | - | - | - |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
*   Python 3.10 or higher
*   Git

### 2. Local Setup
```bash
# Clone repository
git clone <repository_url>
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration
Create a `.env` file in the `backend/` root directory.
```env
# Core settings
SECRET_KEY=your-super-secret-django-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,*
DATABASE_URL=sqlite:///db.sqlite3

# Cross-Origin Resource Sharing (CORS) - Required for React and Expo
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:8081,http://127.0.0.1:5173
```

### 4. Database Setup & Seeding
```bash
# Apply schema changes
python manage.py makemigrations users students academics communication library
python manage.py migrate

# OPTIONAL: Seed the database with fake data (40+ users, 20+ students, grades, books)
python manage.py seed_data

# Create an admin user (if not using seed_data)
python manage.py createsuperuser
```

### 5. Run Server
```bash

python manage.py runserver

```
*API Base URL: `http://127.0.0.1:8000/api/`*

---

## 📡 API Reference Documentation

All protected endpoints require the HTTP Header: `Authorization: Bearer <your_jwt_access_token>`.

### 🔐 Authentication (`/api/users/`)
*   `POST /register/` - Register novel users
*   `POST /login/` - Obtain JWT access and refresh tokens
*   `POST /token/refresh/` - Request a new access token
*   `GET /profile/` - Fetch authenticated user details
*   `PATCH /profile/` - Update own user profile
*   `GET /list/` - Search users (Supports `?role=ADMIN` query filter)

### 🎓 Students (`/api/students/`)
*   `GET /` - List all students linking back to parent profiles
*   `POST /` - Register new students
*   `GET /{id}/` - Fetch detailed student record

### 📚 Academics (`/api/academics/`)
*   `GET/POST /attendance/` - Daily roll-call records
*   `GET/POST /grades/` - Student assignments and exam scores
*   `GET/POST /exams/` - Examination scheduling
*   `GET/POST /timetable/` - Master weekly class schedule
*   `GET/POST /subjects/` - School curriculum topics
*   `GET/POST /behavior/` - Informal teacher behavioral observations
*   `GET/POST /disciplinary/` - Formal disciplinary actions (suspensions, warnings)
*   `GET/POST /classrooms/` - Physical class configurations (e.g., 9A)
*   `GET/POST /academic-years/` - Calendar tracking

### 📖 Library (`/api/library/`)
*   `GET/POST /books/` - Master inventory with `available_copies`
*   `GET/POST /loans/` - Active and past borrowing records
*   `PATCH /loans/{id}/return/` - Mark loan as returned and increment book availability

### ✉️ Communication (`/api/communication/`)
*   `GET/POST /announcements/` - Broadcasts to the entire school
*   `GET/POST /events/` - Calendar event schedule
*   `GET/POST /messages/` - Private direct messaging system
*   `GET /notifications/` - Active alerts feed
*   `PATCH /notifications/{id}/read/` - Dismiss alert

---

## 🛠️ Technology Stack
*   **Framework**: [Django](https://www.djangoproject.com/)
*   **API Toolkit**: [Django REST Framework (DRF)](https://www.django-rest-framework.org/)
*   **Authentication**: [Simple JWT](https://django-rest-framework-simplejwt.readthedocs.io/en/latest/) 
*   **CORS**: [django-cors-headers](https://github.com/adamchainz/django-cors-headers)
*   **Static Assets**: [WhiteNoise](http://whitenoise.evans.io/en/stable/)
*   **Environment Config**: [python-dotenv](https://pypi.org/project/python-dotenv/), [dj-database-url](https://pypi.org/project/dj-database-url/)

---

## 📂 Project Tree

```text
backend/
├── server/             # Root Settings (WSGI, Base Config)
├── users/              # Auth Logic, Custom UserModel
├── students/           # Classrooms, Student Profiles
├── academics/          # Grading, Scheduling, Behavior
├── communication/      # DMs, Announcments, Notifications
├── library/            # Lending Lifecycle
├── api_serializers.py  # Flattened Central DRF Serializers
├── view_controllers.py # Central API Views/Router
├── services.py         # 🧠 Decoupled Business Logic
├── seed_data.py        # Mock Data Generator Script
├── requirements.txt    # Frozen Python Dependencies
└── manage.py           # CLI Tool
```
