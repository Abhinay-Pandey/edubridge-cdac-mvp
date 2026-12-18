import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

/** Create a minimal valid PDF buffer so seeded resources can be previewed and downloaded. */
function buildSamplePdf(title, lines) {
  const safe = (str) => str.replace(/[()\\]/g, '');
  const textOps = [
    'BT',
    '/F1 18 Tf',
    '50 750 Td',
    `(${safe(title)}) Tj`,
    '/F1 12 Tf',
    '0 -30 Td',
    ...lines.flatMap((line) => [`(${safe(line)}) Tj`, '0 -20 Td']),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(textOps, 'utf8')} >> stream\n${textOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let body = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, 'utf8'));
    body += obj + '\n';
  }
  const xrefPos = Buffer.byteLength(body, 'utf8');
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(body, 'utf8');
}

function createSeedData() {
  const passwordHash = bcrypt.hashSync('Password@123', 10);

  return {
    users: [
      {
        id: 'u-admin',
        name: 'Dr. Kavita Rao',
        email: 'admin@edubridge.in',
        passwordHash,
        role: 'admin',
        approved: true,
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'u-mentor',
        name: 'Prof. Rajesh Sharma',
        email: 'mentor@edubridge.in',
        passwordHash,
        role: 'mentor',
        approved: true,
        createdAt: '2026-12-02T10:00:00.000Z',
      },
      {
        id: 'u-student',
        name: 'Anshu Verma',
        email: 'student@edubridge.in',
        passwordHash,
        role: 'student',
        approved: true,
        createdAt: '2026-12-03T10:00:00.000Z',
      },
      {
        id: 'u-alumni',
        name: 'Rohan Kulkarni',
        email: 'alumni@edubridge.in',
        passwordHash,
        role: 'alumni',
        approved: true,
        createdAt: '2026-12-04T10:00:00.000Z',
      },
    ],
    resources: [
      {
        id: 'res-1',
        title: 'C-CAT Section A & B Quick Formula Sheet',
        subject: 'C-CAT',
        examType: 'C-CAT',
        description: 'Key aptitude, C programming, and OS formulas for last-week C-CAT revision.',
        filename: 'ccat-quick-formula-sheet.pdf',
        originalName: 'CCAT_Quick_Formula_Sheet.pdf',
        sizeBytes: 1280,
        uploadedBy: 'Prof. Rajesh Sharma',
        uploadedById: 'u-mentor',
        downloads: 18,
        createdAt: '2026-12-10T09:30:00.000Z',
      },
      {
        id: 'res-2',
        title: 'Core Java & OOPs CCEE Revision Notes',
        subject: 'Core Java',
        examType: 'CMCE / CCEE',
        description: 'Covers collections, multithreading, exception handling, and JVM memory model.',
        filename: 'core-java-ccee-notes.pdf',
        originalName: 'Core_Java_CCEE_Notes.pdf',
        sizeBytes: 1340,
        uploadedBy: 'Prof. Rajesh Sharma',
        uploadedById: 'u-mentor',
        downloads: 24,
        createdAt: '2026-12-12T14:15:00.000Z',
      },
    ],
    threads: [
      {
        id: 'th-1',
        title: 'Difference between HashMap and ConcurrentHashMap in Java?',
        body: 'In CCEE mock tests, I keep getting confused about null keys and thread-safety between HashMap and ConcurrentHashMap.',
        tags: ['Core Java', 'CMCE / CCEE'],
        authorId: 'u-student',
        authorName: 'Anshu Verma',
        authorRole: 'student',
        upvotes: ['u-mentor'],
        createdAt: '2026-12-14T11:20:00.000Z',
        replies: [
          {
            id: 'rep-1',
            body: 'HashMap is not thread-safe and allows 1 null key + multiple null values. ConcurrentHashMap is thread-safe using bucket-level synchronization (CAS + synchronized) and does NOT allow null keys or null values.',
            authorId: 'u-mentor',
            authorName: 'Prof. Rajesh Sharma',
            authorRole: 'mentor',
            verified: true,
            createdAt: '2026-12-14T12:05:00.000Z',
          },
        ],
      },
      {
        id: 'th-2',
        title: 'Best strategy for C-CAT Section B (C, Data Structures & OS)?',
        body: 'How much time should we allocate to pointer output questions vs OS scheduling numericals in Section B?',
        tags: ['C-CAT', 'DSA', 'OS'],
        authorId: 'u-student',
        authorName: 'Anshu Verma',
        authorRole: 'student',
        upvotes: [],
        createdAt: '2026-12-15T16:40:00.000Z',
        replies: [],
      },
    ],
    cmceQuestions: [
      {
        id: 'q-1',
        module: 'Core Java',
        question: 'Which collection class in Java maintains insertion order and allows duplicate elements?',
        options: ['HashSet', 'TreeSet', 'ArrayList', 'HashMap'],
        correctIndex: 2,
        explanation: 'ArrayList implements the List interface, preserving insertion order and allowing duplicates.',
      },
      {
        id: 'q-2',
        module: 'Core Java',
        question: 'Which keyword prevents a method from being overridden in a subclass?',
        options: ['static', 'final', 'abstract', 'volatile'],
        correctIndex: 1,
        explanation: 'Marking a method as final prevents subclasses from overriding it.',
      },
      {
        id: 'q-3',
        module: 'DSA',
        question: 'What is the average-case time complexity of searching an element in a balanced Binary Search Tree?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'A balanced BST halves the search space at each step, giving O(log n) average lookup time.',
      },
      {
        id: 'q-4',
        module: 'DSA',
        question: 'Which data structure is primarily used to implement Breadth-First Search (BFS) on a graph?',
        options: ['Stack', 'Queue', 'Priority Queue', 'Linked List'],
        correctIndex: 1,
        explanation: 'BFS visits nodes level by level using a FIFO Queue.',
      },
      {
        id: 'q-5',
        module: 'Operating Systems',
        question: 'Which CPU scheduling algorithm can suffer from the Convoy Effect?',
        options: ['Round Robin', 'Shortest Job First', 'First-Come, First-Served (FCFS)', 'Priority Scheduling'],
        correctIndex: 2,
        explanation: 'In FCFS, short processes wait behind a long CPU-bound process, causing the Convoy Effect.',
      },
      {
        id: 'q-6',
        module: 'DBMS',
        question: 'Which normal form eliminates transitive functional dependencies?',
        options: ['1NF', '2NF', '3NF', 'BCNF'],
        correctIndex: 2,
        explanation: 'Third Normal Form (3NF) removes transitive dependencies of non-prime attributes on candidate keys.',
      },
      {
        id: 'q-7',
        module: 'Web Technologies',
        question: 'Which HTTP status code indicates that a resource was successfully created?',
        options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
        correctIndex: 1,
        explanation: 'HTTP 201 Created indicates a request succeeded and resulted in a new resource being created.',
      },
      {
        id: 'q-8',
        module: 'Operating Systems',
        question: 'Which condition is NOT one of the four Coffman conditions required for a deadlock?',
        options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait'],
        correctIndex: 2,
        explanation: 'Deadlock requires No Preemption (not Preemption), along with Mutual Exclusion, Hold and Wait, and Circular Wait.',
      },
    ],
    testAttempts: [
      {
        id: 'att-1',
        userId: 'u-student',
        examType: 'CMCE / CCEE',
        module: 'Core Java',
        score: 2,
        total: 2,
        percentage: 100,
        createdAt: '2026-12-16T09:00:00.000Z',
      },
    ],
    alumniProfiles: [
      {
        id: 'al-1',
        name: 'Rohan Kulkarni',
        batch: 'PG-DAC Feb 2025',
        company: 'TCS Digital',
        role: 'Software Engineer',
        expertise: 'Core Java, Spring Boot, Microservices',
        guidanceNote: 'Happy to review resumes and conduct mock Java/Spring Boot interviews on weekends.',
        availableForReferrals: true,
        contactHint: 'rohan.kulkarni@alumni.edubridge.in',
      },
      {
        id: 'al-2',
        name: 'Sneha Nair',
        batch: 'PG-DBDA Aug 2024',
        company: 'Infosys Finacle',
        role: 'Backend Developer',
        expertise: 'DSA, SQL Tuning, REST APIs',
        guidanceNote: 'Ask me about CDAC placement shortlisting, aptitude prep, and DBMS interview rounds.',
        availableForReferrals: true,
        contactHint: 'sneha.nair@alumni.edubridge.in',
      },
      {
        id: 'al-3',
        name: 'Vikramaditya Joshi',
        batch: 'PG-DAC Aug 2024',
        company: 'Persistent Systems',
        role: 'Full Stack Engineer',
        expertise: 'React, Node.js, System Design Basics',
        guidanceNote: 'Available for project architecture reviews and HR round preparation.',
        availableForReferrals: false,
        contactHint: 'vikram.joshi@alumni.edubridge.in',
      },
    ],
    interviewExperiences: [
      {
        id: 'int-1',
        company: 'TCS Digital',
        jobRole: 'System Engineer (Java Full Stack)',
        batch: 'PG-DAC 2025',
        difficulty: 'Medium',
        outcome: 'Selected',
        rounds: '1. Online Aptitude & Coding (2 DSA questions) -> 2. Technical Round (Java, Spring Boot, SQL) -> 3. Managerial & HR',
        questionsAsked: 'Explain HashMap internal working, Spring Boot @Transactional, write SQL query for 2nd highest salary, and reverse a linked list.',
        tips: 'Be thorough with your CDAC major project architecture—they spent 15 minutes asking why we chose specific APIs and RBAC.',
        authorName: 'Rohan Kulkarni',
        authorRole: 'alumni',
        createdAt: '2026-12-11T10:00:00.000Z',
        comments: [
          {
            id: 'ic-1',
            authorName: 'Anshu Verma',
            authorRole: 'student',
            body: 'Did they ask live coding during the Technical Round or only on paper/screen share?',
            createdAt: '2026-12-12T11:30:00.000Z',
          },
          {
            id: 'ic-2',
            authorName: 'Rohan Kulkarni',
            authorRole: 'alumni',
            body: 'They asked me to share screen and write the Linked List reversal and SQL query in a plain editor without autocomplete.',
            createdAt: '2026-12-12T12:15:00.000Z',
          },
        ],
      },
      {
        id: 'int-2',
        company: 'Persistent Systems',
        jobRole: 'Software Engineer',
        batch: 'PG-DAC 2024',
        difficulty: 'Medium',
        outcome: 'Selected',
        rounds: '1. MCQ + Coding Test -> 2. Technical Interview 1 (OOP & DSA) -> 3. Technical Interview 2 (Project & DBMS) -> 4. HR',
        questionsAsked: 'Difference between abstract class and interface, ACID properties, normalization up to BCNF, and React state lifecycle.',
        tips: 'Keep your explanations crisp and always give a real project example when explaining OOP or DBMS concepts.',
        authorName: 'Vikramaditya Joshi',
        authorRole: 'alumni',
        createdAt: '2026-12-13T15:00:00.000Z',
        comments: [],
      },
    ],
    interviewTips: [
      {
        id: 'tip-1',
        category: 'Resume',
        title: 'Keep Your CDAC Major Project Front and Center',
        content: 'List your CDAC major project at the top with measurable details: tech stack, role-based security, API endpoints, and database schema.',
        authorName: 'Prof. Rajesh Sharma',
      },
      {
        id: 'tip-2',
        category: 'DSA & Coding',
        title: 'Master Arrays, Strings, HashMaps & Linked Lists First',
        content: 'Over 75% of CDAC placement coding rounds focus on string manipulation, frequency maps, two-pointers, and basic linked list / tree traversals.',
        authorName: 'Sneha Nair',
      },
      {
        id: 'tip-3',
        category: 'Core Tech',
        title: 'Prepare Core Java, SQL Joins & OS Fundamentals',
        content: 'Interviewers frequently test Collections, Exception Handling, SQL GROUP BY/JOIN queries, and Deadlock/Process vs Thread concepts.',
        authorName: 'Rohan Kulkarni',
      },
      {
        id: 'tip-4',
        category: 'HR & Behavioral',
        title: 'Use the STAR Method for Project & Conflict Questions',
        content: 'Structure answers as Situation, Task, Action, Result—especially when asked about team challenges during your CDAC project.',
        authorName: 'Vikramaditya Joshi',
      },
    ],
    placementProcess: [
      {
        step: 1,
        title: 'CCEE Eligibility & Academic Verification',
        description: 'Clear module-wise CMCE/CCEE assessments and meet CDAC attendance & aggregate criteria to unlock campus placement drives.',
      },
      {
        step: 2,
        title: 'Placement Portal Registration & Resume Review',
        description: 'Submit your standardized CDAC resume, verify project details with mentors, and opt into eligible company drives.',
      },
      {
        step: 3,
        title: 'Online Aptitude & Coding Assessment',
        description: 'First elimination round covering Quantitative Aptitude, Logical Reasoning, Core CS MCQs, and 1-2 coding problems.',
      },
      {
        step: 4,
        title: 'Technical Interview Rounds (TR-1 & TR-2)',
        description: 'Deep dive into Core Java/C++, DSA, DBMS/SQL, Web Tech, and a live walkthrough of your CDAC major project.',
      },
      {
        step: 5,
        title: 'HR Discussion & Final Offer',
        description: 'Evaluates communication, relocation flexibility, and cultural fit before releasing the offer letter and onboarding timeline.',
      },
    ],
    auditLogs: [],
  };
}

export function initStorage() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const pdf1 = path.join(UPLOADS_DIR, 'ccat-quick-formula-sheet.pdf');
  if (!fs.existsSync(pdf1)) {
    fs.writeFileSync(
      pdf1,
      buildSamplePdf('EduBridge - C-CAT Quick Formula Sheet', [
        '1. Quantitative Aptitude: Percentage, Ratio, Time & Work, Permutations.',
        '2. C Programming: Pointer arithmetic, sizeof() rules, recursion stack.',
        '3. Data Structures: Stack (LIFO), Queue (FIFO), BST traversal orders.',
        '4. Operating Systems: FCFS, SJF, Round Robin, Deadlock Coffman conditions.',
      ])
    );
  }

  const pdf2 = path.join(UPLOADS_DIR, 'core-java-ccee-notes.pdf');
  if (!fs.existsSync(pdf2)) {
    fs.writeFileSync(
      pdf2,
      buildSamplePdf('EduBridge - Core Java CCEE Revision Notes', [
        '1. OOP Pillars: Encapsulation, Inheritance, Polymorphism, Abstraction.',
        '2. Collections: ArrayList vs LinkedList, HashMap vs ConcurrentHashMap.',
        '3. Exceptions: Checked (IOException) vs Unchecked (NullPointerException).',
        '4. Multithreading: Thread lifecycle, synchronized, ExecutorService.',
      ])
    );
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(createSeedData(), null, 2));
  }
}

export function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    initStorage();
  }
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const seed = createSeedData();
  let changed = false;

  if (!db.users.some((u) => u.email === 'alumni@edubridge.in')) {
    const alumniUser = seed.users.find((u) => u.email === 'alumni@edubridge.in');
    if (alumniUser) {
      db.users.push(alumniUser);
      changed = true;
    }
  }
  for (const key of ['alumniProfiles', 'interviewExperiences', 'interviewTips', 'placementProcess', 'auditLogs']) {
    if (!Array.isArray(db[key])) {
      db[key] = seed[key];
      changed = true;
    }
  }
  if (changed) {
    writeDb(db);
  }
  return db;
}

export function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export { UPLOADS_DIR };
