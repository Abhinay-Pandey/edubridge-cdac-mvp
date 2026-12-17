# Project Synopsis: EduBridge

**Project Title:** EduBridge — A Role-Based Academic Mentorship, Assessment, and Career Readiness Platform

---

## 1. Project Idea (Introduction)

**EduBridge** is a centralized, role-based web platform built for **CDAC aspirants and enrolled students**. Today, students have to use multiple disconnected tools—chat groups for notes, random websites for mock tests, and informal messages for doubts.

EduBridge brings all of this together into one structured platform. It gives **Students**, **Mentors**, and **Admins** separate dashboards and permissions, combining a **PDF Resource Bank**, a **Discussion Forum**, **AI-Generated C-CAT MCQs**, **CMCE / CCEE Practice Tests**, and an **AI Chatbot** in one place.

---

## 2. Problem Statement

CDAC aspirants and students commonly face five practical issues:
- **Scattered Study Material:** Notes and PDFs are shared in unorganized chat groups, making them hard to search or revise before exams.
- **Unstructured Doubt Solving:** There is no dedicated Q&A space where doubts are grouped by topic and verified by mentors.
- **Outdated / Repetitive Practice Tests:** Static C-CAT and CMCE/CCEE question banks repeat the same questions and often lack clear explanations.
- **No 24/7 Study Help:** Mentors cannot answer repetitive conceptual doubts at all hours, leaving students stuck during late-night study.
- **No Role Control:** Without proper access control, study portals get cluttered with unverified uploads and spam.

---

## 3. Objectives

The main objective of **EduBridge** is to simplify CDAC preparation and coursework through six core features:

1. **Role-Based Access Control (RBAC):** Give separate, secure access and dashboards to **Students**, **Mentors**, and **Admins**.
2. **PDF Resource Bank:** Let Mentors and Admins upload organized study PDFs, and allow Students to search, filter, and download them anytime.
3. **Discussion Forum:** Provide a topic-wise Q&A board where Students ask doubts, peers discuss, and Mentors mark verified answers.
4. **AI-Generated C-CAT MCQs:** Automatically generate fresh, syllabus-based C-CAT practice questions with instant scores and explanations.
5. **CMCE / CCEE Prep MCQs:** Offer module-wise timed practice tests and score tracking for course-end exam readiness.
6. **AI Academic Chatbot:** Provide a 24/7 chat assistant to answer conceptual doubts and guide students on exam preparation.

### Role-Based Access Overview

```mermaid
flowchart LR
    Admin["Admin"] --> A1["Approve Mentors & Manage Users"]
    Admin --> A2["Moderate Forum & Resources"]
    Admin --> A3["View Platform Analytics"]

    Mentor["Mentor"] --> M1["Upload & Organize PDFs"]
    Mentor --> M2["Verify Forum Answers"]
    Mentor --> M3["Manage CMCE / CCEE Question Bank"]

    Student["Student / Aspirant"] --> S1["Search & Download PDFs"]
    Student --> S2["Ask Doubts in Forum"]
    Student --> S3["Practice C-CAT AI MCQs & CMCE / CCEE Tests"]
    Student --> S4["Use 24/7 AI Chatbot"]
```

---

## 4. Scope

Setting a clear scope early ensures the project stays focused and can be completed smoothly within the CDAC major project timeline.

### In-Scope (What We Are Building)
- **User Login & Roles:** Secure registration and login (JWT-based) with separate views for `Admin`, `Mentor`, and `Student`.
- **Resource Bank:** PDF upload (tagged by subject, module, and exam), file validation, search/filter, and download.
- **Discussion Forum:** Post questions, add replies, filter by topic tags, upvote helpful answers, and mark "Verified by Mentor."
- **C-CAT AI MCQ Engine:** Select a topic and difficulty to generate fresh AI MCQs, submit answers, and view instant explanations.
- **CMCE / CCEE Assessment Engine:** Attempt module-wise timed MCQ tests with automatic grading and score history.
- **AI Chatbot:** Built-in chat widget for instant 24/7 study and exam help.
- **Responsive Web App:** Works smoothly on both desktop and mobile browsers.

### Out-of-Scope (Future Enhancements)
- Live 1-on-1 video/audio calling or screen sharing.
- Native mobile apps (Android/iOS) — web-responsive only for now.
- Online payment gateway or paid subscription plans.
- Camera/microphone-based exam proctoring.

---

## 5. Requirements

### 5.1 Functional Requirements

| ID | Feature | What the System Must Do |
| :--- | :--- | :--- |
| **FR-1** | **Role-Based Access** | Users log in securely; every page and API checks their role (`Admin`, `Mentor`, `Student`) before allowing actions. |
| **FR-2** | **Role-Based Access** | Admins can approve Mentor accounts, manage users, and monitor platform activity. |
| **FR-3** | **Resource Bank** | Mentors and Admins can upload PDFs tagged by subject/module (e.g., C-CAT, Java, DSA, CMCE/CCEE). |
| **FR-4** | **Resource Bank** | Students can search, filter, and download uploaded PDFs. |
| **FR-5** | **Discussion Forum** | Users can post doubt threads, reply to others, and search past discussions by keyword or tag. |
| **FR-6** | **Discussion Forum** | Mentors can mark a reply as a "Verified Answer" and remove inappropriate posts. |
| **FR-7** | **C-CAT AI MCQs** | Students can pick a C-CAT topic and generate a fresh set of AI-created MCQs. |
| **FR-8** | **C-CAT AI MCQs** | The system grades the quiz immediately and displays correct answers with clear explanations. |
| **FR-9** | **CMCE / CCEE MCQs** | Students can take timed, module-wise CMCE/CCEE mock tests and view their score history. |
| **FR-10** | **CMCE / CCEE MCQs** | Mentors and Admins can add, edit, and organize CMCE/CCEE questions. |
| **FR-11** | **AI Chatbot** | Students can type academic or exam-related questions in a chat box and get instant AI replies. |

### 5.2 Non-Functional Requirements

- **Security:** Passwords stored securely (BCrypt hashing), stateless JWT login tokens, role-based API protection, and file-type/size checks on PDF uploads.
- **Performance:** Normal pages and database queries load in under 500ms; AI MCQs and chatbot replies return within a few seconds.
- **Usability:** Simple, clean interface that students and mentors can use without extra training.
- **Scalability:** Modular backend design so storage, database, and AI services can grow independently.
- **Reliability:** Friendly error messages and fallback handling if the AI service is temporarily busy.

---

## 6. Tech Stack & High-Level Architecture Diagram

### Tech Stack
- **Frontend:** React.js (with Tailwind CSS / Material UI) for a fast, responsive web interface.
- **Backend:** Java Spring Boot (or Node.js / Express) for REST APIs and Role-Based Security.
- **Database:** MySQL / PostgreSQL for storing users, roles, forum posts, MCQ banks, resource metadata, and test scores.
- **File Storage:** Local Server Storage or Cloud Storage (e.g., AWS S3) for uploaded PDFs.
- **AI Integration:** LLM API (e.g., Gemini API / OpenAI API) for generating C-CAT MCQs and powering the AI Chatbot.

### High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        UI["React.js Web App (Student / Mentor / Admin)"]
    end

    subgraph Security["Security Layer"]
        GW["JWT Authentication & Role-Based Access Filter"]
    end

    subgraph Backend["Application Layer (REST APIs)"]
        S1["Auth & Role Service"]
        S2["Resource Bank Service (PDFs)"]
        S3["Discussion Forum Service"]
        S4["C-CAT AI MCQ Service"]
        S5["CMCE / CCEE Test Service"]
        S6["AI Chatbot Service"]
    end

    subgraph Storage["Data & External Services"]
        DB[("MySQL / PostgreSQL Database")]
        FS["PDF File Storage (S3 / Local)"]
        LLM["External LLM API (AI MCQs & Chatbot)"]
    end

    UI -->|"HTTPS Requests"| GW
    GW --> S1
    GW --> S2
    GW --> S3
    GW --> S4
    GW --> S5
    GW --> S6

    S1 --> DB
    S2 --> DB
    S2 --> FS
    S3 --> DB
    S4 --> DB
    S5 --> DB
    S4 -->|"Prompt & Parse MCQs"| LLM
    S6 -->|"Chat Query & Context"| LLM
```

### AI Assessment & Chatbot Workflow

```mermaid
flowchart LR
    Start["Student Opens Prep Section"] --> Choice{"Select Mode"}
    Choice -->|"C-CAT Prep"| AIQ["Send Topic & Difficulty to LLM API"]
    AIQ --> Quiz1["Render Fresh AI MCQs"]
    Quiz1 --> Eval1["Auto-Score & Show AI Explanations"]

    Choice -->|"CMCE / CCEE Prep"| DBQ["Fetch Module Questions from Database"]
    DBQ --> Quiz2["Start Timed Mock Test"]
    Quiz2 --> Eval2["Auto-Score & Save Result History"]

    Choice -->|"Have a Doubt?"| Bot["Ask AI Chatbot"]
    Bot --> Reply["Instant Conceptual Answer"]
```

---

## 7. Major Modules

1. **Authentication & RBAC Module:** Handles signup, login, JWT tokens, and role-based access for Students, Mentors, and Admins.
2. **Resource Bank Module:** Manages PDF uploads by Mentors/Admins, subject/module tagging, search, and downloads for Students.
3. **Discussion Forum Module:** Provides a topic-tagged Q&A board with replies, upvotes, and mentor-verified answers.
4. **C-CAT AI MCQ Module:** Uses an LLM API to generate fresh C-CAT questions on demand and shows instant scores with explanations.
5. **CMCE / CCEE Assessment Module:** Runs timed, module-wise mock tests from a curated question bank and tracks student progress.
6. **AI Academic Chatbot Module:** Gives students 24/7 instant answers for technical concepts and exam preparation doubts.
7. **Admin & Moderation Module:** Lets Admins approve mentors, manage users, moderate posts/files, and view platform usage.
