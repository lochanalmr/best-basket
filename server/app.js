require('dotenv').config();
const express = require('express');
const path = require('path');
const pool = require('./db/connection');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ "app": "BestBasket", "status": "ok", "database": "connected" });
  } catch (err) {
    next(err);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});