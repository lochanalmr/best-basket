const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db/connection');

const router = express.Router();

// POST - Log in a user
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // validating required fields
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // validating email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            cleanEmail.length > 255 ||
            !emailPattern.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address'
            });
        }

        // finding an active user with this email
        const [users] = await pool.query(
            `SELECT id, name, email, password_hash, role, supplier_id
             FROM users
             WHERE email = ? AND active = TRUE`,
            [cleanEmail]
        );

        // message for incorrect credentials
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // comparing the entered password with the stored hash
        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // creating a new session after successful login
        req.session.regenerate((err) => {
            if (err) {
                return next(err);
            }

            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                supplierId: user.supplier_id
            };

            req.session.save((err) => {
                if (err) {
                    return next(err);
                }

                res.status(200).json({
                    success: true,
                    message: 'Login successful',
                    user: req.session.user
                });
            });
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;
