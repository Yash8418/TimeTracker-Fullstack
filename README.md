# ⏱️ Time Tracker – Full-Stack Productivity App

A role-based time tracking application that helps teams plan projects, assign tasks, track time spent on each task, and generate productivity reports.

Built during my **Python Developer internship at Grownited Private Limited** (Jan – May 2025).

## ✨ Features

**Three roles, three dashboards**

| Role | What they can do |
|---|---|
| **Admin** | Oversee all projects and developers, view productivity dashboards, generate and download reports |
| **Project Manager** | Create projects, break them into modules and tasks, and assign tasks to developers |
| **Developer** | See assigned tasks, **start / stop a timer** on each task, mark tasks complete, and view their own time history |

**Highlights**
- **Task time tracking** – start, stop, and complete tasks; time spent is recorded per task
- **Project → Module → Task hierarchy** with team assignment
- **Reports & charts** – time per developer, task status breakdown, weekly progress, and per-developer averages (Recharts / Chart.js)
- **Excel export** – download project and task-time reports as `.xlsx` (pandas + XlsxWriter)
- **Secure authentication** – passwords hashed with **bcrypt**; role-based routing on the frontend

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, React Hook Form, Recharts, Chart.js, React Toastify |
| Backend | Python, **FastAPI**, Pydantic, Uvicorn |
| Database | **MongoDB** (async driver: Motor) |
| Reports | pandas, XlsxWriter |

## 📁 Project Structure

```
TimeTracker-Fullstack/
├── backend/
│   ├── main.py            # FastAPI app and router registration
│   ├── config/            # MongoDB connection
│   ├── models/            # Pydantic models
│   ├── controllers/       # Business logic (users, projects, modules, tasks, reports)
│   ├── routes/            # API routes
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/
        │   ├── Admin/
        │   ├── ProjectManager/
        │   └── Developer/
        └── css/
```

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB running locally on `mongodb://localhost:27017` (or set `MONGO_URL` to your own connection string)

### 1. Clone the repo
```bash
git clone https://github.com/Yash8418/TimeTracker-Fullstack.git
cd TimeTracker-Fullstack
```

### 2. Run the backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
The API runs on **http://localhost:8000** — interactive API docs at **http://localhost:8000/docs**.

### 3. Run the frontend (React)
```bash
cd ../frontend
npm install
npm run dev
```
The app runs on **http://localhost:5173**.

### 4. Try it out
Register an account with the role **Admin**, **Manager**, or **Developer**, then log in to see that role's dashboard.

## 🔌 Main API Endpoints

| Area | Endpoints |
|---|---|
| Auth & users | `POST /register/`, `POST /login/`, `GET /getAllUser/` |
| Projects | `POST /addProject/`, `GET /getAllProjects/`, `GET /getAllProjectsByUserId/{userId}`, `GET /getAllProjectsByDeveloperId/{developerId}` |
| Teams & modules | `POST /addProjectTeam`, `GET /getProjectTeam`, `POST /addProjectModule`, `GET /getProjectModule/{projectId}` |
| Tasks | `POST /addTask`, `GET /getTask`, `GET /getAllTasksByDeveloperId/{developerId}`, `PUT /startTask/{taskId}`, `PUT /stopTask/{taskId}`, `PUT /completeTask/{taskId}` |
| Reports | `GET /report/developer-time`, `GET /report/task-status`, `GET /report/weekly-progress`, `GET /generate-report` (Excel), `GET /report/task-time-report` (Excel) |

Full, interactive documentation is available at `/docs` once the backend is running.

## 👤 Author

**Yash Prajapati** — [LinkedIn](https://www.linkedin.com/in/yash-prajapati-65326222b) · [GitHub](https://github.com/Yash8418)
