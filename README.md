
# 🏥 Smart Healthcare – AI-Powered Healthcare Management System

<p align="center">
  An intelligent healthcare platform designed to simplify appointment management, improve doctor-patient communication, and provide AI-powered assistance.
</p>

<p align="center">
  ![React](https://img.shields.io/badge/React-Frontend-blue?logo=react)
  ![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
  ![Express](https://img.shields.io/badge/Express.js-Framework-black?logo=express)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql)
  ![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
  ![Docker](https://img.shields.io/badge/Docker-Containerization-blue?logo=docker)
</p>

---

## 📌 Overview

Smart Healthcare is a full-stack AI-powered healthcare management application that connects patients, doctors, and administrators through a centralized platform.

The application simplifies doctor appointment booking, patient management, and healthcare communication with the help of Artificial Intelligence.

It integrates modern technologies such as React, Node.js, PostgreSQL, Prisma, Groq LLM, Socket.IO, Redis, and BullMQ to deliver a scalable and intelligent healthcare experience.

## ✨ Features

### 👤 Patient Module
- Secure registration and login.
- Browse available doctors.
- Book doctor appointments.
- View and manage appointments.
- Cancel eligible appointments.
- Receive real-time appointment updates.
- Receive email notifications.

### 👨‍⚕️ Doctor Module
- Dedicated doctor dashboard.
- View patient appointments.
- Manage appointment statuses.
- Review patient-reported symptoms.
- Access AI-generated symptom summaries.
- Receive real-time notifications.

### 🛡️ Admin Module
- Dedicated admin dashboard.
- Manage doctor accounts.
- Activate or deactivate doctors.
- Monitor patients and appointments.
- View platform statistics.

### 🤖 AI-Powered Features
- AI-powered healthcare chatbot.
- Groq LLM integration.
- AI-generated patient symptom summaries.
- Retrieval-Augmented Generation (RAG).
- Knowledge-based healthcare assistance.

### ⚡ Real-Time & Background Processing
- Socket.IO for real-time communication.
- BullMQ for background job processing.
- Redis for queue management.
- Nodemailer for automated email notifications.

### 🔐 Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API routes.
- Server-side input validation.
- Database-level duplicate appointment prevention.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Language | JavaScript, TypeScript |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| AI Integration | Groq LLM |
| AI Architecture | RAG |
| Real-Time Communication | Socket.IO |
| Background Jobs | BullMQ |
| Queue Storage | Redis |
| Email Service | Nodemailer |
| Containerization | Docker, Docker Compose |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Patient / Doctor / Admin] --> B[React Frontend]
    B --> C[Express.js Backend]
    C --> D[JWT Authentication]
    C --> E[Prisma ORM]
    E --> F[(PostgreSQL - Neon)]
    C --> G[Groq LLM]
    C --> H[RAG Knowledge Retrieval]
    C --> I[Socket.IO]
    C --> J[BullMQ]
    J --> K[(Redis)]
    K --> L[Background Worker]
    L --> M[Email Notifications]
```

## 📂 Project Structure

```text
Smart-Healthcare/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── workers/
│   ├── prisma/
│   ├── generated/
│   ├── server.js
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

*Note: This is a simplified project structure. Adjust it according to the actual repository.*

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Smart-Healthcare.git

cd Smart-Healthcare
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5000

DATABASE_URL=your_neon_database_url

JWT_SECRET=your_jwt_secret

ADMIN_NAME=your_admin_name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b

EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password

REDIS_URL=your_redis_connection_url
```

### 3. Database Setup

```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Start Backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 5. Start Redis

Make sure Docker Desktop is running.

From the project root:

```bash
docker compose up -d redis
```

### 6. Start Background Worker

Open another terminal:

```bash
cd backend
npx tsx workers/notificationWorker.js
```

### 7. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## 🧠 AI Integration

### AI Symptom Summarization
- Processes patient-reported symptoms.
- Uses Groq LLM for AI-powered summarization.
- Generates structured summaries for doctors.
- Helps doctors understand patient concerns before consultations.

### AI Healthcare Chatbot
- Provides healthcare-related informational assistance.
- Uses Groq-powered language generation.
- Supports knowledge retrieval through RAG.
- Helps users explore general healthcare topics.

### Retrieval-Augmented Generation (RAG)
The RAG architecture combines knowledge retrieval with language generation to provide responses grounded in available healthcare knowledge.

*AI-generated information is for informational purposes and does not replace professional medical advice.*

## ⚡ Real-Time Notifications

Socket.IO enables real-time communication between patients and doctors.

BullMQ and Redis handle background notification jobs, while Nodemailer sends automated email notifications for relevant appointment events.

## 🐳 Docker Support

Build and start the application services:

```bash
docker compose up --build -d
```

Stop services:

```bash
docker compose down
```

## 🌐 Deployment

| Component | Platform |
|---|---|
| Frontend | Render |
| Backend | Render |
| Database | Neon PostgreSQL |
| Redis | Upstash |
| Containerization | Docker |

**Live Application:** https://smart-healthcare-taupe.vercel.app/

## 🔮 Future Improvements

- Advanced healthcare analytics.
- Enhanced AI healthcare assistance.
- Improved doctor-patient communication.
- Additional automated workflows using n8n.
- Expanded medical knowledge integration.
- Advanced appointment management.

## 🎯 Project Objectives

- Simplify healthcare appointment management.
- Improve communication between patients and doctors.
- Integrate AI into healthcare workflows.
- Build a scalable full-stack application.
- Implement real-time communication.
- Apply reliable background job processing.

## 👨‍💻 Author

**Alqama**

B.Tech – Computer Science and Business Systems

Heritage Institute of Technology, Kolkata

- GitHub: https://github.com/Alqamabackend
- LinkedIn: https://www.linkedin.com/in/mohammad-alqama-261a9a301/.

---

<p align="center">
  <b>Smart Healthcare – Making Healthcare Management Smarter with AI.</b>
</p>

<p align="center">
  ⭐ If you find this project interesting, consider giving it a star!
</p>
