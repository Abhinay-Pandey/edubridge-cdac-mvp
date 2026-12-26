# Project Synopsis: EduBridge

**Project Title:** EduBridge — A Role-Based Academic Mentorship, Assessment, and Career Readiness Platform

---

## 1. Project Idea (Introduction)

**EduBridge** is a centralized, role-based web platform built to connect **CDAC aspirants, current CDAC students, and alumni**. Today, students use multiple disconnected tools—chat groups for notes, random websites for mock tests, and informal messages for placement guidance.

EduBridge brings academics and career readiness together into one structured platform. It gives **Students**, **Mentors**, **Alumni**, and **Admins** separate dashboards and permissions, combining a **PDF Resource Bank**, **Discussion Forum**, **AI-Generated C-CAT MCQs**, **CMCE / CCEE Practice Tests**, an **AI Chatbot**, and a **Career & Placement Hub**.

---

## 2. Problem Statement

CDAC aspirants and students commonly face five practical challenges:
- **Scattered Study Material:** Notes and PDFs are shared in unorganized chat groups, making them hard to search or revise before exams.
- **Unstructured Doubt Solving:** There is no dedicated Q&A space where doubts are grouped by topic and verified by mentors.
- **Outdated / Repetitive Practice Tests:** Static C-CAT and CMCE/CCEE question banks repeat the same questions and often lack clear explanations.
- **(Important) Lack of Structured Placement Guidance:** Students lack a verified place to read real CDAC alumni interview experiences, understand the placement process, and discuss company rounds.
- **No Role Control:** Without proper access control, study portals get cluttered with unverified uploads and spam.

---

## 3. Objectives

The main objective of **EduBridge** is to support the complete CDAC journey—from entrance prep to placement—through these core capabilities:

1. **Role-Based Access Control (RBAC):** Provide separate, secure access and dashboards for **Students**, **Mentors**, **Alumni**, and **Admins**.
2. **PDF Resource Bank:** Enable **Mentors** (and Admins) to upload organized PDFs (study material resources), and **Students** to search, preview, and download them.
3. **Discussion Forum:** Provide a topic-wise Q&A separate board according to roles, where Students ask doubts and Mentors mark verified answers.
4. **AI-Generated C-CAT MCQs:** Dynamically generate fresh, up-to-date syllabus-based C-CAT practice questions with instant results and explanations on every question.
5. **CMCE / CCEE Prep MCQs:** Offer module-wise timed practice tests and score tracking for course-end exam readiness.
6. **AI Academic Chatbot:** Provide a 24/7 chat assistant for conceptual doubts with 1-click escalation to the forum.
7. **Alumni Support & Career Readiness Hub:** Connect CDAC students with Alumni, provide a dedicated section for Alumni where they can share their interview experiences, enable Interview Forum Discussions, publish categorized Interview Tips, and outline the CDAC Placement Process.

---

## 4. Scope

### In-Scope (Current Project Deliverable)
- **User Login & Roles:** JWT-based authentication with separate views for `Admin`, `Mentor`, `Alumni`, and `Student`.
- **Resource Bank:** PDF upload with **Resource Material Validator** (MIME/magic-byte, size, and metadata validation), search/filter, in-browser preview, and download from Amazon S3.
- **Discussion Forum:** Create doubt threads, reply, upvote, and mark "Verified".
- **C-CAT AI MCQ Generator:** Topic and difficulty selection, dynamic AI MCQ generation, auto-grading, and explanations.
- **CMCE / CCEE Assessment Engine:** Module-wise timed MCQ tests with automated scoring and attempt history.
- **AI Chatbot:** 24/7 academic Q&A widget with 1-click "Post Doubt to Forum."
- **Career & Placement Hub:** Alumni mentorship directory, Previous Interview Experiences, Interview Forum Discussions, Interview Tips, and Placement Process guide.

### Future Enhancements
- Live 1-on-1 video/audio calling or screen sharing.
- Native Android/iOS mobile applications (web-responsive only in current scope).
- Subscription-based model.

---

## 5. Requirements

### 5.1 Functional Requirements

| ID | Feature | Description |
| :--- | :--- | :--- |
| **FR-1** | **Role-Based Access** | Users log in securely; every page and API checks their role (`Admin`, `Mentor`, `Alumni`, `Student`) before allowing actions. |
| **FR-2** | **Role-Based Access** | Admins can approve Mentor/Alumni accounts, manage users, and monitor platform activity. |
| **FR-3** | **Resource Bank & Validator** | Mentors and Admins can upload PDFs; the **Resource Material Validator** verifies file type, size, and metadata before storing in Amazon S3. |
| **FR-4** | **Resource Bank** | Students can search, filter, preview in-browser, and download uploaded PDFs. |
| **FR-5** | **Discussion Forum** | Users can post doubt threads, reply to others, and search past discussions by keyword or tag. |
| **FR-6** | **Discussion Forum** | Mentors can mark a reply as a "Verified Answer" and Admins can pin/moderate posts. |
| **FR-7** | **C-CAT AI MCQs** | Students can pick a C-CAT topic and generate a fresh set of AI-created MCQs with instant explanations. |
| **FR-8** | **CMCE / CCEE MCQs** | Students can take timed, module-wise CMCE/CCEE mock tests and view their score history. |
| **FR-9** | **AI Chatbot** | Students can ask academic or exam-related questions in a chat box and get instant AI replies. |
| **FR-10** | **Alumni Support** | Students can browse verified Alumni profiles (company, batch, expertise, availability) and connect for guidance. |
| **FR-11** | **Interview Experiences** | Alumni and Mentors can publish interview experiences with rounds, questions, and tips; Students can search them. |
| **FR-12** | **Interview Forum** | Users can comment and discuss follow-up questions directly under any interview experience. |
| **FR-13** | **Interview Tips & Process** | Users can view categorized Interview Tips (Resume, DSA, Core Tech, HR) and the step-by-step CDAC Placement Process guide. |

### 5.2 Non-Functional Requirements

- **Security & Secrets Management:** Password hashing, JWT authentication, strict RBAC middleware, **Environment Variables & Encrypted Spring Boot Properties (Jasypt)** for free, secure credential management (DB, S3, JWT, and LLM API keys), and **Cloudflare** WAF/DDoS/TLS protection at the edge.
- **Industry-Grade Validations:** Strict DTO/Bean validation (`@Valid`), input sanitization, rate limiting, and **Resource Material Validator** (magic-byte PDF verification and size limits).
- **Performance & Caching:** **Redis** in-memory caching for hot queries, rate limiting, and fast API responses; AI MCQs and chatbot replies within a few seconds.
- **Usability:** Clean, responsive web interface accessible on both desktop and mobile browsers.
- **Scalability & Reliability:** Modular Spring Boot services, **Amazon S3** object storage, **Oracle DB** persistence, and graceful fallback if external AI APIs are unavailable.

---

## 6. Tech Stack & High-Level Architecture

### Tech Stack
- **Edge & Security:** Cloudflare (CDN, WAF, SSL/TLS, DDoS Protection).
- **Frontend:** (Tentative) React.js (Vite) Single-Page Application.
- **Backend:** Java & Spring Boot (REST APIs, Spring Security, JWT RBAC, Industry-Grade Validations, Resource Material Validator).
- **Database & Cache:** Oracle Database (Oracle DB) + Redis (Caching, Rate Limiting, Session/Token Blacklist).
- **File Storage:** Amazon S3 (for validated PDF study materials).
- **Secrets Management:** Environment Variables / Docker Secrets & Encrypted Spring Boot Config (Jasypt) — 100% free, zero-cost secret handling for DB credentials, JWT keys, S3 & LLM API keys.
- **AI Integration:** LLM API (with CDAC oriented syllabus and responses) for C-CAT MCQs and Chatbot.

### High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Edge["Edge & Network Layer"]
        CF["Cloudflare (CDN, WAF, SSL/TLS, DDoS Protection)"]
    end

    subgraph Client["Client Layer"]
        UI["React.js Web App (Student / Mentor / Alumni / Admin)"]
    end

    subgraph Security["Security & Validation Layer"]
        GW["Spring Security (JWT RBAC, Rate Limiting & DTO Validations)"]
        VAL["Resource Material Validator (PDF Magic-Byte, Size & Metadata Check)"]
    end

    subgraph Backend["Application Layer (Java Spring Boot REST APIs)"]
        S1["Auth & Role Service"]
        S2["Resource Bank Service"]
        S3["Discussion Forum Service"]
        S4["C-CAT AI MCQ Service"]
        S5["CMCE / CCEE Test Service"]
        S6["AI Chatbot Service"]
        S7["Career & Placement Service"]
    end

    subgraph Storage["Data, Storage, Secrets & AI Services"]
        DB[("Oracle Database")]
        RD[("Redis Cache")]
        S3B["Amazon S3 (PDF Object Storage)"]
        VLT["Env Variables & Encrypted Config (Jasypt / Docker Secrets)"]
        LLM["External LLM API (AI MCQs & Chatbot)"]
    end

    UI -->|"HTTPS"| CF
    CF --> GW
    GW --> S1
    GW --> S2
    S2 --> VAL
    GW --> S3
    GW --> S4
    GW --> S5
    GW --> S6
    GW --> S7

    S1 --> DB
    S1 --> RD
    VAL --> S3B
    S2 --> DB
    S3 --> DB
    S4 --> DB
    S4 --> RD
    S5 --> DB
    S7 --> DB
    Backend -.->|"Fetch Secrets"| VLT
    S4 -->|"Prompt & Parse MCQs"| LLM
    S6 -->|"Chat Query & Context"| LLM
```

---

## 7. Major Modules

1. **Authentication & RBAC Module:** Signup, login, and role-based access for Student, Mentor, Alumni, and Admin.
2. **Resource Bank Module:** PDF upload, search, in-browser preview, and download.
3. **Discussion Forum Module:** Q&A threads, replies, upvotes, pinning, and mentor-verified answers.
4. **C-CAT AI MCQ Module:** Dynamic AI-generated C-CAT practice quizzes with instant explanations.
5. **CMCE / CCEE Assessment Module:** Timed module-wise MCQ tests and attempt score tracking.
6. **AI Academic Chatbot Module:** 24/7 conversational doubt solver with 1-click forum escalation.
7. **Career & Placement Hub Module:** Alumni Support, Interview Experiences, Interview Forum Discussions, Interview Tips, and Placement Process.
8. **Admin & Moderation Module:** Mentor/Alumni approvals, user & role lifecycle management, content moderation, placement step management, and audit logs.

---

## 8. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ RESOURCES : uploads
    USERS ||--o{ FORUM_THREADS : creates
    USERS ||--o{ FORUM_REPLIES : writes
    FORUM_THREADS ||--o{ FORUM_REPLIES : contains
    USERS ||--o{ TEST_ATTEMPTS : submits
    USERS ||--o| ALUMNI_PROFILES : publishes
    USERS ||--o{ INTERVIEW_EXPERIENCES : shares
    INTERVIEW_EXPERIENCES ||--o{ INTERVIEW_COMMENTS : has
    USERS ||--o{ INTERVIEW_COMMENTS : posts
    USERS ||--o{ INTERVIEW_TIPS : authors
    USERS ||--o{ AUDIT_LOGS : triggers

    USERS {
        string id PK
        string name
        string email
        string password_hash
        string role
        boolean approved
        datetime created_at
    }

    RESOURCES {
        string id PK
        string title
        string subject
        string exam_type
        string filename
        string uploaded_by_id FK
        int downloads
    }

    FORUM_THREADS {
        string id PK
        string title
        string body
        string tags
        boolean pinned
        string author_id FK
    }

    FORUM_REPLIES {
        string id PK
        string thread_id FK
        string author_id FK
        string body
        boolean verified
    }

    CMCE_QUESTIONS {
        string id PK
        string module
        string question
        string options
        int correct_index
        string explanation
    }

    TEST_ATTEMPTS {
        string id PK
        string user_id FK
        string exam_type
        string module
        int score
        int total
        int percentage
    }

    ALUMNI_PROFILES {
        string id PK
        string user_id FK
        string batch
        string company
        string role
        string expertise
        boolean available_for_referrals
    }

    INTERVIEW_EXPERIENCES {
        string id PK
        string company
        string job_role
        string batch
        string difficulty
        string outcome
        string rounds
        string questions_asked
        string author_id FK
    }

    INTERVIEW_COMMENTS {
        string id PK
        string experience_id FK
        string author_id FK
        string body
    }

    INTERVIEW_TIPS {
        string id PK
        string category
        string title
        string content
        string author_id FK
    }

    PLACEMENT_STEPS {
        int step PK
        string title
        string description
    }

    AUDIT_LOGS {
        string id PK
        string actor_id FK
        string action
        string target
        datetime created_at
    }
```

---

## 9. Activity Diagram

```mermaid
flowchart TD
    Start(["Start: Open EduBridge"]) --> Auth["Register or Login"]
    Auth --> Verify{"Valid JWT & Approved?"}
    Verify -->|"No"| Deny["Show Error / Pending Admin Approval"]
    Deny --> Auth
    Verify -->|"Yes"| Role{"Check User Role"}

    Role -->|"Student"| StuAct["Open Student Dashboard"]
    StuAct --> StuChoice{"Select Activity"}
    StuChoice -->|"Study Notes"| ResDL["Search, Preview & Download PDFs"]
    StuChoice -->|"Doubt Forum"| ForumS["Post Doubt / Reply / Upvote"]
    StuChoice -->|"C-CAT Prep"| CcatGen["Select Topic -> Generate AI MCQs -> Submit & View Explanations"]
    StuChoice -->|"CMCE / CCEE"| CmceRun["Start Timed Mock Test -> Submit & Save Score"]
    StuChoice -->|"AI Chatbot"| BotAsk["Ask AI Doubt"]
    BotAsk --> Escalate{"Need Mentor Review?"}
    Escalate -->|"Yes"| ForumS
    Escalate -->|"No"| Done(["Continue or Logout"])
    StuChoice -->|"Career Hub"| CareerS["View Placement Process, Tips, Alumni & Interview Forum"]

    Role -->|"Mentor"| MenAct["Upload PDFs, Verify Forum Answers, Add CMCE MCQs & Tips"]
    Role -->|"Alumni"| AluAct["Publish Alumni Profile, Share Interview Experiences & Tips"]
    Role -->|"Admin"| AdmAct["Approve Users, Manage Roles, Pin/Delete Content, Edit Placement Steps & View Audit Logs"]

    ResDL --> Done
    ForumS --> Done
    CcatGen --> Done
    CmceRun --> Done
    CareerS --> Done
    MenAct --> Done
    AluAct --> Done
    AdmAct --> Done
```
