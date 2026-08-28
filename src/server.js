const express = require('express');
const bodyParser = require('body-parser');
require('./db');

const app = express();
app.use(bodyParser.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', author: 'rdev' });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mini Blog API listening on port ${PORT}`);
});

module.exports = app;
