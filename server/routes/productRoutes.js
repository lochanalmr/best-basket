
const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// GET - Retrieve all products
router.get('/', async (req, res, next) => {
    try {
        const [products] = await pool.query(
            'SELECT * FROM products ORDER BY id DESC'
        );

        res.status(200).json({
            success: true,
            products: products
        });

    } catch (err) {
        next(err);
    }
});


// GET - Retrieve one product by ID
router.get('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            });
        }

        const [products] = await pool.query(
            'SELECT * FROM products WHERE id = ?',
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            product: products[0]
        });

    } catch (err) {
        next(err);
    }
});


// POST - Add a new product
router.post('/', async (req, res, next) => {
    try {
        const { name, unit, category } = req.body;

        // Validate required fields
        if (typeof name !== 'string' || typeof unit !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Name and unit must be text'
            });
        }

        if (!name.trim() || !unit.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Product name and unit are required'
            });
        }

        if (name.trim().length > 150 || unit.trim().length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Product name or unit is too long'
            });
        }

        if (category !== undefined && category !== null &&
            (typeof category !== 'string' || category.length > 100)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product category'
            });
        }
        const [result] = await pool.query(
            `INSERT INTO products (name, unit, category)
             VALUES (?, ?, ?)`,
            [
                name.trim(),
                unit.trim(),
                category ? category.trim() : null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            productId: result.insertId
        });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This product with the same unit already exists'
            });
        }

        next(err);
    }
});


// PUT - Update an existing product
router.put('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const { name, unit, category } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            });
        }

        if (!name || typeof name !== 'string' ||
            !name.trim() || !unit || typeof unit !== 'string' ||
            !unit.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Valid product name and unit are required'
            });
        }

        if (name.trim().length > 150 || unit.trim().length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Product name or unit is too long'
            });
        }

        if (category !== undefined && category !== null &&
            (typeof category !== 'string' || category.length > 100)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product category'
            });
        }

        const [result] = await pool.query(
            `UPDATE products
             SET name = ?, unit = ?, category = ?
             WHERE id = ?`,
            [
                name.trim(),
                unit.trim(),
                category ? category.trim() : null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product updated successfully'
        });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'A product with this name and unit already exists'
            });
        }

        next(err);
    }
});


// DELETE - Deactivate a product
router.delete('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            });
        }

        const [result] = await pool.query(
            'UPDATE products SET active = FALSE WHERE id = ? AND active = TRUE',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Active product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deactivated successfully'
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;
