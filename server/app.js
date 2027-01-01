require('dotenv').config();
const productRoutes = require('./routes/productRoutes');
const express = require('express');
const path = require('path');
const pool = require('./db/connection');
const errorHandler = require('./middleware/errorHandler');
const session = require('express-session');
const authRoutes = require('./routes/authRoutes');


const app = express();
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 2, // 2 hours
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    }
}));

app.use(express.static(path.join(__dirname, '../client')));
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ "app": "BestBasket", "status": "ok", "database": "connected" });
  } catch (err) {
    next(err);
  }
});

app.use((req, res, next) => {
    const error = new Error('Route not found');
    error.statusCode = 404;
    next(error);
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});