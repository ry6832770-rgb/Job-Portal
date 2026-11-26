# CareerBridge – Full-Stack MERN Job Portal 🚀

A production-grade Job Portal web application built with the **MERN Stack** (MongoDB, Express, React, Node.js). Features role-based access control for three user types (Admin, Recruiter, Job Seeker), JWT authentication, PDF resume uploads, job search/filter, and a responsive modern UI built with Tailwind CSS.

---

## 📋 Table of Contents
1. [Technology Stack](#technology-stack)
2. [Features Overview](#features-overview)
3. [Project Folder Structure](#project-folder-structure)
4. [Prerequisites](#prerequisites)
5. [Installation & Local Setup](#installation--local-setup)
6. [Environment Variables](#environment-variables)
7. [Database Seed Data](#database-seed-data)
8. [REST API Reference](#rest-api-reference)
9. [Postman Testing Guide](#postman-testing-guide)
10. [Deployment Guide](#deployment-guide)
11. [Demo Credentials (After Seed)](#demo-credentials-after-seed)

---

## 🛠 Technology Stack

| Layer        | Technology                           |
|--------------|--------------------------------------|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6 |
| **Backend**  | Node.js, Express.js                  |
| **Database** | MongoDB (Atlas), Mongoose ODM        |
| **Auth**     | JWT (jsonwebtoken), bcryptjs         |
| **Uploads**  | Multer (PDF resumes, images)         |
| **Security** | Helmet, express-rate-limit, CORS     |
| **HTTP Client** | Axios                             |
| **Icons**    | Lucide React                         |
| **Notifications** | react-hot-toast                 |

---

## ✨ Features Overview

### For Job Seekers
- Register/Login with secure JWT
- Build a rich profile (bio, skills, experience, location)
- Upload a default PDF resume (auto-attached to future applications)
- Search & filter jobs (title, location, salary range, category, experience, employment type)
- Apply to jobs with optional cover letter + PDF resume upload
- Track application status in real time (Pending → Reviewed → Shortlisted → Accepted/Rejected)
- Save/bookmark favorite jobs for later
- Responsive mobile-friendly dashboard

### For Recruiters
- Create a full company profile (name, logo, industry, description, website)
- Post, edit, and delete job vacancies
- View all applicants for each job
- Download applicant PDF resumes securely
- Update application statuses (shortlist, accept, reject)
- Manage multiple job postings from a single dashboard

### For Admins
- View platform-wide statistics (users, jobs, applications, companies)
- Approve or reject job postings before they go live
- Mark jobs as "Featured" to highlight them on the homepage
- Suspend or delete any user (with cascade deletion of related data)
- Monitor all applications across the platform
- Full CRUD over all users and jobs

---

## 📁 Project Folder Structure

```
job-portal/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/
│   │   ├── adminController.js      # Admin stats, job moderation, user management
│   │   ├── applicationController.js # Apply, view, update status, download resume
│   │   ├── authController.js       # Register, login, getMe
│   │   ├── companyController.js    # Create, view, update company profiles
│   │   ├── contactController.js    # Contact form submission
│   │   ├── jobController.js        # CRUD jobs, search, filter, pagination
│   │   ├── savedJobController.js   # Save/unsave/list saved jobs
│   │   └── userController.js       # Profile view/update, all users (admin)
│   ├── middleware/
│   │   ├── authMiddleware.js       # protect, optionalAuth, authorize
│   │   ├── errorMiddleware.js      # 404 & global error handler
│   │   ├── uploadMiddleware.js     # Multer config (PDF + images)
│   │   └── validateMiddleware.js  # express-validator wrapper
│   ├── models/
│   │   ├── Application.js          # Application schema
│   │   ├── Company.js              # Company schema
│   │   ├── Job.js                  # Job schema (text index for search)
│   │   ├── SavedJob.js             # Saved jobs schema
│   │   └── User.js                 # User schema (bcrypt pre-save hook)
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── savedJobRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/
│   │   ├── images/                 # Uploaded profile photos & logos
│   │   └── resumes/                # Uploaded PDF resumes
│   ├── utils/
│   │   ├── generateToken.js        # JWT token generator
│   │   └── seed.js                 # Database seeder (3 companies, 12 jobs)
│   ├── .env                        # Local environment variables (not committed)
│   ├── .env.example                # Template for environment variables
│   ├── package.json
│   ├── render.yaml                 # Render deployment config
│   └── server.js                   # Express app entrypoint
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── JobCard.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Auth state, login/register/logout
│   │   ├── hooks/
│   │   │   ├── useDebounce.js
│   │   │   └── usePagination.js
│   │   ├── layouts/
│   │   │   ├── DashboardLayout.jsx # Sidebar layout for protected pages
│   │   │   └── MainLayout.jsx      # Public page layout (Navbar + Footer)
│   │   ├── pages/
│   │   │   ├── AboutPage.jsx
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── ContactPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── JobDetailsPage.jsx
│   │   │   ├── JobsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyApplicationsPage.jsx
│   │   │   ├── PostJobPage.jsx     # Create / Edit job
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RecruiterDashboardPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── SavedJobsPage.jsx
│   │   │   └── SeekerDashboardPage.jsx
│   │   ├── services/               # Axios API service modules
│   │   │   ├── adminService.js
│   │   │   ├── api.js              # Axios instance with JWT interceptor
│   │   │   ├── applicationService.js
│   │   │   ├── authService.js
│   │   │   ├── companyService.js
│   │   │   ├── jobService.js
│   │   │   ├── savedJobService.js
│   │   │   └── userService.js
│   │   ├── utils/
│   │   │   └── formatters.js       # Salary, date, status badge helpers
│   │   ├── App.jsx                 # Route definitions
│   │   ├── index.css               # Tailwind base + custom component classes
│   │   └── main.jsx
│   ├── .env                        # Local env (VITE_API_URL, VITE_ASSET_URL)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json                 # Vercel SPA rewrite config
│   └── vite.config.js              # Vite + API proxy for local dev
│
├── .gitignore
└── README.md
```

---

## ✅ Prerequisites

Before running this project, ensure you have installed:

| Tool | Version | Download |
|------|---------|----------|
| **Node.js** | 18+ LTS | https://nodejs.org |
| **npm** | 9+ | Included with Node.js |
| **Git** | Any | https://git-scm.com |

You also need a free **MongoDB Atlas** account for the cloud database:
👉 https://www.mongodb.com/atlas/database

---

## ⚡ Installation & Local Setup

### Step 1 – Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/job-portal.git
cd job-portal
```

### Step 2 – Setup Backend

```bash
cd backend
npm install
```

Create your `.env` file (copy from the template):

```bash
# On Windows:
copy .env.example .env

# On macOS/Linux:
cp .env.example .env
```

Open `backend/.env` and fill in your values (see [Environment Variables](#environment-variables) section below).

### Step 3 – Setup Frontend

```bash
cd ../frontend
npm install
```

Create your frontend `.env` file:

```bash
# On Windows:
copy .env.example .env

# On macOS/Linux:
cp .env.example .env
```

The default `frontend/.env` values work for local development (the Vite proxy handles API calls).

### Step 4 – Seed the Database (Optional but Recommended)

From the `backend/` folder:

```bash
npm run seed
```

This creates:
- 3 recruiter accounts with company profiles (TechPulse, CloudScale, FinBridge)
- 12 job postings (10 approved, 2 pending)
- 2 job seeker accounts with sample applications
- 1 admin account

### Step 5 – Start the Application

**Terminal 1 – Backend:**

```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 – Frontend:**

```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for JWT signing (min 32 chars) | `your_very_long_random_secret` |
| `JWT_EXPIRE` | Token expiry | `7d` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

**Getting your MongoDB Atlas MONGO_URI:**
1. Sign in at https://cloud.mongodb.com
2. Create a Free Tier (M0) cluster
3. Under **Database Access**, create a user with password
4. Under **Network Access**, allow `0.0.0.0/0` (all IPs)
5. Click **Connect → Connect your application → Copy connection string**
6. Replace `<username>` and `<password>` with your actual values

### Frontend (`frontend/.env`)

| Variable | Description | Local Value |
|----------|-------------|-------------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_ASSET_URL` | Backend asset base URL | `http://localhost:5000` |

**For production deployment**, change these to your Render backend URL:
```env
VITE_API_URL=https://your-app.onrender.com/api
VITE_ASSET_URL=https://your-app.onrender.com
```

---

## 🌱 Database Seed Data

After running `npm run seed` in the `backend/` folder:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@jobportal.com | Admin@123 |
| **Recruiter** | sarah@techpulse.io | Recruiter@123 |
| **Recruiter** | david@cloudscale.dev | Recruiter@123 |
| **Recruiter** | priya@finbridge.com | Recruiter@123 |
| **Job Seeker** | alex@example.com | Seeker@123 |
| **Job Seeker** | maya@example.com | Seeker@123 |

---

## 📡 REST API Reference

### Base URL
- **Local:** `http://localhost:5000/api`
- **Production:** `https://your-app.onrender.com/api`

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register (jobseeker or recruiter) |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/me` | Private | Get current authenticated user |

### Jobs

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/jobs` | Public | List approved jobs (search, filter, paginate) |
| GET | `/jobs/categories` | Public | Job category counts |
| GET | `/jobs/:id` | Public | Get single job details + related jobs |
| POST | `/jobs` | Recruiter, Admin | Create a new job posting |
| PUT | `/jobs/:id` | Recruiter (owner), Admin | Update a job posting |
| DELETE | `/jobs/:id` | Recruiter (owner), Admin | Delete a job and its applications |

**Job query parameters:**
- `search` – keyword search (title, company, description, skills)
- `location` – city or region filter
- `category` – exact category name
- `experience` – experience level
- `employmentType` – Full-Time, Part-Time, Contract, Internship, Remote
- `minSalary`, `maxSalary` – salary range (USD)
- `sort` – `newest` | `oldest` | `salary_high` | `salary_low`
- `page`, `limit` – pagination (default: page=1, limit=9)
- `featured=true` – filter featured jobs only
- `mine=true` – recruiter's own jobs only
- `status` – filter by approval status (admin/recruiter only)

### Applications

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/applications` | Job Seeker | Apply for a job (multipart: `resume` PDF, `jobId`, `coverLetter`) |
| GET | `/applications/my` | Job Seeker | Get current seeker's applications |
| GET | `/applications/recruiter` | Recruiter | Get all applications for recruiter's jobs |
| GET | `/applications/job/:jobId` | Recruiter, Admin | Get applicants for a specific job |
| PUT | `/applications/:id/status` | Recruiter, Admin | Update application status |
| GET | `/applications/:id/resume` | Authorized | Download applicant resume PDF |

### Users

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/users/profile` | Private | Get own profile |
| PUT | `/users/profile` | Private | Update profile (multipart: `profileImage`, `resume`) |
| GET | `/users` | Admin | List all users |

### Companies

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/companies` | Public | List all companies with open job counts |
| GET | `/companies/my` | Recruiter | Get own company profile |
| GET | `/companies/:id` | Public | Company profile + its approved jobs |
| POST | `/companies` | Recruiter, Admin | Create company profile (multipart: `logo` image) |
| PUT | `/companies/:id` | Recruiter (owner), Admin | Update company profile |

### Saved Jobs

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/saved-jobs` | Job Seeker | Get all saved jobs |
| POST | `/saved-jobs/:jobId` | Job Seeker | Save a job |
| DELETE | `/saved-jobs/:jobId` | Job Seeker | Remove a saved job |

### Admin

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/admin/dashboard` | Admin | Platform-wide statistics |
| GET | `/admin/users` | Admin | List users (filter by role, search) |
| PUT | `/admin/users/:id/status` | Admin | Toggle user active/suspended status |
| DELETE | `/admin/users/:id` | Admin | Delete user and all related data |
| GET | `/admin/jobs` | Admin | All job postings (any status) |
| PUT | `/admin/jobs/:id/status` | Admin | Approve/reject job, toggle featured |
| GET | `/admin/applications` | Admin | Monitor all platform applications |

### Contact

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/contact` | Public | Submit contact form message |

---

## 🧪 Postman Testing Guide

### Setup

1. Download and install Postman: https://www.postman.com/downloads/
2. Create a new **Collection** named `CareerBridge API`
3. Set a Collection-level variable: `baseUrl = http://localhost:5000/api`
4. After login, copy the `token` from the response and add an Authorization header:
   ```
   Authorization: Bearer {{token}}
   ```

### Test Sequence

#### 1. Register a Job Seeker
```
POST {{baseUrl}}/auth/register
Body (JSON):
{
  "name": "Test Seeker",
  "email": "seeker@test.com",
  "password": "Test@123",
  "role": "jobseeker"
}
```
Expected: `201 Created` with `token` and `user` object.

#### 2. Login
```
POST {{baseUrl}}/auth/login
Body (JSON):
{
  "email": "seeker@test.com",
  "password": "Test@123"
}
```
Save the returned `token`.

#### 3. Get Current User
```
GET {{baseUrl}}/auth/me
Headers: Authorization: Bearer <token>
```

#### 4. Browse Jobs
```
GET {{baseUrl}}/jobs?search=React&location=Remote&limit=5
```

#### 5. Get Single Job
```
GET {{baseUrl}}/jobs/<job_id>
```

#### 6. Apply for a Job
```
POST {{baseUrl}}/applications
Headers: Authorization: Bearer <seeker_token>
Body (form-data):
  jobId: <job_id>
  coverLetter: "I am a great fit for this role."
  resume: [file upload – PDF file]
```

#### 7. View My Applications
```
GET {{baseUrl}}/applications/my
Headers: Authorization: Bearer <seeker_token>
```

#### 8. Save a Job
```
POST {{baseUrl}}/saved-jobs/<job_id>
Headers: Authorization: Bearer <seeker_token>
```

#### 9. Register as Recruiter
```
POST {{baseUrl}}/auth/register
Body (JSON):
{
  "name": "Test Recruiter",
  "email": "recruiter@test.com",
  "password": "Test@123",
  "role": "recruiter"
}
```

#### 10. Post a Job (Recruiter)
```
POST {{baseUrl}}/jobs
Headers: Authorization: Bearer <recruiter_token>
Body (JSON):
{
  "title": "Backend Node.js Developer",
  "companyName": "Test Corp",
  "location": "Remote",
  "salary": 100000,
  "category": "Software Engineering",
  "experience": "1-3 Years",
  "employmentType": "Full-Time",
  "description": "We need a great Node.js developer.",
  "skills": ["Node.js", "Express", "MongoDB"]
}
```

#### 11. Admin – Approve a Job
```
PUT {{baseUrl}}/admin/jobs/<job_id>/status
Headers: Authorization: Bearer <admin_token>
Body (JSON):
{
  "status": "approved"
}
```

#### 12. Admin – View Dashboard Stats
```
GET {{baseUrl}}/admin/dashboard
Headers: Authorization: Bearer <admin_token>
```

---

## 🚀 Deployment Guide

### Step 1 – Push to GitHub

```bash
cd "c:\Users\dell\OneDrive\Desktop\full stack project\job-portal"
git init
git add .
git commit -m "feat: Initial commit – CareerBridge MERN Job Portal"
git remote add origin https://github.com/YOUR_USERNAME/job-portal.git
git push -u origin main
```

### Step 2 – Deploy Backend on Render

1. Go to https://render.com and sign in with GitHub
2. Click **New → Web Service**
3. Select your `job-portal` repository
4. Configure:
   - **Name:** `careerbridge-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add Environment Variables:
   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `MONGO_URI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | Your 64-character random secret |
   | `JWT_EXPIRE` | `7d` |
   | `CLIENT_URL` | Your Vercel frontend URL (add after Step 3) |
6. Click **Create Web Service**
7. Copy your Render URL: `https://careerbridge-backend.onrender.com`

### Step 3 – Deploy Frontend on Vercel

1. Go to https://vercel.com and sign in with GitHub
2. Click **New Project → Import your `job-portal` repository**
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variables:
   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://careerbridge-backend.onrender.com/api` |
   | `VITE_ASSET_URL` | `https://careerbridge-backend.onrender.com` |
5. Click **Deploy**
6. Copy your Vercel URL: `https://your-app.vercel.app`

### Step 4 – Update Backend CORS

Go back to Render → Environment Variables:
- Update `CLIENT_URL` to your Vercel URL: `https://your-app.vercel.app`
- Trigger a **Manual Deploy**

### Step 5 – Configure MongoDB Atlas for Production

1. In MongoDB Atlas → **Network Access**
2. Click **Add IP Address → Allow Access from Anywhere** (`0.0.0.0/0`)
3. Click **Confirm**

Your app is now live! 🎉

---

## 🎯 Demo Credentials (After Seed)

Run `npm run seed` from the `backend/` folder first.

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | admin@jobportal.com | Admin@123 | Full platform control |
| **Recruiter** | sarah@techpulse.io | Recruiter@123 | TechPulse company & jobs |
| **Recruiter** | david@cloudscale.dev | Recruiter@123 | CloudScale company & jobs |
| **Job Seeker** | alex@example.com | Seeker@123 | Applications & saved jobs |
| **Job Seeker** | maya@example.com | Seeker@123 | Designer profile |

---

## 🔒 Security Implementation

- Passwords hashed with **bcryptjs** (12 salt rounds)
- **JWT tokens** stored in browser localStorage with 7-day expiry
- **Role-based authorization** middleware (`protect`, `authorize`)
- **Rate limiting**: 300 req/15min general, 30 req/15min for auth endpoints
- **Helmet.js** for secure HTTP headers
- **Multer** restricts uploads to PDF only (resumes) and safe image formats
- **express-validator** validates all incoming request bodies
- Mongo `unique` indexes prevent duplicate applications and accounts
- Admin account cannot delete or suspend itself

---

## 📄 License

MIT License – Free to use, modify, and distribute.

---

Built with ❤️ using the MERN Stack | CareerBridge Job Portal
