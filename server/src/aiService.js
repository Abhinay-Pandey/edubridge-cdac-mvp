const CCAT_QUESTION_BANK = {
  'Section A - Aptitude & Reasoning': [
    {
      question: 'A train 150 m long passes a pole in 15 seconds. What is its speed in km/hr?',
      options: ['32 km/hr', '36 km/hr', '40 km/hr', '45 km/hr'],
      correctIndex: 1,
      explanation: 'Speed = 150 / 15 = 10 m/s. Converting to km/hr: 10 * (18/5) = 36 km/hr.',
    },
    {
      question: 'If 12 workers can complete a task in 8 days, how many days will 16 workers take?',
      options: ['5 days', '6 days', '7 days', '10 days'],
      correctIndex: 1,
      explanation: 'Total work = 12 * 8 = 96 worker-days. For 16 workers: 96 / 16 = 6 days.',
    },
    {
      question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
      options: ['95', '125', '127', '131'],
      correctIndex: 2,
      explanation: 'Each term follows (previous * 2) + 1: 63 * 2 + 1 = 127.',
    },
    {
      question: 'The ratio of two numbers is 3:5 and their sum is 64. What is the larger number?',
      options: ['24', '32', '40', '48'],
      correctIndex: 2,
      explanation: '8 parts = 64 => 1 part = 8. Larger number = 5 * 8 = 40.',
    },
    {
      question: 'A shopkeeper sells an item at Rs. 450 making a 20% loss. What was the cost price?',
      options: ['Rs. 540', 'Rs. 562.50', 'Rs. 520', 'Rs. 600'],
      correctIndex: 1,
      explanation: 'CP = SP / 0.80 = 450 / 0.80 = Rs. 562.50.',
    },
  ],
  'Section B - C Programming & DSA': [
    {
      question: 'In C, what does `sizeof("CDAC")` evaluate to?',
      options: ['4', '5', '8', 'Undefined'],
      correctIndex: 1,
      explanation: 'String literals in C include the null terminator \\0, so "CDAC" occupies 5 bytes.',
    },
    {
      question: 'Which operator in C cannot be overloaded or applied to float operands?',
      options: ['+', '*', '%', '/'],
      correctIndex: 2,
      explanation: 'The modulo operator (%) in C only works on integer operands.',
    },
    {
      question: 'What is the worst-case time complexity of QuickSort?',
      options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
      correctIndex: 2,
      explanation: 'QuickSort degrades to O(n^2) when the pivot consistently produces unbalanced partitions.',
    },
    {
      question: 'Which traversal of a Binary Search Tree yields elements in sorted ascending order?',
      options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
      correctIndex: 1,
      explanation: 'Inorder traversal (Left -> Root -> Right) visits BST nodes in non-decreasing sorted order.',
    },
    {
      question: 'Which memory segment stores dynamically allocated memory via malloc() in C?',
      options: ['Stack', 'Heap', 'Data Segment', 'Code Segment'],
      correctIndex: 1,
      explanation: 'malloc() and calloc() allocate memory on the Heap at runtime.',
    },
  ],
  'Section B - Operating Systems & Networking': [
    {
      question: 'Which page replacement algorithm suffers from Belady’s Anomaly?',
      options: ['LRU', 'FIFO', 'Optimal', 'LFU'],
      correctIndex: 1,
      explanation: 'FIFO can experience more page faults when allocated more frames (Belady’s Anomaly).',
    },
    {
      question: 'Which layer of the OSI model is responsible for logical addressing and routing?',
      options: ['Data Link Layer', 'Network Layer', 'Transport Layer', 'Session Layer'],
      correctIndex: 1,
      explanation: 'The Network Layer (Layer 3) handles IP addressing and packet routing.',
    },
    {
      question: 'What is the default port number for HTTPS?',
      options: ['21', '80', '443', '8080'],
      correctIndex: 2,
      explanation: 'HTTPS uses port 443 by default (HTTP uses 80).',
    },
    {
      question: 'A binary semaphore can take which values?',
      options: ['Any integer', '0 and 1 only', 'Negative values only', '0 to 255'],
      correctIndex: 1,
      explanation: 'A binary semaphore is restricted to 0 and 1 and is commonly used for mutual exclusion.',
    },
    {
      question: 'Which protocol is connectionless and does not guarantee packet delivery?',
      options: ['TCP', 'UDP', 'FTP', 'SSH'],
      correctIndex: 1,
      explanation: 'UDP (User Datagram Protocol) is connectionless and prioritizes low overhead over reliability.',
    },
  ],
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Generate C-CAT MCQs using Gemini API if configured, otherwise use the curated C-CAT generator. */
export async function generateCcatMcqs({ topic, difficulty = 'Medium', count = 5 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const prompt = `Generate ${count} multiple-choice questions for CDAC C-CAT preparation on topic "${topic}" at "${difficulty}" difficulty.
Return ONLY valid JSON array of objects with keys: question (string), options (array of 4 strings), correctIndex (integer 0-3), explanation (string).`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );

      if (resp.ok) {
        const json = await resp.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { source: 'gemini-ai', questions: parsed.slice(0, count) };
        }
      }
    } catch {
      // Fall back to local generator below.
    }
  }

  const pool =
    CCAT_QUESTION_BANK[topic] ||
    Object.values(CCAT_QUESTION_BANK).flat();

  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));
  return {
    source: 'edubridge-ai-engine',
    questions: selected.map((q, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      ...q,
      difficulty,
      topic,
    })),
  };
}

/** Answer student doubts using Gemini API if configured, otherwise use CDAC mentor knowledge base. */
export async function askAcademicChatbot(message) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are EduBridge AI, a helpful CDAC academic mentor for C-CAT and CMCE/CCEE students. Answer concisely and clearly:\n\n${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (resp.ok) {
        const json = await resp.json();
        const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return { source: 'gemini-ai', reply };
      }
    } catch {
      // Fall back to local assistant.
    }
  }

  const lower = message.toLowerCase();
  let reply =
    'Great question! For CDAC preparation, focus on core fundamentals, practice timed MCQs in the C-CAT / CMCE-CCEE tabs, and check the Resource Bank PDFs. If you want a mentor to review this specific doubt, click "Post to Forum" below.';

  if (lower.includes('c-cat') || lower.includes('ccat')) {
    reply =
      'C-CAT consists of Section A (Aptitude, Reasoning, English), Section B (C, Data Structures, OS, Networking, OOP), and Section C (Computer Architecture & Digital Electronics). Aim for accuracy first because C-CAT has negative marking (-1 for wrong, +3 for correct). Try the "C-CAT AI Prep" tab to generate fresh topic-wise MCQs!';
  } else if (lower.includes('ccee') || lower.includes('cmce')) {
    reply =
      'CMCE / CCEE evaluates module-wise mastery across Core Java, DSA, Operating Systems, DBMS, and Web Technologies. Use the "CMCE / CCEE Prep" tab to take timed module tests and track weak areas.';
  } else if (lower.includes('hashmap') || lower.includes('java')) {
    reply =
      'In Java: HashMap is non-synchronized and permits one null key, whereas ConcurrentHashMap is thread-safe (segment/bucket-level locking) and forbids null keys/values. ArrayList is backed by a dynamic array (fast random access), while LinkedList is doubly-linked (fast insertions/deletions at ends).';
  } else if (lower.includes('deadlock') || lower.includes('os') || lower.includes('operating')) {
    reply =
      'Deadlock occurs only when all 4 Coffman conditions hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, and (4) Circular Wait. Breaking any one condition prevents deadlock.';
  } else if (lower.includes('dsa') || lower.includes('complexity') || lower.includes('sort')) {
    reply =
      'Key DSA complexities: Binary Search & Balanced BST lookup = O(log n); MergeSort = O(n log n) worst-case; QuickSort = O(n log n) average, O(n^2) worst-case; Hash Table lookup = O(1) average.';
  }

  return { source: 'edubridge-assistant', reply };
}
