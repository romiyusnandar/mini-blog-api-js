const express = require('express');
const db = require('../db');

const router = express.Router({ mergeParams: true });

router.get('/', (req, res) => {
  const comments = db
    .prepare('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC')
    .all(req.params.postId);
  res.json(comments);
});

router.post('/', (req, res) => {
  const { author, body } = req.body;
  if (!author || !body) {
    return res.status(400).json({ error: 'author and body are required' });
  }
  const stmt = db.prepare('INSERT INTO comments (post_id, author, body) VALUES (?, ?, ?)');
  const info = stmt.run(req.params.postId, author, body);
  res.status(201).json({ id: info.lastInsertRowid });
});

// Renders the post + its comments as an HTML page. Vulnerable: comment
// author/body are interpolated straight into the HTML without escaping
// (CWE-79: Stored Cross-Site Scripting) - a malicious comment's <script>
// payload will execute for anyone who views this page.
router.get('/view', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.postId);
  if (!post) return res.status(404).send('post not found');

  const comments = db
    .prepare('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC')
    .all(req.params.postId);

  const commentsHtml = comments
    .map((c) => `<div class="comment"><strong>${c.author}</strong>: ${c.body}</div>`)
    .join('\n');

  res.send(`
    <html>
      <body>
        <h1>${post.title}</h1>
        <p>${post.body}</p>
        <h2>Comments</h2>
        ${commentsHtml}
      </body>
    </html>
  `);
});

module.exports = router;
