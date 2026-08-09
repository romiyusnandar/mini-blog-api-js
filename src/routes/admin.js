const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const BACKUP_DIR = path.join(__dirname, '..', '..', 'backups');

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Vulnerable: the client-supplied backup name is interpolated directly into
// a shell command (CWE-78: OS Command Injection). No auth check either -
// anyone can trigger this "admin" endpoint.
router.post('/backup', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }

  const cmd = process.platform === 'win32'
    ? `copy blog.db "${BACKUP_DIR}\\${name}.db"`
    : `cp blog.db ${BACKUP_DIR}/${name}.db`;

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ error: 'backup failed', details: stderr });
    }
    res.json({ message: 'backup created', file: `${name}.db` });
  });
});

module.exports = router;
