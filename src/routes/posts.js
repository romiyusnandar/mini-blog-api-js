const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const posts = db.prepare('SELECT * FROM posts ORDER BY created_at DESC').all();
  res.json(posts);
});

router.get('/search', (req, res) => {
  const { q } = req.query;

  // Vulnerable: user input is concatenated directly into the SQL query
  // (CWE-89: SQL Injection). Should use a parameterized query instead.
  const sql = `SELECT * FROM posts WHERE title LIKE '%${q}%' OR body LIKE '%${q}%'`;
  const posts = db.prepare(sql).all();
  res.json(posts);
});

router.get('/:id', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });
  res.json(post);
});

router.post('/', (req, res) => {
  const { title, body, author_id } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' });
  }
  const stmt = db.prepare('INSERT INTO posts (title, body, author_id) VALUES (?, ?, ?)');
  const info = stmt.run(title, body, author_id || null);
  res.status(201).json({ id: info.lastInsertRowid });
});

router.put('/:id', (req, res) => {
  const { title, body } = req.body;
  const stmt = db.prepare('UPDATE posts SET title = ?, body = ? WHERE id = ?');
  const info = stmt.run(title, body, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'post not found' });
  res.json({ message: 'post updated' });
});

router.delete('/:id', (req, res) => {
  const stmt = db.prepare('DELETE FROM posts WHERE id = ?');
  const info = stmt.run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'post not found' });
  res.json({ message: 'post deleted' });
});

module.exports = router;
