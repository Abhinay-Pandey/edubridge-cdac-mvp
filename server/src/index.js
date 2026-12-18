import express from 'express';
import cors from 'cors';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { initStorage, readDb, writeDb, UPLOADS_DIR } from './storage.js';
import { authenticate, requireRoles, signToken } from './auth.js';
import { generateCcatMcqs, askAcademicChatbot } from './aiService.js';

initStorage();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'EduBridge MVP API' });
});

/* ---------------- AUTH & ROLE-BASED ACCESS ---------------- */

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'student' } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  const normalizedRole = ['student', 'mentor', 'alumni'].includes(role) ? role : 'student';
  const db = readDb();

  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    role: normalizedRole,
    approved: normalizedRole === 'student', // Mentors & Alumni require Admin approval
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  if (!newUser.approved) {
    return res.status(201).json({
      message: `${normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1)} account registered. Pending Admin approval before login.`,
      pendingApproval: true,
    });
  }

  const token = signToken(newUser);
  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (!user.approved) {
    return res.status(403).json({ error: 'Your mentor account is pending Admin approval' });
  }

  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

/* ---------------- ADMIN USER MANAGEMENT & AUDIT LOGS ---------------- */

function logAudit(db, actor, action, target) {
  if (!Array.isArray(db.auditLogs)) db.auditLogs = [];
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorName: actor?.name || 'System',
    actorEmail: actor?.email || '',
    action,
    target,
    createdAt: new Date().toISOString(),
  });
  db.auditLogs = db.auditLogs.slice(0, 100);
}

app.get('/api/admin/users', authenticate, requireRoles('admin'), (_req, res) => {
  const db = readDb();
  const safeUsers = db.users.map(({ passwordHash, ...u }) => u);
  res.json({
    users: safeUsers,
    stats: {
      totalUsers: safeUsers.length,
      pendingApprovals: safeUsers.filter((u) => !u.approved).length,
      totalResources: db.resources.length,
      totalThreads: db.threads.length,
      totalInterviews: (db.interviewExperiences || []).length,
      totalQuestions: (db.cmceQuestions || []).length,
      totalAttempts: db.testAttempts.length,
      aiEngine: process.env.GEMINI_API_KEY ? 'Gemini API (Live)' : 'Built-in CDAC Fallback',
    },
  });
});

app.post('/api/admin/users', authenticate, requireRoles('admin'), (req, res) => {
  const { name, email, password, role = 'mentor' } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  const normalizedRole = ['student', 'mentor', 'alumni', 'admin'].includes(role) ? role : 'student';
  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const newUser = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    role: normalizedRole,
    approved: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  logAudit(db, req.user, 'USER_CREATED', `${newUser.email} (${newUser.role})`);
  writeDb(db);
  const { passwordHash, ...safeUser } = newUser;
  res.status(201).json({ user: safeUser });
});

app.patch('/api/admin/users/:id/approve', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.approved = Boolean(req.body?.approved ?? true);
  logAudit(db, req.user, user.approved ? 'USER_APPROVED' : 'USER_SUSPENDED', user.email);
  writeDb(db);
  res.json({ message: 'User status updated', id: user.id, approved: user.approved });
});

app.patch('/api/admin/users/:id/role', authenticate, requireRoles('admin'), (req, res) => {
  const { role } = req.body || {};
  if (!['student', 'mentor', 'alumni'].includes(role)) {
    return res.status(400).json({ error: 'Valid role (student, mentor, alumni) is required' });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.id === req.user.id || user.role === 'admin') {
    return res.status(400).json({ error: 'Cannot change role of an admin account' });
  }
  const prevRole = user.role;
  user.role = role;
  logAudit(db, req.user, 'USER_ROLE_CHANGED', `${user.email}: ${prevRole} -> ${role}`);
  writeDb(db);
  res.json({ message: 'Role updated', id: user.id, role: user.role });
});

app.delete('/api/admin/users/:id', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  if (db.users[idx].id === req.user.id || db.users[idx].role === 'admin') {
    return res.status(400).json({ error: 'Cannot delete an admin account' });
  }
  const [removed] = db.users.splice(idx, 1);
  logAudit(db, req.user, 'USER_DELETED', `${removed.email} (${removed.role})`);
  writeDb(db);
  res.json({ message: 'User deleted' });
});

app.get('/api/admin/audit-logs', authenticate, requireRoles('admin'), (_req, res) => {
  const db = readDb();
  res.json({ logs: db.auditLogs || [] });
});

/* ---------------- RESOURCE BANK (PDF UPLOAD & DOWNLOAD) ---------------- */

app.get('/api/resources', authenticate, (req, res) => {
  const { search = '', subject = '' } = req.query;
  const db = readDb();
  const q = String(search).toLowerCase();

  const items = db.resources.filter((r) => {
    const matchesSearch =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q);
    const matchesSubject = !subject || subject === 'All' || r.subject === subject;
    return matchesSearch && matchesSubject;
  });

  res.json({ resources: items });
});

app.post(
  '/api/resources',
  authenticate,
  requireRoles('mentor', 'admin'),
  upload.single('file'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'PDF file is required' });
    }
    const { title, subject = 'General', examType = 'C-CAT', description = '' } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Resource title is required' });
    }

    const db = readDb();
    const resource = {
      id: `res-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim(),
      examType: examType.trim(),
      description: description.trim(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      sizeBytes: req.file.size,
      uploadedBy: req.user.name,
      uploadedById: req.user.id,
      downloads: 0,
      createdAt: new Date().toISOString(),
    };

    db.resources.unshift(resource);
    writeDb(db);
    res.status(201).json({ resource });
  }
);

app.get('/api/resources/:id/download', authenticate, (req, res) => {
  const db = readDb();
  const resource = db.resources.find((r) => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: 'Resource not found' });

  const filePath = path.join(UPLOADS_DIR, resource.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on server' });

  resource.downloads += 1;
  writeDb(db);

  if (req.query.preview === '1') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resource.originalName}"`);
    return res.sendFile(filePath);
  }

  res.download(filePath, resource.originalName);
});

app.delete('/api/resources/:id', authenticate, requireRoles('mentor', 'admin'), (req, res) => {
  const db = readDb();
  const idx = db.resources.findIndex((r) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Resource not found' });

  const [removed] = db.resources.splice(idx, 1);
  const filePath = path.join(UPLOADS_DIR, removed.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  writeDb(db);
  res.json({ message: 'Resource deleted' });
});

/* ---------------- DISCUSSION FORUM ---------------- */

app.get('/api/forum', authenticate, (req, res) => {
  const { search = '' } = req.query;
  const q = String(search).toLowerCase();
  const db = readDb();

  const threads = db.threads
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    )
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  res.json({ threads });
});

app.patch('/api/forum/:id/pin', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const thread = db.threads.find((t) => t.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Thread not found' });
  thread.pinned = !thread.pinned;
  logAudit(db, req.user, thread.pinned ? 'THREAD_PINNED' : 'THREAD_UNPINNED', thread.title);
  writeDb(db);
  res.json({ pinned: thread.pinned });
});

app.delete('/api/forum/:id', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const idx = db.threads.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Thread not found' });
  const [removed] = db.threads.splice(idx, 1);
  logAudit(db, req.user, 'THREAD_DELETED', removed.title);
  writeDb(db);
  res.json({ message: 'Thread deleted' });
});

app.post('/api/forum', authenticate, (req, res) => {
  const { title, body, tags = [] } = req.body || {};
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  const db = readDb();
  const thread = {
    id: `th-${Date.now()}`,
    title: title.trim(),
    body: body.trim(),
    tags: Array.isArray(tags) ? tags : String(tags).split(',').map((s) => s.trim()).filter(Boolean),
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    upvotes: [],
    createdAt: new Date().toISOString(),
    replies: [],
  };

  db.threads.unshift(thread);
  writeDb(db);
  res.status(201).json({ thread });
});

app.post('/api/forum/:id/reply', authenticate, (req, res) => {
  const { body } = req.body || {};
  if (!body) return res.status(400).json({ error: 'Reply text is required' });

  const db = readDb();
  const thread = db.threads.find((t) => t.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Thread not found' });

  const reply = {
    id: `rep-${Date.now()}`,
    body: body.trim(),
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    verified: req.user.role === 'mentor' || req.user.role === 'admin',
    createdAt: new Date().toISOString(),
  };

  thread.replies.push(reply);
  writeDb(db);
  res.status(201).json({ reply });
});

app.post('/api/forum/:id/upvote', authenticate, (req, res) => {
  const db = readDb();
  const thread = db.threads.find((t) => t.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Thread not found' });

  const idx = thread.upvotes.indexOf(req.user.id);
  if (idx === -1) thread.upvotes.push(req.user.id);
  else thread.upvotes.splice(idx, 1);

  writeDb(db);
  res.json({ upvotes: thread.upvotes });
});

app.patch(
  '/api/forum/:threadId/replies/:replyId/verify',
  authenticate,
  requireRoles('mentor', 'admin'),
  (req, res) => {
    const db = readDb();
    const thread = db.threads.find((t) => t.id === req.params.threadId);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    const reply = thread.replies.find((r) => r.id === req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });

    reply.verified = !reply.verified;
    writeDb(db);
    res.json({ reply });
  }
);

/* ---------------- C-CAT AI-GENERATED MCQs ---------------- */

app.post('/api/ccat/generate', authenticate, async (req, res) => {
  const {
    topic = 'Section B - C Programming & DSA',
    difficulty = 'Medium',
    count = 5,
  } = req.body || {};

  const result = await generateCcatMcqs({ topic, difficulty, count: Number(count) || 5 });
  res.json(result);
});

/* ---------------- CMCE / CCEE PREP MCQs ---------------- */

app.get('/api/cmce/questions', authenticate, (req, res) => {
  const { module = 'All' } = req.query;
  const db = readDb();
  const questions =
    module === 'All'
      ? db.cmceQuestions
      : db.cmceQuestions.filter((q) => q.module === module);
  const modules = ['All', ...new Set(db.cmceQuestions.map((q) => q.module))];
  res.json({ questions, modules });
});

app.post('/api/cmce/questions', authenticate, requireRoles('mentor', 'admin'), (req, res) => {
  const { module, question, options, correctIndex, explanation = '' } = req.body || {};
  if (!module || !question || !Array.isArray(options) || options.length !== 4) {
    return res.status(400).json({ error: 'Module, question, and 4 options are required' });
  }

  const db = readDb();
  const item = {
    id: `q-${Date.now()}`,
    module: module.trim(),
    question: question.trim(),
    options: options.map((o) => o.trim()),
    correctIndex: Number(correctIndex) || 0,
    explanation: explanation.trim(),
  };

  db.cmceQuestions.push(item);
  writeDb(db);
  res.status(201).json({ question: item });
});

app.post('/api/attempts', authenticate, (req, res) => {
  const { examType, module, score, total } = req.body || {};
  const db = readDb();
  const attempt = {
    id: `att-${Date.now()}`,
    userId: req.user.id,
    examType,
    module,
    score: Number(score),
    total: Number(total),
    percentage: total > 0 ? Math.round((Number(score) / Number(total)) * 100) : 0,
    createdAt: new Date().toISOString(),
  };
  db.testAttempts.unshift(attempt);
  writeDb(db);
  res.status(201).json({ attempt });
});

app.get('/api/attempts', authenticate, (req, res) => {
  const db = readDb();
  const attempts = db.testAttempts.filter((a) => a.userId === req.user.id);
  res.json({ attempts });
});

/* ---------------- AI CHATBOT ---------------- */

app.post('/api/chatbot', authenticate, async (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Message is required' });
  const result = await askAcademicChatbot(message);
  res.json(result);
});

/* ---------------- CAREER & PLACEMENT HUB (ALUMNI, INTERVIEWS, TIPS, PROCESS) ---------------- */

app.get('/api/alumni', authenticate, (req, res) => {
  const q = String(req.query.search || '').toLowerCase();
  const db = readDb();
  const alumni = db.alumniProfiles.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.company.toLowerCase().includes(q) ||
      a.expertise.toLowerCase().includes(q)
  );
  res.json({ alumni });
});

app.post('/api/alumni', authenticate, requireRoles('alumni', 'mentor', 'admin'), (req, res) => {
  const { batch, company, role: jobRole, expertise, guidanceNote, availableForReferrals = false } = req.body || {};
  if (!company || !jobRole || !expertise) {
    return res.status(400).json({ error: 'Company, role, and expertise are required' });
  }
  const db = readDb();
  const profile = {
    id: `al-${Date.now()}`,
    name: req.user.name,
    batch: (batch || 'CDAC Alumni').trim(),
    company: company.trim(),
    role: jobRole.trim(),
    expertise: expertise.trim(),
    guidanceNote: (guidanceNote || '').trim(),
    availableForReferrals: Boolean(availableForReferrals),
    contactHint: req.user.email,
  };
  db.alumniProfiles.unshift(profile);
  writeDb(db);
  res.status(201).json({ profile });
});

app.get('/api/interviews', authenticate, (req, res) => {
  const q = String(req.query.search || '').toLowerCase();
  const db = readDb();
  const experiences = db.interviewExperiences.filter(
    (item) =>
      !q ||
      item.company.toLowerCase().includes(q) ||
      item.jobRole.toLowerCase().includes(q) ||
      item.questionsAsked.toLowerCase().includes(q)
  );
  res.json({ experiences });
});

app.post('/api/interviews', authenticate, (req, res) => {
  const { company, jobRole, batch = 'PG-DAC', difficulty = 'Medium', outcome = 'Selected', rounds, questionsAsked, tips = '' } = req.body || {};
  if (!company || !jobRole || !rounds || !questionsAsked) {
    return res.status(400).json({ error: 'Company, role, rounds, and questions asked are required' });
  }
  const db = readDb();
  const experience = {
    id: `int-${Date.now()}`,
    company: company.trim(),
    jobRole: jobRole.trim(),
    batch: batch.trim(),
    difficulty,
    outcome,
    rounds: rounds.trim(),
    questionsAsked: questionsAsked.trim(),
    tips: tips.trim(),
    authorName: req.user.name,
    authorRole: req.user.role,
    createdAt: new Date().toISOString(),
    comments: [],
  };
  db.interviewExperiences.unshift(experience);
  writeDb(db);
  res.status(201).json({ experience });
});

app.post('/api/interviews/:id/comments', authenticate, (req, res) => {
  const { body } = req.body || {};
  if (!body) return res.status(400).json({ error: 'Comment text is required' });
  const db = readDb();
  const exp = db.interviewExperiences.find((item) => item.id === req.params.id);
  if (!exp) return res.status(404).json({ error: 'Interview experience not found' });

  const comment = {
    id: `ic-${Date.now()}`,
    authorName: req.user.name,
    authorRole: req.user.role,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
  exp.comments.push(comment);
  writeDb(db);
  res.status(201).json({ comment });
});

app.get('/api/interview-tips', authenticate, (req, res) => {
  const category = String(req.query.category || 'All');
  const db = readDb();
  const tips =
    category === 'All'
      ? db.interviewTips
      : db.interviewTips.filter((t) => t.category === category);
  const categories = ['All', ...new Set(db.interviewTips.map((t) => t.category))];
  res.json({ tips, categories });
});

app.post('/api/interview-tips', authenticate, requireRoles('alumni', 'mentor', 'admin'), (req, res) => {
  const { category = 'Core Tech', title, content } = req.body || {};
  if (!title || !content) {
    return res.status(400).json({ error: 'Tip title and content are required' });
  }
  const db = readDb();
  const tip = {
    id: `tip-${Date.now()}`,
    category: category.trim(),
    title: title.trim(),
    content: content.trim(),
    authorName: req.user.name,
  };
  db.interviewTips.unshift(tip);
  writeDb(db);
  res.status(201).json({ tip });
});

app.get('/api/placement-process', authenticate, (_req, res) => {
  const db = readDb();
  res.json({ steps: db.placementProcess || [] });
});

app.post('/api/placement-process', authenticate, requireRoles('admin'), (req, res) => {
  const { title, description } = req.body || {};
  if (!title || !description) {
    return res.status(400).json({ error: 'Step title and description are required' });
  }
  const db = readDb();
  if (!Array.isArray(db.placementProcess)) db.placementProcess = [];
  const nextStep = db.placementProcess.length > 0
    ? Math.max(...db.placementProcess.map((s) => s.step)) + 1
    : 1;
  const item = { step: nextStep, title: title.trim(), description: description.trim() };
  db.placementProcess.push(item);
  logAudit(db, req.user, 'PLACEMENT_STEP_ADDED', item.title);
  writeDb(db);
  res.status(201).json({ step: item });
});

app.delete('/api/placement-process/:step', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const stepNum = Number(req.params.step);
  const idx = (db.placementProcess || []).findIndex((s) => s.step === stepNum);
  if (idx === -1) return res.status(404).json({ error: 'Placement step not found' });
  const [removed] = db.placementProcess.splice(idx, 1);
  logAudit(db, req.user, 'PLACEMENT_STEP_DELETED', removed.title);
  writeDb(db);
  res.json({ message: 'Placement step deleted' });
});

app.delete('/api/interviews/:id', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const idx = (db.interviewExperiences || []).findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Interview experience not found' });
  const [removed] = db.interviewExperiences.splice(idx, 1);
  logAudit(db, req.user, 'INTERVIEW_DELETED', `${removed.company} - ${removed.jobRole}`);
  writeDb(db);
  res.json({ message: 'Interview experience deleted' });
});

app.delete('/api/cmce/questions/:id', authenticate, requireRoles('admin'), (req, res) => {
  const db = readDb();
  const idx = (db.cmceQuestions || []).findIndex((q) => q.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Question not found' });
  const [removed] = db.cmceQuestions.splice(idx, 1);
  logAudit(db, req.user, 'CMCE_QUESTION_DELETED', removed.question.slice(0, 60));
  writeDb(db);
  res.json({ message: 'Question deleted' });
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Request failed' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`EduBridge API running on http://0.0.0.0:${PORT}`);
});
