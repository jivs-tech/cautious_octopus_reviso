const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Setup image upload directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Multer storage config for uploaded images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Helper to compute question accuracy statistics from SQL
const GET_QUESTIONS_WITH_STATS_QUERY = `
  SELECT 
    q.id,
    q.title,
    q.type,
    q.answer,
    q.options,
    q.emoji,
    q.image_url,
    q.created_at,
    COUNT(a.id) AS total_attempts,
    SUM(CASE WHEN a.is_correct = 1 THEN 1 ELSE 0 END) AS correct_attempts,
    CASE 
      WHEN COUNT(a.id) = 0 THEN 100
      ELSE ROUND((CAST(SUM(CASE WHEN a.is_correct = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(a.id)) * 100, 1)
    END AS accuracy_pct
  FROM questions q
  LEFT JOIN attempts a ON q.id = a.question_id
  GROUP BY q.id
  ORDER BY q.id DESC
`;

// --- API ENDPOINTS ---

// 1. Image Upload
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

// 2. Questions CRUD
app.get('/api/questions', (req, res) => {
  db.all(GET_QUESTIONS_WITH_STATS_QUERY, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const questions = rows.map(q => ({
      ...q,
      options: q.options ? JSON.parse(q.options) : []
    }));
    res.json(questions);
  });
});

app.post('/api/questions', (req, res) => {
  const { title, type, answer, options, emoji, image_url } = req.body;
  if (!title || !answer) {
    return res.status(400).json({ error: 'Title and Answer are required' });
  }

  const optionsStr = options ? JSON.stringify(options) : null;
  const emojiVal = emoji || '💡';

  const sql = `
    INSERT INTO questions (title, type, answer, options, emoji, image_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [title, type || 'qa', answer, optionsStr, emojiVal, image_url || null], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const newId = this.lastID;
    db.get(GET_QUESTIONS_WITH_STATS_QUERY.replace('GROUP BY q.id', 'WHERE q.id = ? GROUP BY q.id'), [newId], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        ...row,
        options: row.options ? JSON.parse(row.options) : []
      });
    });
  });
});

app.put('/api/questions/:id', (req, res) => {
  const { id } = req.params;
  const { title, type, answer, options, emoji, image_url } = req.body;

  const optionsStr = options ? JSON.stringify(options) : null;

  const sql = `
    UPDATE questions
    SET title = ?, type = ?, answer = ?, options = ?, emoji = ?, image_url = ?
    WHERE id = ?
  `;
  db.run(sql, [title, type, answer, optionsStr, emoji, image_url, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Question updated successfully', id });
  });
});

app.delete('/api/questions/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM questions WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Question deleted permanently', id });
  });
});

// BATCH OPERATIONS: Batch Delete
app.post('/api/questions/batch-delete', (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'Array of question IDs is required' });
  }

  const placeholders = ids.map(() => '?').join(',');
  db.run(`DELETE FROM questions WHERE id IN (${placeholders})`, ids, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Questions deleted in bulk', count: this.changes });
  });
});

// BATCH OPERATIONS: Batch Copy (Duplicate Questions)
app.post('/api/questions/batch-copy', (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'Array of question IDs is required' });
  }

  const placeholders = ids.map(() => '?').join(',');
  db.all(`SELECT * FROM questions WHERE id IN (${placeholders})`, ids, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const stmt = db.prepare(`
      INSERT INTO questions (title, type, answer, options, emoji, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    rows.forEach(q => {
      const copyTitle = `${q.title} (Copy)`;
      stmt.run(copyTitle, q.type, q.answer, q.options, q.emoji, q.image_url);
    });
    stmt.finalize();

    res.json({ message: 'Questions copied in bulk', count: rows.length });
  });
});

// Clear all questions (Reset Inventory)
app.post('/api/questions/reset', (req, res) => {
  db.serialize(() => {
    db.run('DELETE FROM attempts');
    db.run('DELETE FROM bunch_items');
    db.run('DELETE FROM questions');
  });
  res.json({ message: 'Inventory reset to empty' });
});

// 3. Bunches API
app.get('/api/bunches', (req, res) => {
  db.all('SELECT * FROM bunches ORDER BY id DESC', [], (err, customBunches) => {
    if (err) return res.status(500).json({ error: err.message });

    db.all('SELECT * FROM bunch_items', [], (err, bunchItems) => {
      if (err) return res.status(500).json({ error: err.message });

      db.all(GET_QUESTIONS_WITH_STATS_QUERY, [], (err, allQuestions) => {
        if (err) return res.status(500).json({ error: err.message });

        const processedQuestions = allQuestions.map(q => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : []
        }));

        const userBunches = customBunches.map(b => {
          const itemIds = bunchItems.filter(bi => bi.bunch_id === b.id).map(bi => bi.question_id);
          const bunchQuestions = processedQuestions.filter(q => itemIds.includes(q.id));
          return {
            ...b,
            is_smart: false,
            questions: bunchQuestions,
            question_count: bunchQuestions.length
          };
        });

        const criticalQuestions = processedQuestions.filter(q => q.total_attempts > 0 && q.accuracy_pct < 30);
        const needsWorkQuestions = processedQuestions.filter(q => q.total_attempts > 0 && q.accuracy_pct < 70);

        const smartBunches = [
          {
            id: 'smart-needs-work',
            name: '⚠️ Weak Spots (<70% Accuracy)',
            description: 'Automated bunch collecting questions where your revision accuracy is below 70%',
            color: '#E8B86D',
            is_smart: true,
            accuracy_threshold: 70,
            questions: needsWorkQuestions,
            question_count: needsWorkQuestions.length
          },
          {
            id: 'smart-critical-focus',
            name: '🔴 Critical Focus (<30% Accuracy)',
            description: 'Automated bunch collecting questions where your revision accuracy is below 30%',
            color: '#E06D53',
            is_smart: true,
            accuracy_threshold: 30,
            questions: criticalQuestions,
            question_count: criticalQuestions.length
          }
        ];

        res.json({
          smart_bunches: smartBunches,
          custom_bunches: userBunches
        });
      });
    });
  });
});

app.post('/api/bunches', (req, res) => {
  const { name, description, color, question_ids } = req.body;
  if (!name) return res.status(400).json({ error: 'Bunch name is required' });

  db.run('INSERT INTO bunches (name, description, color) VALUES (?, ?, ?)', [name, description || '', color || '#E06D53'], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    const bunchId = this.lastID;

    if (question_ids && Array.isArray(question_ids) && question_ids.length > 0) {
      const stmt = db.prepare('INSERT INTO bunch_items (bunch_id, question_id) VALUES (?, ?)');
      question_ids.forEach(qId => stmt.run(bunchId, qId));
      stmt.finalize();
    }
    res.status(201).json({ id: bunchId, name, description, color });
  });
});

// BATCH OPERATIONS: Batch Add Questions to Bunch
app.post('/api/bunches/:id/batch-items', (req, res) => {
  const { id } = req.params;
  const { question_ids } = req.body;
  if (!question_ids || !Array.isArray(question_ids) || question_ids.length === 0) {
    return res.status(400).json({ error: 'Array of question_ids is required' });
  }

  const stmt = db.prepare('INSERT OR IGNORE INTO bunch_items (bunch_id, question_id) VALUES (?, ?)');
  question_ids.forEach(qId => stmt.run(id, qId));
  stmt.finalize();

  res.json({ message: 'Questions added to bunch in bulk', count: question_ids.length });
});

app.delete('/api/bunches/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM bunches WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Bunch deleted', id });
  });
});

// 4. Revision Attempt Logging
app.post('/api/attempts', (req, res) => {
  const { question_id, is_correct } = req.body;
  if (question_id === undefined || is_correct === undefined) {
    return res.status(400).json({ error: 'question_id and is_correct are required' });
  }

  const correctVal = is_correct ? 1 : 0;
  db.run('INSERT INTO attempts (question_id, is_correct) VALUES (?, ?)', [question_id, correctVal], function (err) {
    if (err) return res.status(500).json({ error: err.message });

    db.get(`
      SELECT 
        COUNT(a.id) AS total_attempts,
        SUM(CASE WHEN a.is_correct = 1 THEN 1 ELSE 0 END) AS correct_attempts,
        ROUND((CAST(SUM(CASE WHEN a.is_correct = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(a.id)) * 100, 1) AS accuracy_pct
      FROM attempts a
      WHERE a.question_id = ?
    `, [question_id], (err, stats) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Attempt logged', stats });
    });
  });
});

// 5. Uninterrupted Focus Stars API
app.get('/api/stars', (req, res) => {
  db.get('SELECT SUM(stars_earned) as total_stars, COUNT(*) as sessions_completed FROM focus_stars', [], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      total_stars: row.total_stars || 0,
      sessions_completed: row.sessions_completed || 0
    });
  });
});

app.post('/api/stars', (req, res) => {
  const { duration_minutes } = req.body;
  const mins = duration_minutes || 25;

  db.run('INSERT INTO focus_stars (duration_minutes, stars_earned) VALUES (?, 1)', [mins], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    
    db.get('SELECT SUM(stars_earned) as total_stars FROM focus_stars', [], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Focus star awarded!', total_stars: row.total_stars || 0 });
    });
  });
});

// 6. Dashboard Summary Statistics
app.get('/api/stats', (req, res) => {
  db.get(`
    SELECT 
      (SELECT COUNT(*) FROM questions) as total_questions,
      (SELECT COUNT(*) FROM bunches) as total_bunches,
      (SELECT COUNT(*) FROM attempts) as total_attempts,
      (SELECT SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) FROM attempts) as total_correct,
      (SELECT SUM(stars_earned) FROM focus_stars) as total_stars
  `, [], (err, stats) => {
    if (err) return res.status(500).json({ error: err.message });

    const totalAttempts = stats.total_attempts || 0;
    const totalCorrect = stats.total_correct || 0;
    const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

    res.json({
      total_questions: stats.total_questions || 0,
      total_bunches: stats.total_bunches || 0,
      total_attempts: totalAttempts,
      overall_accuracy: overallAccuracy,
      total_stars: stats.total_stars || 0
    });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Flashcard REST API Server running at http://localhost:${PORT}`);
});
