/**
 * Order Routes
 * HTTP handlers for order operations.
 * Business logic is delegated to order.service.js
 */

const express = require('express');
const { authenticate, isAdmin } = require('../middleware/auth');
const orderService = require('../services/order.service');

const router = express.Router();

// Create order (purchase with wallet)
router.post('/', authenticate, async (req, res, next) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).json({ error: 'Product ID is required' });
        }

        const result = await orderService.createOrder(req.user.id, productId, quantity);

        res.status(201).json({
            message: 'Order placed successfully',
            order: result.order,
            newBalance: result.balance
        });
    } catch (error) {
        // Handle known business errors
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        if (error.message.includes('Insufficient')) {
            return res.status(400).json({ error: error.message });
        }
        if (error.message.includes('stock')) {
            return res.status(400).json({ error: error.message });
        }
        next(error);
    }
});

// Get user's orders
router.get('/', authenticate, async (req, res, next) => {
    try {
        const orders = await orderService.getUserOrders(req.user.id);
        res.json({ orders });
    } catch (error) {
        next(error);
    }
});

// Get single order
router.get('/:id', authenticate, async (req, res, next) => {
    try {
        const order = await orderService.getOrderById(req.params.id, req.user.id);

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ order });
    } catch (error) {
        next(error);
    }
});

// Update order status (admin only)
router.patch('/:id/status', authenticate, isAdmin, async (req, res, next) => {
    try {
        const { status } = req.body;

        const order = await orderService.updateOrderStatus(req.params.id, status);
        res.json({ order });
    } catch (error) {
        if (error.message === 'Invalid status') {
            return res.status(400).json({ error: error.message });
        }
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Order not found' });
        }
        next(error);
    }
});

module.exports = router;
