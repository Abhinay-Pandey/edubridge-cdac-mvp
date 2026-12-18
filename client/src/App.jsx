import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Lightbulb,
  LogOut,
  MessageSquare,
  Shield,
  ThumbsUp,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { apiFetch, getToken, setToken } from './api';

const DEMO_ACCOUNTS = [
  { label: 'Demo Student', email: 'student@edubridge.in', password: 'Password@123' },
  { label: 'Demo Mentor', email: 'mentor@edubridge.in', password: 'Password@123' },
  { label: 'Demo Alumni', email: 'alumni@edubridge.in', password: 'Password@123' },
  { label: 'Demo Admin', email: 'admin@edubridge.in', password: 'Password@123' },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [forumDraft, setForumDraft] = useState(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setChecking(false);
      return;
    }
    apiFetch('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setTab('dashboard');
  };

  if (checking) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading EduBridge...</div>;
  }

  if (!user) {
    return <AuthScreen onLogin={(u) => setUser(u)} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'resources', label: 'Resource Bank (PDF)', icon: FileText },
    { id: 'forum', label: 'Discussion Forum', icon: MessageSquare },
    { id: 'ccat', label: 'C-CAT AI MCQs', icon: Brain },
    { id: 'cmce', label: 'CMCE / CCEE Prep', icon: ClipboardCheck },
    { id: 'chatbot', label: 'AI Chatbot', icon: Bot },
    { id: 'alumni', label: 'Alumni Support', icon: GraduationCap },
    { id: 'interviews', label: 'Interview Experiences & Forum', icon: Briefcase },
    { id: 'placement', label: 'Interview Tips & Placement', icon: Lightbulb },
  ];

  if (user.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: Users });
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div style={{ padding: '0 8px 18px', borderBottom: '1px solid #1e293b', marginBottom: 14 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa' }}>EduBridge</div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>CDAC Mentorship & Prep</div>
        </div>

        <div style={{ flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ borderTop: '1px solid #1e293b', paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
          <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 10 }}>
            Role: {user.role}
          </div>
          <button className="nav-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <h2 style={{ margin: 0 }}>{navItems.find((n) => n.id === tab)?.label}</h2>
            <span className="muted">Signed in as {user.email}</span>
          </div>
          <span className={`badge ${user.role === 'admin' ? 'badge-amber' : user.role === 'mentor' ? 'badge-green' : ''}`}>
            {user.role.toUpperCase()} ACCESS
          </span>
        </div>

        {tab === 'dashboard' && <DashboardView user={user} onNavigate={setTab} />}
        {tab === 'resources' && <ResourceBankView user={user} />}
        {tab === 'forum' && (
          <ForumView user={user} draft={forumDraft} onClearDraft={() => setForumDraft(null)} />
        )}
        {tab === 'ccat' && <CcatPrepView />}
        {tab === 'cmce' && <CmcePrepView user={user} />}
        {tab === 'chatbot' && (
          <ChatbotView
            onEscalateToForum={(questionText) => {
              setForumDraft({ title: questionText.slice(0, 100), body: questionText, tags: 'AI Doubt' });
              setTab('forum');
            }}
          />
        )}
        {tab === 'alumni' && <AlumniSupportView user={user} />}
        {tab === 'interviews' && <InterviewHubView user={user} />}
        {tab === 'placement' && <PlacementAndTipsView user={user} />}
        {tab === 'admin' && user.role === 'admin' && <AdminView />}
      </main>
    </div>
  );
}

/* ---------------- AUTH SCREEN ---------------- */

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' ? { email, password } : { name, email, password, role };
      const res = await apiFetch(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      if (res.pendingApproval) {
        setInfo(res.message);
        setMode('login');
        return;
      }
      setToken(res.token);
      onLogin(res.user);
    } catch (err) {
      setError(err.message);
    }
  };

  const quickLogin = async (demo) => {
    setError('');
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: demo.email, password: demo.password }),
      });
      setToken(res.token);
      onLogin(res.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1 className="brand-title">EduBridge MVP</h1>
        <p className="muted" style={{ marginTop: 0, marginBottom: 18 }}>
          Role-Based Academic Mentorship, Assessment & Career Readiness Platform
        </p>

        {error && <div className="error-banner">{error}</div>}
        {info && <div className="card" style={{ background: '#dcfce7', color: '#166534' }}>{info}</div>}

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label className="muted">Full Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </>
          )}
          <label className="muted">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label className="muted">Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          {mode === 'register' && (
            <>
              <label className="muted">Select Role</label>
              <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student / Aspirant</option>
                <option value="mentor">Mentor (Requires Admin Approval)</option>
                <option value="alumni">Alumni (Requires Admin Approval)</option>
              </select>
            </>
          )}

          <button className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button
            className="btn-outline btn-sm"
            style={{ border: 'none', color: '#2563eb', cursor: 'pointer', background: 'transparent' }}
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'New user? Register here' : 'Already have an account? Sign in'}
          </button>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', marginTop: 16, paddingTop: 14 }}>
          <div className="muted" style={{ marginBottom: 8 }}>Quick Demo Login (RBAC Test):</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {DEMO_ACCOUNTS.map((d) => (
              <button key={d.email} type="button" className="btn btn-outline btn-sm" onClick={() => quickLogin(d)}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */

function DashboardView({ user, onNavigate }) {
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    apiFetch('/api/attempts').then((d) => setAttempts(d.attempts || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Welcome, {user.name}</h3>
        <p className="muted" style={{ marginBottom: 14 }}>
          Your active role is <strong>{user.role.toUpperCase()}</strong>. Use the shortcuts below to access EduBridge modules.
        </p>
        <div className="grid-3">
          <button className="btn btn-outline" onClick={() => onNavigate('resources')}>
            <BookOpen size={16} /> PDF Resource Bank
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('forum')}>
            <MessageSquare size={16} /> Discussion Forum
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('ccat')}>
            <Brain size={16} /> C-CAT AI MCQs
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('cmce')}>
            <ClipboardCheck size={16} /> CMCE / CCEE Tests
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('chatbot')}>
            <Bot size={16} /> AI Study Chatbot
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('alumni')}>
            <GraduationCap size={16} /> Alumni Support
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('interviews')}>
            <Briefcase size={16} /> Interview Experiences
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('placement')}>
            <Lightbulb size={16} /> Tips & Placement Process
          </button>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>Your Recent Assessment Attempts</h4>
        {attempts.length === 0 ? (
          <p className="muted">No tests attempted yet. Try C-CAT AI MCQs or CMCE / CCEE Prep!</p>
        ) : (
          attempts.slice(0, 5).map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <span>
                <strong>{a.examType}</strong> — {a.module}
              </span>
              <span className={`badge ${a.percentage >= 60 ? 'badge-green' : 'badge-amber'}`}>
                {a.score}/{a.total} ({a.percentage}%)
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- RESOURCE BANK (PDF UPLOAD & DOWNLOAD) ---------------- */

function ResourceBankView({ user }) {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [title, setTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('C-CAT');
  const [examType, setExamType] = useState('C-CAT');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const canManage = user.role === 'mentor' || user.role === 'admin';

  const load = () => {
    const params = new URLSearchParams({ search, subject });
    apiFetch(`/api/resources?${params}`).then((d) => setResources(d.resources || []));
  };

  useEffect(() => {
    load();
  }, [search, subject]);

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) return setError('Please select a PDF file.');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('subject', uploadSubject);
    fd.append('examType', examType);
    fd.append('description', description);

    try {
      await apiFetch('/api/resources', { method: 'POST', body: fd });
      setTitle('');
      setDescription('');
      setFile(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/resources/${id}`, { method: 'DELETE' });
    load();
  };

  const token = getToken();

  return (
    <div>
      {canManage && (
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Upload Study PDF (Mentor / Admin Only)</h4>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleUpload} className="grid-2">
            <div>
              <label className="muted">Title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <label className="muted">Subject / Module</label>
              <select className="select" value={uploadSubject} onChange={(e) => setUploadSubject(e.target.value)}>
                <option>C-CAT</option>
                <option>Core Java</option>
                <option>DSA</option>
                <option>Operating Systems</option>
                <option>DBMS</option>
                <option>Web Technologies</option>
              </select>
            </div>
            <div>
              <label className="muted">Exam Category</label>
              <select className="select" value={examType} onChange={(e) => setExamType(e.target.value)}>
                <option>C-CAT</option>
                <option>CMCE / CCEE</option>
                <option>General</option>
              </select>
              <label className="muted">PDF File</label>
              <input
                className="input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="muted">Short Description</label>
              <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
              <button className="btn">
                <Upload size={15} /> Upload PDF
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="grid-2" style={{ marginBottom: 14 }}>
          <input
            className="input"
            placeholder="Search PDFs by title or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ margin: 0 }}
          />
          <select className="select" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ margin: 0 }}>
            <option>All</option>
            <option>C-CAT</option>
            <option>Core Java</option>
            <option>DSA</option>
            <option>Operating Systems</option>
            <option>DBMS</option>
          </select>
        </div>

        {resources.map((r) => (
          <div
            key={r.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid #f1f5f9',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{r.title}</div>
              <div className="muted">{r.description}</div>
              <div style={{ marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge">{r.subject}</span>
                <span className="badge badge-green">{r.examType}</span>
                <span className="muted">By {r.uploadedBy} • {r.downloads} downloads</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a
                className="btn btn-outline btn-sm"
                href={`/api/resources/${r.id}/download?preview=1&token=${encodeURIComponent(token)}`}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Eye size={14} /> Preview
              </a>
              <a
                className="btn btn-sm"
                href={`/api/resources/${r.id}/download?token=${encodeURIComponent(token)}`}
                style={{ textDecoration: 'none' }}
              >
                <Download size={14} /> Download
              </a>
              {canManage && (
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- DISCUSSION FORUM ---------------- */

function ForumView({ user, draft, onClearDraft }) {
  const [threads, setThreads] = useState([]);
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState(draft?.title || '');
  const [body, setBody] = useState(draft?.body || '');
  const [tags, setTags] = useState(draft?.tags || 'C-CAT, Core Java');
  const [replyMap, setReplyMap] = useState({});

  const load = () => {
    const params = new URLSearchParams({ search });
    apiFetch(`/api/forum?${params}`).then((d) => setThreads(d.threads || []));
  };

  useEffect(() => {
    load();
  }, [search]);

  useEffect(() => {
    if (draft) {
      setTitle(draft.title);
      setBody(draft.body);
      setTags(draft.tags);
      onClearDraft();
    }
  }, [draft, onClearDraft]);

  const createThread = async (e) => {
    e.preventDefault();
    await apiFetch('/api/forum', {
      method: 'POST',
      body: JSON.stringify({ title, body, tags }),
    });
    setTitle('');
    setBody('');
    load();
  };

  const postReply = async (threadId) => {
    const text = replyMap[threadId];
    if (!text?.trim()) return;
    await apiFetch(`/api/forum/${threadId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ body: text }),
    });
    setReplyMap((prev) => ({ ...prev, [threadId]: '' }));
    load();
  };

  const toggleUpvote = async (threadId) => {
    await apiFetch(`/api/forum/${threadId}/upvote`, { method: 'POST' });
    load();
  };

  const toggleVerify = async (threadId, replyId) => {
    await apiFetch(`/api/forum/${threadId}/replies/${replyId}/verify`, { method: 'PATCH' });
    load();
  };

  const togglePin = async (threadId) => {
    await apiFetch(`/api/forum/${threadId}/pin`, { method: 'PATCH' });
    load();
  };

  const deleteThread = async (threadId) => {
    await apiFetch(`/api/forum/${threadId}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="card">
        <h4 style={{ marginTop: 0 }}>Ask a Doubt / Start Discussion</h4>
        <form onSubmit={createThread}>
          <input
            className="input"
            placeholder="Question title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            className="textarea"
            rows={3}
            placeholder="Describe your doubt in detail..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Tags (comma separated, e.g., C-CAT, DSA)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <button className="btn">Post Question</button>
        </form>
      </div>

      <div className="card">
        <input
          className="input"
          placeholder="Search forum discussions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {threads.map((t) => (
        <div key={t.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {t.pinned && <span className="badge badge-amber">PINNED</span>}
              <h4 style={{ margin: 0 }}>{t.title}</h4>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-outline btn-sm" onClick={() => toggleUpvote(t.id)}>
                <ThumbsUp size={13} /> {t.upvotes.length}
              </button>
              {user.role === 'admin' && (
                <>
                  <button className="btn btn-outline btn-sm" onClick={() => togglePin(t.id)}>
                    {t.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteThread(t.id)}>
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>
          </div>
          <p style={{ margin: '4px 0 10px', fontSize: 14 }}>{t.body}</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {t.tags.map((tag) => (
              <span key={tag} className="badge">{tag}</span>
            ))}
            <span className="muted">Posted by {t.authorName} ({t.authorRole})</span>
          </div>

          <div style={{ paddingLeft: 14, borderLeft: '2px solid #e2e8f0' }}>
            {t.replies.map((r) => (
              <div key={r.id} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 13.5 }}>{r.body}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
                  <span className="muted">{r.authorName} ({r.authorRole})</span>
                  {r.verified && (
                    <span className="badge badge-green">
                      <CheckCircle2 size={12} /> Verified by Mentor
                    </span>
                  )}
                  {(user.role === 'mentor' || user.role === 'admin') && (
                    <button className="btn btn-outline btn-sm" onClick={() => toggleVerify(t.id, r.id)}>
                      {r.verified ? 'Unverify' : 'Verify Answer'}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                className="input"
                style={{ margin: 0 }}
                placeholder="Write a reply..."
                value={replyMap[t.id] || ''}
                onChange={(e) => setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))}
              />
              <button className="btn btn-sm" onClick={() => postReply(t.id)}>Reply</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- C-CAT AI-GENERATED MCQs ---------------- */

function CcatPrepView() {
  const [topic, setTopic] = useState('Section B - C Programming & DSA');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    try {
      const res = await apiFetch('/api/ccat/generate', {
        method: 'POST',
        body: JSON.stringify({ topic, difficulty, count: 5 }),
      });
      setQuestions(res.questions || []);
      setSource(res.source || '');
    } finally {
      setLoading(false);
    }
  };

  const score = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const submitQuiz = async () => {
    setSubmitted(true);
    await apiFetch('/api/attempts', {
      method: 'POST',
      body: JSON.stringify({
        examType: 'C-CAT AI Prep',
        module: topic,
        score,
        total: questions.length,
      }),
    }).catch(() => {});
  };

  return (
    <div>
      <div className="card">
        <h4 style={{ marginTop: 0 }}>Generate AI Practice MCQs for C-CAT</h4>
        <div className="grid-3">
          <select className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>Section A - Aptitude & Reasoning</option>
            <option>Section B - C Programming & DSA</option>
            <option>Section B - Operating Systems & Networking</option>
          </select>
          <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <button className="btn" onClick={generate} disabled={loading}>
            <Brain size={16} /> {loading ? 'Generating...' : 'Generate 5 AI MCQs'}
          </button>
        </div>
        {source && <div className="muted">Generator Engine: {source}</div>}
      </div>

      {questions.length > 0 && (
        <div className="card">
          {questions.map((q, idx) => (
            <div key={idx} style={{ marginBottom: 18 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>
                Q{idx + 1}. {q.question}
              </div>
              {q.options.map((opt, oIdx) => {
                let cls = 'option-btn';
                if (submitted) {
                  if (oIdx === q.correctIndex) cls += ' correct';
                  else if (answers[idx] === oIdx) cls += ' wrong';
                } else if (answers[idx] === oIdx) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={oIdx}
                    className={cls}
                    disabled={submitted}
                    onClick={() => setAnswers((p) => ({ ...p, [idx]: oIdx }))}
                  >
                    {opt}
                  </button>
                );
              })}
              {submitted && (
                <div className="muted" style={{ background: '#f8fafc', padding: 8, borderRadius: 6 }}>
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}

          {!submitted ? (
            <button className="btn" onClick={submitQuiz}>Submit C-CAT Quiz</button>
          ) : (
            <div className="badge badge-green" style={{ fontSize: 14, padding: '8px 14px' }}>
              Score: {score} / {questions.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- CMCE / CCEE PREP MCQs ---------------- */

function CmcePrepView({ user }) {
  const [modules, setModules] = useState(['All']);
  const [selectedModule, setSelectedModule] = useState('All');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [newQ, setNewQ] = useState({
    module: 'Core Java',
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: '',
  });

  const loadQuestions = (mod = selectedModule) => {
    apiFetch(`/api/cmce/questions?module=${encodeURIComponent(mod)}`).then((d) => {
      setQuestions(d.questions || []);
      setModules(d.modules || ['All']);
      setAnswers({});
      setSubmitted(false);
      setSecondsLeft((d.questions?.length || 0) * 60);
    });
  };

  useEffect(() => {
    loadQuestions('All');
  }, []);

  useEffect(() => {
    if (submitted || secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [submitted, secondsLeft]);

  const score = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const submitTest = async () => {
    setSubmitted(true);
    await apiFetch('/api/attempts', {
      method: 'POST',
      body: JSON.stringify({
        examType: 'CMCE / CCEE',
        module: selectedModule,
        score,
        total: questions.length,
      }),
    }).catch(() => {});
  };

  const addQuestion = async (e) => {
    e.preventDefault();
    await apiFetch('/api/cmce/questions', {
      method: 'POST',
      body: JSON.stringify({
        module: newQ.module,
        question: newQ.question,
        options: [newQ.opt0, newQ.opt1, newQ.opt2, newQ.opt3],
        correctIndex: Number(newQ.correctIndex),
        explanation: newQ.explanation,
      }),
    });
    setNewQ({ ...newQ, question: '', opt0: '', opt1: '', opt2: '', opt3: '', explanation: '' });
    loadQuestions(selectedModule);
  };

  const deleteQuestion = async (id) => {
    await apiFetch(`/api/cmce/questions/${id}`, { method: 'DELETE' });
    loadQuestions(selectedModule);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="muted">Module:</span>
          <select
            className="select"
            style={{ width: 220, margin: 0 }}
            value={selectedModule}
            onChange={(e) => {
              setSelectedModule(e.target.value);
              loadQuestions(e.target.value);
            }}
          >
            {modules.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <span className="badge badge-amber">Timer: {mins}:{secs}</span>
      </div>

      <div className="card">
        {questions.map((q, idx) => (
          <div key={q.id} style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>
                Q{idx + 1}. [{q.module}] {q.question}
              </div>
              {user.role === 'admin' && (
                <button className="btn btn-danger btn-sm" onClick={() => deleteQuestion(q.id)} title="Admin: Delete Question">
                  <Trash2 size={13} />
                </button>
              )}
            </div>
            {q.options.map((opt, oIdx) => {
              let cls = 'option-btn';
              if (submitted) {
                if (oIdx === q.correctIndex) cls += ' correct';
                else if (answers[idx] === oIdx) cls += ' wrong';
              } else if (answers[idx] === oIdx) {
                cls += ' selected';
              }
              return (
                <button
                  key={oIdx}
                  className={cls}
                  disabled={submitted}
                  onClick={() => setAnswers((p) => ({ ...p, [idx]: oIdx }))}
                >
                  {opt}
                </button>
              );
            })}
            {submitted && q.explanation && (
              <div className="muted" style={{ background: '#f8fafc', padding: 8, borderRadius: 6 }}>
                <strong>Explanation:</strong> {q.explanation}
              </div>
            )}
          </div>
        ))}

        {!submitted ? (
          <button className="btn" onClick={submitTest}>Submit CMCE / CCEE Test</button>
        ) : (
          <div className="badge badge-green" style={{ fontSize: 14, padding: '8px 14px' }}>
            Final Score: {score} / {questions.length}
          </div>
        )}
      </div>

      {(user.role === 'mentor' || user.role === 'admin') && (
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Add CMCE / CCEE Question (Mentor / Admin)</h4>
          <form onSubmit={addQuestion}>
            <input className="input" placeholder="Module (e.g., Core Java, DBMS)" value={newQ.module} onChange={(e) => setNewQ({ ...newQ, module: e.target.value })} required />
            <input className="input" placeholder="Question text" value={newQ.question} onChange={(e) => setNewQ({ ...newQ, question: e.target.value })} required />
            <div className="grid-2">
              <input className="input" placeholder="Option 1" value={newQ.opt0} onChange={(e) => setNewQ({ ...newQ, opt0: e.target.value })} required />
              <input className="input" placeholder="Option 2" value={newQ.opt1} onChange={(e) => setNewQ({ ...newQ, opt1: e.target.value })} required />
              <input className="input" placeholder="Option 3" value={newQ.opt2} onChange={(e) => setNewQ({ ...newQ, opt2: e.target.value })} required />
              <input className="input" placeholder="Option 4" value={newQ.opt3} onChange={(e) => setNewQ({ ...newQ, opt3: e.target.value })} required />
            </div>
            <select className="select" value={newQ.correctIndex} onChange={(e) => setNewQ({ ...newQ, correctIndex: e.target.value })}>
              <option value={0}>Correct: Option 1</option>
              <option value={1}>Correct: Option 2</option>
              <option value={2}>Correct: Option 3</option>
              <option value={3}>Correct: Option 4</option>
            </select>
            <input className="input" placeholder="Explanation" value={newQ.explanation} onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })} />
            <button className="btn">Add Question</button>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------------- AI CHATBOT ---------------- */

function ChatbotView({ onEscalateToForum }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am EduBridge AI. Ask me anything about C-CAT, CMCE / CCEE, Java, DSA, or Operating Systems.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((m) => [...m, { sender: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/chatbot', {
        method: 'POST',
        body: JSON.stringify({ message: userMsg }),
      });
      setMessages((m) => [...m, { sender: 'bot', text: res.reply, question: userMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="chat-box">
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.sender === 'user' ? 'chat-user' : 'chat-bot'}`}>
            <div>{m.text}</div>
            {m.sender === 'bot' && m.question && (
              <button
                className="btn btn-outline btn-sm"
                style={{ marginTop: 8 }}
                onClick={() => onEscalateToForum(m.question)}
              >
                Post Doubt to Forum
              </button>
            )}
          </div>
        ))}
        {loading && <div className="muted">EduBridge AI is thinking...</div>}
      </div>

      <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
        <input
          className="input"
          style={{ margin: 0 }}
          placeholder="Ask a doubt (e.g., Explain HashMap vs ConcurrentHashMap or C-CAT pattern)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn" disabled={loading}>Send</button>
      </form>
    </div>
  );
}

/* ---------------- ADMIN PANEL ---------------- */

function AdminView() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [logs, setLogs] = useState([]);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('Password@123');
  const [newRole, setNewRole] = useState('mentor');
  const [error, setError] = useState('');

  const load = () => {
    apiFetch('/api/admin/users').then((d) => {
      setUsers(d.users || []);
      setStats(d.stats || {});
    });
    apiFetch('/api/admin/audit-logs').then((d) => setLogs(d.logs || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ name: newName, email: newEmail, password: newPassword, role: newRole }),
      });
      setNewName('');
      setNewEmail('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleApprove = async (id, current) => {
    await apiFetch(`/api/admin/users/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ approved: !current }),
    });
    load();
  };

  const changeRole = async (id, role) => {
    await apiFetch(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    load();
  };

  const deleteUser = async (id) => {
    await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="card"><strong>Total Users:</strong> {stats.totalUsers ?? 0} <span className="muted">({stats.pendingApprovals ?? 0} pending)</span></div>
        <div className="card"><strong>PDFs / Threads:</strong> {stats.totalResources ?? 0} / {stats.totalThreads ?? 0}</div>
        <div className="card"><strong>AI Engine:</strong> <span className="badge badge-green">{stats.aiEngine || 'Active'}</span></div>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>Create User Directly (Admin Exclusive)</h4>
        {error && <div className="error-banner">{error}</div>}
        <form onSubmit={createUser} className="grid-2">
          <input className="input" placeholder="Full Name" value={newName} onChange={(e) => setNewName(e.target.value)} required />
          <input className="input" type="email" placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
          <input className="input" placeholder="Initial Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <select className="select" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
            <option value="mentor">Mentor</option>
            <option value="alumni">Alumni</option>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="btn">Create Pre-Approved Account</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>User, Role & Approval Governance</h4>
        {users.map((u) => (
          <div
            key={u.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: '1px solid #f1f5f9',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong>{u.name}</strong> <span className="muted">({u.email})</span>
              <div style={{ marginTop: 4 }}>
                <span className="badge">{u.role}</span>{' '}
                <span className={`badge ${u.approved ? 'badge-green' : 'badge-amber'}`}>
                  {u.approved ? 'Approved' : 'Pending Approval'}
                </span>
              </div>
            </div>
            {u.role !== 'admin' && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  className="select"
                  style={{ width: 120, margin: 0, padding: '5px 8px', fontSize: 12.5 }}
                  value={u.role}
                  onChange={(e) => changeRole(u.id, e.target.value)}
                >
                  <option value="student">student</option>
                  <option value="mentor">mentor</option>
                  <option value="alumni">alumni</option>
                </select>
                <button className="btn btn-outline btn-sm" onClick={() => toggleApprove(u.id, u.approved)}>
                  {u.approved ? 'Revoke' : 'Approve'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>Admin Audit Logs</h4>
        {logs.length === 0 ? (
          <p className="muted">No governance actions recorded yet.</p>
        ) : (
          logs.slice(0, 15).map((l) => (
            <div key={l.id} style={{ padding: '7px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
              <span className="badge">{l.action}</span>{' '}
              <strong>{l.target}</strong>{' '}
              <span className="muted">— by {l.actorName} ({new Date(l.createdAt).toLocaleString()})</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- ALUMNI SUPPORT ---------------- */

function AlumniSupportView({ user }) {
  const [alumni, setAlumni] = useState([]);
  const [search, setSearch] = useState('');
  const [batch, setBatch] = useState('PG-DAC 2025');
  const [company, setCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [expertise, setExpertise] = useState('');
  const [guidanceNote, setGuidanceNote] = useState('');
  const [availableForReferrals, setAvailableForReferrals] = useState(true);

  const canPublish = ['alumni', 'mentor', 'admin'].includes(user.role);

  const load = () => {
    apiFetch(`/api/alumni?search=${encodeURIComponent(search)}`).then((d) => setAlumni(d.alumni || []));
  };

  useEffect(() => {
    load();
  }, [search]);

  const addProfile = async (e) => {
    e.preventDefault();
    await apiFetch('/api/alumni', {
      method: 'POST',
      body: JSON.stringify({ batch, company, role: jobRole, expertise, guidanceNote, availableForReferrals }),
    });
    setCompany('');
    setJobRole('');
    setExpertise('');
    setGuidanceNote('');
    load();
  };

  return (
    <div>
      {canPublish && (
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Add / Update Alumni Mentorship Profile</h4>
          <form onSubmit={addProfile} className="grid-2">
            <input className="input" placeholder="Batch (e.g., PG-DAC Feb 2025)" value={batch} onChange={(e) => setBatch(e.target.value)} required />
            <input className="input" placeholder="Current Company" value={company} onChange={(e) => setCompany(e.target.value)} required />
            <input className="input" placeholder="Job Role" value={jobRole} onChange={(e) => setJobRole(e.target.value)} required />
            <input className="input" placeholder="Expertise (e.g., Java, Spring Boot, DSA)" value={expertise} onChange={(e) => setExpertise(e.target.value)} required />
            <input className="input" style={{ gridColumn: '1 / -1' }} placeholder="How can you help students?" value={guidanceNote} onChange={(e) => setGuidanceNote(e.target.value)} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
              <input type="checkbox" checked={availableForReferrals} onChange={(e) => setAvailableForReferrals(e.target.checked)} />
              Open for Resume Reviews / Referral Guidance
            </label>
            <div style={{ textAlign: 'right' }}>
              <button className="btn">Publish Alumni Profile</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <input
          className="input"
          style={{ margin: 0 }}
          placeholder="Search alumni by name, company, or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid-2">
        {alumni.map((a) => (
          <div key={a.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
              <div>
                <h4 style={{ margin: '0 0 4px' }}>{a.name}</h4>
                <div className="muted">{a.role} at <strong>{a.company}</strong> • {a.batch}</div>
              </div>
              {a.availableForReferrals && <span className="badge badge-green">Mentoring Open</span>}
            </div>
            <div style={{ marginTop: 10 }}>
              <span className="badge">{a.expertise}</span>
            </div>
            <p style={{ fontSize: 13.5, margin: '10px 0 8px' }}>{a.guidanceNote}</p>
            <div className="muted">Contact: {a.contactHint}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- INTERVIEW EXPERIENCES & FORUM DISCUSSION ---------------- */

function InterviewHubView({ user }) {
  const [experiences, setExperiences] = useState([]);
  const [search, setSearch] = useState('');
  const [company, setCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [batch, setBatch] = useState('PG-DAC 2025');
  const [difficulty, setDifficulty] = useState('Medium');
  const [outcome, setOutcome] = useState('Selected');
  const [rounds, setRounds] = useState('');
  const [questionsAsked, setQuestionsAsked] = useState('');
  const [tips, setTips] = useState('');
  const [commentMap, setCommentMap] = useState({});

  const load = () => {
    apiFetch(`/api/interviews?search=${encodeURIComponent(search)}`).then((d) => setExperiences(d.experiences || []));
  };

  useEffect(() => {
    load();
  }, [search]);

  const submitExperience = async (e) => {
    e.preventDefault();
    await apiFetch('/api/interviews', {
      method: 'POST',
      body: JSON.stringify({ company, jobRole, batch, difficulty, outcome, rounds, questionsAsked, tips }),
    });
    setCompany('');
    setJobRole('');
    setRounds('');
    setQuestionsAsked('');
    setTips('');
    load();
  };

  const postComment = async (id) => {
    const body = commentMap[id];
    if (!body?.trim()) return;
    await apiFetch(`/api/interviews/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
    setCommentMap((p) => ({ ...p, [id]: '' }));
    load();
  };

  const deleteExperience = async (id) => {
    await apiFetch(`/api/interviews/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="card">
        <h4 style={{ marginTop: 0 }}>Share an Interview Experience</h4>
        <form onSubmit={submitExperience}>
          <div className="grid-3">
            <input className="input" placeholder="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} required />
            <input className="input" placeholder="Role (e.g., Java Developer)" value={jobRole} onChange={(e) => setJobRole(e.target.value)} required />
            <input className="input" placeholder="Batch (e.g., PG-DAC 2025)" value={batch} onChange={(e) => setBatch(e.target.value)} />
          </div>
          <div className="grid-2">
            <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
            <select className="select" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
              <option>Selected</option>
              <option>In Process</option>
              <option>Not Selected</option>
            </select>
          </div>
          <input className="input" placeholder="Interview Rounds (e.g., Aptitude -> Tech 1 -> HR)" value={rounds} onChange={(e) => setRounds(e.target.value)} required />
          <textarea className="textarea" rows={2} placeholder="Key Questions Asked..." value={questionsAsked} onChange={(e) => setQuestionsAsked(e.target.value)} required />
          <input className="input" placeholder="Tips for Juniors (optional)" value={tips} onChange={(e) => setTips(e.target.value)} />
          <button className="btn">Publish Experience</button>
        </form>
      </div>

      <div className="card">
        <input
          className="input"
          style={{ margin: 0 }}
          placeholder="Search experiences by company, role, or question..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {experiences.map((exp) => (
        <div key={exp.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h4 style={{ margin: '0 0 4px' }}>{exp.company} — {exp.jobRole}</h4>
              <span className="muted">Shared by {exp.authorName} ({exp.authorRole}) • {exp.batch}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span className="badge">{exp.difficulty}</span>
              <span className={`badge ${exp.outcome === 'Selected' ? 'badge-green' : 'badge-amber'}`}>{exp.outcome}</span>
              {user.role === 'admin' && (
                <button className="btn btn-danger btn-sm" onClick={() => deleteExperience(exp.id)} title="Admin: Delete Experience">
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          <p style={{ fontSize: 13.5, margin: '10px 0 6px' }}><strong>Rounds:</strong> {exp.rounds}</p>
          <p style={{ fontSize: 13.5, margin: '6px 0' }}><strong>Questions Asked:</strong> {exp.questionsAsked}</p>
          {exp.tips && <p style={{ fontSize: 13.5, margin: '6px 0' }}><strong>Candidate Tip:</strong> {exp.tips}</p>}

          <div style={{ marginTop: 12, paddingLeft: 14, borderLeft: '2px solid #e2e8f0' }}>
            <div className="muted" style={{ marginBottom: 6 }}>Interview Forum Discussion ({exp.comments.length})</div>
            {exp.comments.map((c) => (
              <div key={c.id} style={{ marginBottom: 8, fontSize: 13.5 }}>
                <strong>{c.authorName}</strong> <span className="muted">({c.authorRole}):</span> {c.body}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                className="input"
                style={{ margin: 0 }}
                placeholder="Ask a follow-up question on this interview..."
                value={commentMap[exp.id] || ''}
                onChange={(e) => setCommentMap((p) => ({ ...p, [exp.id]: e.target.value }))}
              />
              <button className="btn btn-sm" onClick={() => postComment(exp.id)}>Discuss</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- INTERVIEW TIPS & PLACEMENT PROCESS ---------------- */

function PlacementAndTipsView({ user }) {
  const [steps, setSteps] = useState([]);
  const [tips, setTips] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [category, setCategory] = useState('All');
  const [newCategory, setNewCategory] = useState('Core Tech');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [stepTitle, setStepTitle] = useState('');
  const [stepDesc, setStepDesc] = useState('');

  const canAddTip = ['alumni', 'mentor', 'admin'].includes(user.role);

  const loadTips = (cat = category) => {
    apiFetch(`/api/interview-tips?category=${encodeURIComponent(cat)}`).then((d) => {
      setTips(d.tips || []);
      setCategories(d.categories || ['All']);
    });
  };

  const loadProcess = () => {
    apiFetch('/api/placement-process').then((d) => setSteps(d.steps || []));
  };

  useEffect(() => {
    loadProcess();
    loadTips('All');
  }, []);

  const addPlacementStep = async (e) => {
    e.preventDefault();
    await apiFetch('/api/placement-process', {
      method: 'POST',
      body: JSON.stringify({ title: stepTitle, description: stepDesc }),
    });
    setStepTitle('');
    setStepDesc('');
    loadProcess();
  };

  const deletePlacementStep = async (stepNum) => {
    await apiFetch(`/api/placement-process/${stepNum}`, { method: 'DELETE' });
    loadProcess();
  };

  const addTip = async (e) => {
    e.preventDefault();
    await apiFetch('/api/interview-tips', {
      method: 'POST',
      body: JSON.stringify({ category: newCategory, title: newTitle, content: newContent }),
    });
    setNewTitle('');
    setNewContent('');
    loadTips(category);
  };

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>CDAC Campus Placement Process</h3>
        <div className="grid-2">
          {steps.map((s) => (
            <div key={s.step} style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="badge">Step {s.step}</span>
                {user.role === 'admin' && (
                  <button className="btn btn-danger btn-sm" onClick={() => deletePlacementStep(s.step)}>
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
              <div className="muted">{s.description}</div>
            </div>
          ))}
        </div>
        {user.role === 'admin' && (
          <form onSubmit={addPlacementStep} style={{ marginTop: 14, borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
            <div className="muted" style={{ marginBottom: 6 }}>Admin Exclusive: Add Placement Process Step</div>
            <div className="grid-2">
              <input className="input" placeholder="Step Title" value={stepTitle} onChange={(e) => setStepTitle(e.target.value)} required />
              <input className="input" placeholder="Step Description" value={stepDesc} onChange={(e) => setStepDesc(e.target.value)} required />
            </div>
            <button className="btn btn-sm">Add Placement Step</button>
          </form>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Interview Preparation Tips</h3>
          <select
            className="select"
            style={{ width: 200, margin: 0 }}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              loadTips(e.target.value);
            }}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="grid-2">
          {tips.map((t) => (
            <div key={t.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10 }}>
              <span className="badge badge-green" style={{ marginBottom: 6 }}>{t.category}</span>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{t.title}</div>
              <p style={{ fontSize: 13.5, margin: '0 0 8px' }}>{t.content}</p>
              <div className="muted">Shared by {t.authorName}</div>
            </div>
          ))}
        </div>
      </div>

      {canAddTip && (
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Add Interview Tip (Alumni / Mentor / Admin)</h4>
          <form onSubmit={addTip}>
            <select className="select" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
              <option>Resume</option>
              <option>DSA & Coding</option>
              <option>Core Tech</option>
              <option>HR & Behavioral</option>
            </select>
            <input className="input" placeholder="Tip headline" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
            <textarea className="textarea" rows={2} placeholder="Actionable advice..." value={newContent} onChange={(e) => setNewContent(e.target.value)} required />
            <button className="btn">Add Interview Tip</button>
          </form>
        </div>
      )}
    </div>
  );
}
