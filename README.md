# EduBridge

**A Role-Based Academic Mentorship, Assessment, and Career Readiness Platform (CDAC Major Project)**

EduBridge unifies CDAC preparation (**C-CAT**) and course-end exam readiness (**CMCE / CCEE**) into a single role-based web platform for **Students**, **Mentors**, and **Administrators**.

---

## Core Features

1. **Role-Based Access Control (RBAC):** Secure JWT authentication with separate dashboards and permissions for `Student`, `Mentor`, and `Admin`.
2. **Resource Bank (PDF Upload & Download):** Mentors and Admins can upload categorized study PDFs; Students can search, preview in-browser, and download them.
3. **Discussion Forum:** Topic-tagged Q&A threads with replies, upvoting, and Mentor-verified answer badges.
4. **C-CAT AI-Generated MCQs:** Dynamic topic- and difficulty-based C-CAT practice quizzes with instant grading and explanations (uses `GEMINI_API_KEY` if configured, plus an offline CDAC syllabus generator fallback).
5. **CMCE / CCEE Prep MCQs:** Timed, module-wise mock tests with score history and Mentor/Admin question management.
6. **AI Academic Chatbot:** 24/7 study assistant with 1-click **"Post Doubt to Forum"** escalation.
7. **Career & Placement Hub:** Alumni Support directory, structured Interview Experiences, Interview Forum Discussions, categorized Interview Tips, and a step-by-step CDAC Placement Process guide.

---

## Project Structure

```text
edubridge-mvp/
├── docs/
│   └── SYNOPSIS.md          # Full CDAC Major Project Synopsis & Architecture Diagrams
├── server/
│   ├── src/
│   │   ├── index.js         # Express REST APIs
│   │   ├── auth.js          # JWT & RBAC middleware
│   │   ├── storage.js       # Auto-seeded JSON storage & sample PDFs
│   │   └── aiService.js     # AI MCQ generator & Academic Chatbot
│   └── package.json
├── client/
│   ├── src/
│   │   ├── App.jsx          # React UI (Dashboards & all 6 modules)
│   │   ├── api.js           # Fetch client with JWT header
│   │   ├── styles.css
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
└── package.json             # Root scripts (npm run dev)
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Run
```bash
npm run install:all
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`

*(Optional)* To enable live Gemini AI responses instead of the built-in fallback engine, set `GEMINI_API_KEY` in your environment before running `npm run dev`.

### Demo Accounts
All demo accounts use password `Password@123` (or use the 1-click Demo Login buttons on the login page):
- **Student:** `student@edubridge.in`
- **Mentor:** `mentor@edubridge.in`
- **Alumni:** `alumni@edubridge.in`
- **Admin:** `admin@edubridge.in`

---

## Documentation
See [docs/SYNOPSIS.md](docs/SYNOPSIS.md) for the complete project synopsis, problem statement, scope, functional/non-functional requirements, and Mermaid architecture diagrams.
