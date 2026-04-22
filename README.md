# Task Manager — Scalable REST API with Authentication

A full-stack Task Management application built with **Node.js/Express** (backend) and **React/Vite** (frontend), featuring JWT authentication, role-based access control, and full CRUD operations.

---

## 🚀 Features

### Backend
- ✅ **User Registration & Login** with bcrypt password hashing
- ✅ **JWT Authentication** with Bearer token
- ✅ **Role-Based Access Control** (USER / ADMIN)
- ✅ **Task CRUD API** with filtering, pagination, and search
- ✅ **API Versioning** (`/api/v1/...`)
- ✅ **Input Validation** with express-validator
- ✅ **Rate Limiting** (100 req/15min per IP)
- ✅ **Security** — Helmet, CORS, request size limits
- ✅ **Swagger API Documentation** at `/api-docs`
- ✅ **Global Error Handling** with structured JSON responses

### Frontend
- ✅ **Modern React** with Vite
- ✅ **Login & Registration** pages with form validation
- ✅ **Protected Dashboard** (JWT required)
- ✅ **Task CRUD** — Create, Edit, Delete tasks with modals
- ✅ **Quick Status Toggle** — Move tasks through workflow
- ✅ **Filter by Status & Priority**
- ✅ **Dashboard Stats** — Task count summaries
- ✅ **Role-aware UI** — Admins see all tasks
- ✅ **Dark Theme** with glassmorphism and micro-animations

---

## 📁 Project Structure

```
task-manager-app/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Seed data
│   ├── src/
│   │   ├── config/             # App config, DB, Swagger
│   │   ├── controllers/        # Route handlers
│   │   ├── middlewares/         # Auth, error handling
│   │   ├── routes/             # API route definitions
│   │   ├── services/           # Business logic
│   │   ├── validators/         # Input validation
│   │   └── server.js           # Express app entry point
│   ├── .env                    # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── pages/              # Page components
│   │   ├── api.js              # Axios API client
│   │   ├── AuthContext.jsx     # Auth state management
│   │   ├── App.jsx             # Router & app shell
│   │   └── index.css           # Design system
│   └── package.json
├── README.md
└── SCALABILITY.md
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+ and npm

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

The API will start at **http://localhost:5000**.  
Swagger docs at **http://localhost:5000/api-docs**.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend will start at **http://localhost:5173**.

### Demo Credentials
| Role  | Email                    | Password  |
|-------|--------------------------|-----------|
| Admin | admin@taskmanager.com    | admin123  |
| User  | user@taskmanager.com     | user123   |

---

## 📚 API Endpoints

### Authentication
| Method | Endpoint                | Auth | Description          |
|--------|-------------------------|------|----------------------|
| POST   | `/api/v1/auth/register` | ❌   | Register a new user  |
| POST   | `/api/v1/auth/login`    | ❌   | Login & get JWT      |
| GET    | `/api/v1/auth/me`       | ✅   | Get current user     |
| GET    | `/api/v1/auth/users`    | 🔒   | List users (Admin)   |

### Tasks
| Method | Endpoint               | Auth | Description                    |
|--------|------------------------|------|--------------------------------|
| GET    | `/api/v1/tasks`        | ✅   | List tasks (filtered by role)  |
| GET    | `/api/v1/tasks/stats`  | ✅   | Get task statistics            |
| GET    | `/api/v1/tasks/:id`    | ✅   | Get single task                |
| POST   | `/api/v1/tasks`        | ✅   | Create task                    |
| PUT    | `/api/v1/tasks/:id`    | ✅   | Update task                    |
| DELETE | `/api/v1/tasks/:id`    | ✅   | Delete task                    |

> ✅ = Requires JWT | 🔒 = Admin only

---

## 🗄️ Database Schema

### User
| Field     | Type     | Notes                    |
|-----------|----------|--------------------------|
| id        | Integer  | Auto-increment PK        |
| email     | String   | Unique                   |
| password  | String   | bcrypt hashed            |
| name      | String   |                          |
| role      | String   | USER (default) or ADMIN  |
| createdAt | DateTime | Auto                     |
| updatedAt | DateTime | Auto                     |

### Task
| Field       | Type     | Notes                         |
|-------------|----------|-------------------------------|
| id          | Integer  | Auto-increment PK             |
| title       | String   | Required                      |
| description | String?  | Optional                      |
| status      | String   | PENDING / IN_PROGRESS / COMPLETED |
| priority    | String   | LOW / MEDIUM / HIGH           |
| userId      | Integer  | FK → User (cascade delete)    |
| createdAt   | DateTime | Auto                          |
| updatedAt   | DateTime | Auto                          |

---

## 🔐 Security Features

- **Password Hashing:** bcrypt with 12 salt rounds
- **JWT Tokens:** Signed with secret, configurable expiry
- **Rate Limiting:** 100 requests per 15-minute window
- **Input Validation:** express-validator on all endpoints
- **Helmet:** Secure HTTP headers
- **CORS:** Restricted to frontend origin
- **Request Size Limit:** 10KB body limit

---

## 📄 License

MIT
