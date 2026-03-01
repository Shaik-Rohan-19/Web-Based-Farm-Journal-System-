# 🌿 Smart Farm Journal

A full-stack web application for modern farmers to track crops, activities, finances, and generate insightful reports.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)

---

## ✨ Features

- **🔐 Authentication** — JWT-based register/login with bcrypt password hashing
- **🌾 Crop Management** — Full CRUD for crops with status tracking (Sown → Growing → Harvested)
- **📋 Activity Logging** — Track Sowing, Irrigation, Fertilizer, Harvest, Pesticide activities
- **💰 Finances** — Expense & income tracking with automatic profit calculation
- **📊 Reports** — Date-filtered summaries with bar charts and pie charts
- **📱 Responsive** — Mobile-first design with collapsible sidebar

---

## 🏗️ Project Structure

```
smart-farm-journal/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT protect middleware
│   ├── models/
│   │   ├── User.js             # User schema (bcrypt hashing)
│   │   ├── Crop.js             # Crop schema
│   │   ├── Activity.js         # Activity schema (typed)
│   │   └── Expense.js          # Expense/Income schema
│   ├── routes/
│   │   ├── auth.js             # POST /register, /login, GET /me
│   │   ├── crops.js            # CRUD /crops
│   │   ├── activities.js       # CRUD /activities + monthly stats
│   │   ├── expenses.js         # CRUD /expenses with profit totals
│   │   └── reports.js          # GET /reports/summary
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Layout.jsx      # Sidebar + responsive wrapper
    │   ├── context/
    │   │   └── AuthContext.jsx # React auth state + localStorage
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── CropsPage.jsx
    │   │   ├── ActivitiesPage.jsx
    │   │   ├── ExpensesPage.jsx
    │   │   └── ReportsPage.jsx
    │   ├── utils/
    │   │   └── api.js          # Axios instance with JWT interceptor
    │   ├── App.jsx             # Router with protected routes
    │   ├── index.css           # Tailwind + custom components
    │   └── main.jsx
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))
- npm or yarn

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/smart-farm-journal.git
cd smart-farm-journal
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-farm-journal
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
JWT_EXPIRE=30d
NODE_ENV=development
```

> 💡 **For MongoDB Atlas**, use your connection string:
> `MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/smart-farm-journal`

Start the backend:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will run on **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file (optional — vite proxy handles API calls in dev):

```env
VITE_API_URL=/api
```

Start the frontend:

```bash
npm run dev
```

The app will run on **http://localhost:5173**

---

### 4. Build for Production

```bash
# Frontend
cd frontend
npm run build
# Output: frontend/dist/

# Serve dist/ with your Node server or nginx
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (protected) |

### Crops

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/crops` | List all crops (filterable by status, search) |
| POST | `/api/crops` | Create a new crop |
| PUT | `/api/crops/:id` | Update crop |
| DELETE | `/api/crops/:id` | Delete crop |

### Activities

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/activities` | List activities (filter by cropId, type, date range) |
| POST | `/api/activities` | Log a new activity |
| PUT | `/api/activities/:id` | Update activity |
| DELETE | `/api/activities/:id` | Delete activity |
| GET | `/api/activities/stats/monthly` | Monthly activity counts for chart |

### Expenses/Income

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | List records + returns totals/profit |
| POST | `/api/expenses` | Add expense or income |
| PUT | `/api/expenses/:id` | Update record |
| DELETE | `/api/expenses/:id` | Delete record |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/summary` | Full farm summary (accepts startDate/endDate) |

All protected routes require: `Authorization: Bearer <token>`

---

## 🗄️ MongoDB Schemas

### User
```js
{ name, email, password (hashed), farmName, timestamps }
```

### Crop
```js
{ user, cropName, variety, fieldLocation, sowingDate, expectedHarvestDate,
  status: ['Sown','Growing','Harvested'], notes, timestamps }
```

### Activity
```js
{ user, cropId (ref: Crop), type: ['Sowing','Irrigation','Fertilizer','Harvest','Pesticide','Other'],
  date, quantity, quantityUnit, cost, notes, timestamps }
```

### Expense
```js
{ user, cropId (ref: Crop, optional), type: ['expense','income'],
  category, amount, date, description, timestamps }
```

---

## 🔒 Security

- Passwords are hashed with bcrypt (12 rounds)
- JWT tokens expire in 30 days (configurable)
- All data routes are user-scoped (users can only access their own data)
- Environment variables keep secrets out of the codebase

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Fonts | DM Sans, Playfair Display (Google Fonts) |

---

## 📋 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Secret key for JWT signing | — |
| `JWT_EXPIRE` | Token expiry duration | `30d` |
| `NODE_ENV` | Environment mode | `development` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

---

## 🌱 Getting Started Quickly

1. Register an account with your farm name
2. Add your first crop in **Crop Management**
3. Log activities as you tend to your crops
4. Track expenses and harvest income in **Finances**
5. View your farm performance in **Reports**

---

Made with 🌿 for farmers who care about their data.
