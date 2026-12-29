# Mini CRM – MERN Stack Application

A full-stack Mini CRM web application built with **MongoDB, Express.js, React, and Node.js**, featuring JWT Access & Refresh Token authentication, MongoDB Aggregation Dashboard, Leads management with pagination, Companies with associated leads, and Task tracking with assigned-user authorization.

---

## Tech Stack

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JSON Web Tokens (`jsonwebtoken`)** (Access + Refresh Tokens)
- **bcryptjs** (Password hashing)
- **CORS** & **dotenv**

### Frontend
- **React** (Vite)
- **React Router**
- **TanStack Query (`@tanstack/react-query`)**
- **Axios** (with request/response interceptors)
- **Material UI (MUI)**
- **Formik & Yup** (Form handling & validation)
- **React Toastify**

---

## Features & Modules

1. **Authentication & Users**
   - Email & Password login with validation and API error alerts/toasts.
   - Auto-seeded default login account on server startup (`iaaxin@gmail.com` / `iaaxin`).
   - JWT Access Token (`15m`) + DB-stored Refresh Token (`7d`) with automatic token refresh and logout revocation.
   - User management (Create, Edit, Active/Inactive toggle, Change Password, Soft Delete).

2. **Main Layout**
   - Persistent responsive Sidebar (`Dashboard`, `Leads`, `Companies`, `Tasks`, `User`).
   - Top bar displaying logged-in user name and Logout button.

3. **Dashboard (MongoDB Aggregation)**
   - Powered by `Model.aggregate()` (`$match`, `$facet`, `$count`).
   - Displays **Total Leads**, **Qualified Leads**, **Tasks Due Today**, and **Completed Tasks**.

4. **Leads**
   - Server-side **Pagination (`< 1 2 3 >`)**, **Search**, and **Status Filter** (`New`, `Contacted`, `Qualified`, `Lost`).
   - Add / Edit Lead modal with Searchable `Assigned To` (Users) and `Company` (Companies) dropdowns.
   - Soft delete (`isdelete: true`) — soft-deleted leads never appear in lists or counts.

5. **Companies**
   - List Companies (`Company Name`, `Industry`, `Location`) with Search and Industry/Location filters.
   - Add / Edit / Soft-delete Company.
   - View Company Details modal displaying company info and **Associated Leads**.

6. **Tasks**
   - Create, Edit, Filter, Search, and Soft-delete tasks linked to Leads and Users.
   - **Authorization Rule:** Only the user assigned to a task can update its status (`Pending` / `Done`), enforced on both frontend and backend (`403 Forbidden`).

---

## Authorization Logic

- **Protected Routes:** All CRM APIs require `Authorization: Bearer <accessToken>` verified by `authMiddleware`, which attaches `req.userId`.
- **Refresh Flow:** Refresh tokens are persisted in MongoDB (`User.refreshToken`). On `401`, Axios automatically calls `/api/users/refresh-token`, validates the DB token, rotates tokens, and retries the request. Logout clears `refreshToken` in DB.
- **Task Status Rule:** `PUT /api/tasks/:id` compares `existingTask.assignedTo` against `req.userId` before permitting a status change, returning `403 Forbidden` for any other user.

---

## Project Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Iaaxin_mini_crn
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
```

Create `server/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd ../client
npm install
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend app:
```bash
npm run dev
```

---

## Default Login Credentials
When the backend connects to MongoDB, it automatically creates a default user if not already in the database:
- **Email:** `iaaxin@gmail.com`
- **Password:** `iaaxin`
