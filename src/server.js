const express = require('express');
const bodyParser = require('body-parser');
require('./db');
const authRoutes = require('./routes/auth');

const app = express();
app.use(bodyParser.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mini Blog API listening on port ${PORT}`);
});

module.exports = app;
