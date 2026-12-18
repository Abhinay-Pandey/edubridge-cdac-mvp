# Project Synopsis: EduBridge

**Project Title:** EduBridge — A Role-Based Academic Mentorship, Assessment, and Career Readiness Platform

---

## 1. Project Idea (Introduction)

**EduBridge** is a centralized, role-based web platform built for **CDAC aspirants, current students, and alumni**. Today, students have to use multiple disconnected tools—chat groups for notes, random websites for mock tests, and informal messages for placement guidance.

EduBridge brings academics and career readiness together into one structured platform. It gives **Students**, **Mentors**, **Alumni**, and **Admins** separate dashboards and permissions, combining a **PDF Resource Bank**, **Discussion Forum**, **AI-Generated C-CAT MCQs**, **CMCE / CCEE Practice Tests**, an **AI Chatbot**, and a dedicated **Career & Placement Hub** (Alumni Support, Interview Experiences, Interview Forum Discussions, Interview Tips, and Placement Process).

---

## 2. Problem Statement

CDAC aspirants and students commonly face six practical issues:
- **Scattered Study Material:** Notes and PDFs are shared in unorganized chat groups, making them hard to search or revise before exams.
- **Unstructured Doubt Solving:** There is no dedicated Q&A space where doubts are grouped by topic and verified by mentors.
- **Outdated / Repetitive Practice Tests:** Static C-CAT and CMCE/CCEE question banks repeat the same questions and often lack clear explanations.
- **No 24/7 Study Help:** Mentors cannot answer repetitive conceptual doubts at all hours, leaving students stuck during late-night study.
- **Lack of Structured Placement & Interview Guidance:** Students lack a verified place to read real CDAC alumni interview experiences, understand the campus placement process, and discuss company-specific interview rounds.
- **No Role Control:** Without proper access control, study portals get cluttered with unverified uploads and spam.

---

## 3. Objectives

The main objective of **EduBridge** is to support the complete CDAC journey—from entrance prep to placement—through these core capabilities:

1. **Role-Based Access Control (RBAC):** Give separate, secure access and dashboards to **Students**, **Mentors**, **Alumni**, and **Admins**.
2. **PDF Resource Bank:** Let Mentors and Admins upload organized study PDFs, and allow Students to search, preview, and download them anytime.
3. **Discussion Forum:** Provide a topic-wise Q&A board where Students ask doubts, peers discuss, and Mentors mark verified answers.
4. **AI-Generated C-CAT MCQs:** Automatically generate fresh, syllabus-based C-CAT practice questions with instant scores and explanations.
5. **CMCE / CCEE Prep MCQs:** Offer module-wise timed practice tests and score tracking for course-end exam readiness.
6. **AI Academic Chatbot:** Provide a 24/7 chat assistant to answer conceptual doubts and guide students on exam preparation.
7. **Alumni Support & Career Readiness Hub:**
   - **Alumni Support:** Connect students with verified CDAC alumni for career guidance, mentorship, and referral readiness.
   - **Interview Experiences:** Allow alumni and placed students to publish structured company-wise interview experiences (rounds, questions, difficulty, outcome).
   - **Interview Forum Discussions:** Enable threaded Q&A and discussions directly on interview experiences and company rounds.
   - **Interview Tips:** Provide curated preparation tips across Resume, DSA/Coding, Core Tech, and HR rounds.
   - **Placement Process Guide:** Present a clear, step-by-step breakdown of the CDAC placement workflow from CCEE eligibility to final offer.

### Role-Based Access Overview

```mermaid
flowchart LR
    Admin["Admin"] --> A1["Approve Mentors & Alumni"]
    Admin --> A2["Moderate Forum & Resources"]
    Admin --> A3["View Platform Analytics"]

    Mentor["Mentor"] --> M1["Upload & Organize PDFs"]
    Mentor --> M2["Verify Forum Answers"]
    Mentor --> M3["Manage CMCE / CCEE Question Bank"]

    Alumni["Alumni"] --> AL1["Share Interview Experiences"]
    Alumni --> AL2["Publish Interview Tips & Guidance"]
    Alumni --> AL3["Answer Interview Forum Doubts"]

    Student["Student / Aspirant"] --> S1["Search & Download PDFs"]
    Student --> S2["Practice C-CAT AI MCQs & CMCE / CCEE Tests"]
    Student --> S3["Use Academic Forum & 24/7 AI Chatbot"]
    Student --> S4["Explore Placement Process, Alumni & Interview Hub"]
```

---

## 4. Scope

Setting a clear scope early ensures the project stays focused and can be completed smoothly within the CDAC major project timeline.

### In-Scope (What We Are Building)
- **User Login & Roles:** Secure registration and login (JWT-based) with separate views for `Admin`, `Mentor`, `Alumni`, and `Student`.
- **Resource Bank:** PDF upload (tagged by subject, module, and exam), file validation, search/filter, in-browser preview, and download.
- **Discussion Forum:** Post questions, add replies, filter by topic tags, upvote helpful answers, and mark "Verified by Mentor."
- **C-CAT AI MCQ Engine:** Select a topic and difficulty to generate fresh AI MCQs, submit answers, and view instant explanations.
- **CMCE / CCEE Assessment Engine:** Attempt module-wise timed MCQ tests with automatic grading and score history.
- **AI Chatbot:** Built-in chat widget for instant 24/7 study help with 1-click escalation to the Discussion Forum.
- **Career & Placement Hub:** Alumni directory & mentorship profiles, structured Interview Experiences, Interview Forum discussions, categorized Interview Tips, and a step-by-step CDAC Placement Process tracker.
- **Responsive Web App:** Accessible on desktop and mobile browsers over local network or cloud hosting.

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
| **FR-1** | **Role-Based Access** | Users log in securely; every page and API checks their role (`Admin`, `Mentor`, `Alumni`, `Student`) before allowing actions. |
| **FR-2** | **Role-Based Access** | Admins can approve Mentor/Alumni accounts, manage users, and monitor platform activity. |
| **FR-3** | **Resource Bank** | Mentors and Admins can upload PDFs tagged by subject/module (e.g., C-CAT, Java, DSA, CMCE/CCEE). |
| **FR-4** | **Resource Bank** | Students can search, filter, preview, and download uploaded PDFs. |
| **FR-5** | **Discussion Forum** | Users can post doubt threads, reply to others, and search past discussions by keyword or tag. |
| **FR-6** | **Discussion Forum** | Mentors can mark a reply as a "Verified Answer" and moderate inappropriate posts. |
| **FR-7** | **C-CAT AI MCQs** | Students can pick a C-CAT topic and generate a fresh set of AI-created MCQs with instant explanations. |
| **FR-8** | **CMCE / CCEE MCQs** | Students can take timed, module-wise CMCE/CCEE mock tests and view their score history. |
| **FR-9** | **AI Chatbot** | Students can ask academic or exam-related questions in a chat box and get instant AI replies. |
| **FR-10** | **Alumni Support** | Students can browse verified Alumni profiles (company, batch, domain, availability) and connect for guidance. |
| **FR-11** | **Interview Experiences** | Alumni and Mentors can publish company-wise interview experiences with rounds, questions, and tips; Students can search and filter them. |
| **FR-12** | **Interview Forum** | Users can comment and discuss follow-up questions directly under any interview experience. |
| **FR-13** | **Interview Tips & Placement Process** | Users can view categorized Interview Tips (Resume, DSA, Core Tech, HR) and the step-by-step CDAC Placement Process guide. |

### 5.2 Non-Functional Requirements

- **Security:** Passwords stored securely (BCrypt hashing), stateless JWT authentication, role-based API protection, and file-type/size checks on PDF uploads.
- **Performance:** Normal pages and database queries load in under 500ms; AI MCQs and chatbot replies return within a few seconds.
- **Usability:** Simple, clean interface that students, mentors, and alumni can use without extra training.
- **Scalability:** Modular backend design so storage, database, and AI services can grow independently.
- **Reliability:** Friendly error messages and fallback handling if the AI service is temporarily busy.

---

## 6. Tech Stack & High-Level Architecture Diagram

### Tech Stack
- **Frontend:** React.js (Vite + Lucide Icons) for a fast, responsive web interface.
- **Backend:** Node.js & Express (REST APIs with JWT-based RBAC security).
- **Database:** JSON / MySQL / PostgreSQL for storing users, roles, forum posts, MCQ banks, interview experiences, tips, and test scores.
- **File Storage:** Local Server Storage or Cloud Storage (e.g., AWS S3) for uploaded PDFs.
- **AI Integration:** LLM API (e.g., Gemini API) for generating C-CAT MCQs and powering the AI Chatbot.

### High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        UI["React.js Web App (Student / Mentor / Alumni / Admin)"]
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
        S7["Career & Placement Service (Alumni, Interviews, Tips, Process)"]
    end

    subgraph Storage["Data & External Services"]
        DB[("Database (JSON / MySQL / PostgreSQL)")]
        FS["PDF File Storage (S3 / Local)"]
        LLM["External LLM API (AI MCQs & Chatbot)"]
    end

    UI -->|"HTTPS / LAN Requests"| GW
    GW --> S1
    GW --> S2
    GW --> S3
    GW --> S4
    GW --> S5
    GW --> S6
    GW --> S7

    S1 --> DB
    S2 --> DB
    S2 --> FS
    S3 --> DB
    S4 --> DB
    S5 --> DB
    S7 --> DB
    S4 -->|"Prompt & Parse MCQs"| LLM
    S6 -->|"Chat Query & Context"| LLM
```

### AI Assessment & Career Readiness Workflow

```mermaid
flowchart LR
    Start["Student Opens EduBridge"] --> Choice{"Select Goal"}
    Choice -->|"C-CAT Prep"| AIQ["Generate AI MCQs by Topic"]
    AIQ --> Eval1["Auto-Score & AI Explanations"]

    Choice -->|"CMCE / CCEE Prep"| DBQ["Timed Module Mock Test"]
    DBQ --> Eval2["Auto-Score & Score History"]

    Choice -->|"Placement Readiness"| PL["Placement Process & Interview Tips"]
    PL --> IE["Read Alumni Interview Experiences"]
    IE --> IF["Discuss in Interview Forum & Connect with Alumni"]
```

---

## 7. Major Modules

1. **Authentication & RBAC Module:** Handles signup, login, JWT tokens, and role-based access for Students, Mentors, Alumni, and Admins.
2. **Resource Bank Module:** Manages PDF uploads by Mentors/Admins, subject/module tagging, search, preview, and downloads for Students.
3. **Discussion Forum Module:** Provides a topic-tagged Q&A board with replies, upvotes, and mentor-verified answers.
4. **C-CAT AI MCQ Module:** Uses an LLM API (with syllabus fallback) to generate fresh C-CAT questions on demand and shows instant scores with explanations.
5. **CMCE / CCEE Assessment Module:** Runs timed, module-wise mock tests from a curated question bank and tracks student progress.
6. **AI Academic Chatbot Module:** Gives students 24/7 instant answers for technical concepts and exam preparation doubts.
7. **Career & Placement Hub Module:**
   - **Alumni Support:** Directory of verified CDAC alumni with company, batch, expertise, and mentorship availability.
   - **Interview Experiences & Forum:** Company-wise interview round breakdowns with nested Q&A discussions.
   - **Interview Tips & Placement Process:** Actionable prep tips and a step-by-step CDAC placement roadmap.
8. **Admin & Moderation Module:** Admin-exclusive governance including user/role lifecycle management, mentor/alumni approvals, forum pinning & content deletion, authoritative CDAC placement process management, system health status, and audit logs.
