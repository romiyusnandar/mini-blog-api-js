const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Hardcoded secret used to sign JWTs (CWE-798: Use of Hard-coded Credentials)
const JWT_SECRET = 'sup3r-s3cr3t-blog-key';

function hashPassword(password) {
  // MD5 is a broken hash for passwords (CWE-327: Use of a Broken or Risky Cryptographic Algorithm)
  return crypto.createHash('md5').update(password).digest('hex');
}

router.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  try {
    const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
    stmt.run(username, hashPassword(password));
    res.status(201).json({ message: 'user registered' });
  } catch (err) {
    res.status(409).json({ error: 'username already taken' });
  }
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!user || user.password !== hashPassword(password)) {
    return res.status(401).json({ error: 'invalid credentials' });
  }

  const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

module.exports = router;
