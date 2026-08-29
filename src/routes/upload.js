const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

router.post('/', (req, res) => {
  const { filename, content } = req.body;
  if (!filename || !content) {
    return res.status(400).json({ error: 'filename and content are required' });
  }

  // Vulnerable: filename comes straight from the client and is joined onto
  // the upload directory without sanitizing "..": (CWE-22: Path Traversal).
  // No restriction on file extension/type either.
  const destination = path.join(UPLOAD_DIR, filename);
  const buffer = Buffer.from(content, 'base64');

  fs.writeFileSync(destination, buffer);
  res.status(201).json({ message: 'file uploaded', path: `/uploads/${filename}` });
});

module.exports = router;
