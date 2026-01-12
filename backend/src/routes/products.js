const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all products (public)
router.get('/', async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ products });
    } catch (error) {
        next(error);
    }
});

// Get single product (public)
router.get('/:id', async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: req.params.id }
        });

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({ product });
    } catch (error) {
        next(error);
    }
});

// Create product (admin only)
router.post('/', authenticate, isAdmin, async (req, res, next) => {
    try {
        const { name, description, price, imageUrl, stock } = req.body;

        if (!name || !description || !price) {
            return res.status(400).json({ error: 'Name, description, and price are required' });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description,
                price: parseFloat(price),
                imageUrl,
                stock: parseInt(stock) || 0
            }
        });

        res.status(201).json({ product });
    } catch (error) {
        next(error);
    }
});

// Update product (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res, next) => {
    try {
        const { name, description, price, imageUrl, stock, isActive } = req.body;

        const product = await prisma.product.update({
            where: { id: req.params.id },
            data: {
                ...(name && { name }),
                ...(description && { description }),
                ...(price && { price: parseFloat(price) }),
                ...(imageUrl !== undefined && { imageUrl }),
                ...(stock !== undefined && { stock: parseInt(stock) }),
                ...(isActive !== undefined && { isActive })
            }
        });

        res.json({ product });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Product not found' });
        }
        next(error);
    }
});

// Delete product (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res, next) => {
    try {
        await prisma.product.update({
            where: { id: req.params.id },
            data: { isActive: false }
        });

        res.json({ message: 'Product deleted' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Product not found' });
        }
        next(error);
    }
});

module.exports = router;
