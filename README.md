# Project Overview

This project is a production-oriented internship assessment monorepo with a Django REST Framework backend, PostgreSQL database, React frontend, JWT authentication, and Docker-based deployment.

# Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Django 5, Django REST Framework |
| Auth | JWT via djangorestframework-simplejwt |
| Database | PostgreSQL 16 |
| Frontend | React + Vite |
| API Docs | drf-spectacular Swagger / ReDoc |
| Deployment | Docker, Gunicorn, Nginx, WhiteNoise |

# Prerequisites

- Python 3.12+
- PostgreSQL 16+
- Node.js 20+

# Local Setup

## 1. Clone repo

```bash
git clone https://github.com/Coder-badsara/taskmanager.git
cd Primetrade.ai
```

## 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # fill in values
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

## 3. Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

# Docker Setup

```bash
docker compose up --build
```

# API Endpoints

| Method | Endpoint | Auth Required | Role | Description |
| --- | --- | --- | --- | --- |
| POST | /api/v1/auth/register/ | No | Any | Register a new user |
| POST | /api/v1/auth/login/ | No | Any | Login and return JWT tokens |
| POST | /api/v1/auth/logout/ | Yes | Any | Blacklist refresh token |
| GET | /api/v1/auth/me/ | Yes | Any | Get current user profile |
| PATCH | /api/v1/auth/me/ | Yes | Any | Update current user name |
| POST | /api/v1/auth/token/refresh/ | No | Any | Refresh access token |
| GET | /api/v1/tasks/ | Yes | Any | List tasks |
| POST | /api/v1/tasks/ | Yes | Any | Create task |
| GET | /api/v1/tasks/{id}/ | Yes | Owner/Admin | Retrieve task |
| PATCH | /api/v1/tasks/{id}/ | Yes | Owner/Admin | Update task |
| DELETE | /api/v1/tasks/{id}/ | Yes | Owner/Admin | Delete task |
| GET | /api/v1/admin/users/ | Yes | Admin | List all users with task counts |
| GET | /api/v1/health/ | No | Any | Health check |
| GET | /api/schema/ | No | Any | OpenAPI schema |
| GET | /api/docs/ | No | Any | Swagger UI |
| GET | /api/redoc/ | No | Any | ReDoc |

# Test Credentials

- User: test@user.com / Test@1234
- Admin: test@admin.com / Test@1234

# API Documentation

Swagger UI: http://localhost:8000/api/docs/

# Environment Variables

| Variable | Description |
| --- | --- |
| SECRET_KEY | Django secret key |
| DEBUG | Debug mode |
| ALLOWED_HOSTS | Allowed host list |
| DB_NAME | Database name |
| DB_USER | Database user |
| DB_PASSWORD | Database password |
| DB_HOST | Database host |
| DB_PORT | Database port |
| CORS_ALLOWED_ORIGINS | Allowed frontend origins |
| ACCESS_TOKEN_LIFETIME_MINUTES | JWT access token lifetime |
| REFRESH_TOKEN_LIFETIME_DAYS | JWT refresh token lifetime |
| VITE_API_BASE_URL | Frontend API base URL |

# Project Structure

```text
/
├── backend/
│   ├── core/
│   │   ├── __init__.py
│   │   ├── settings/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── apps/
│   │   ├── accounts/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── permissions.py
│   │   │   ├── admin.py
│   │   │   └── tests.py
│   │   └── tasks/
│   │       ├── __init__.py
│   │       ├── models.py
│   │       ├── serializers.py
│   │       ├── views.py
│   │       ├── urls.py
│   │       ├── filters.py
│   │       ├── admin.py
│   │       └── tests.py
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── responses.py
│   │   └── exceptions.py
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosClient.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   └── TaskCard.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AdminPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useTasks.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── SCALABILITY.md
```
