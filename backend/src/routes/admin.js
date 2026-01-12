const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate, isAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate, isAdmin);

// Dashboard stats
router.get('/stats', async (req, res, next) => {
    try {
        const [userCount, productCount, orderCount, totalRevenue] = await Promise.all([
            prisma.user.count(),
            prisma.product.count({ where: { isActive: true } }),
            prisma.order.count(),
            prisma.order.aggregate({
                _sum: { amount: true }
            })
        ]);

        res.json({
            stats: {
                users: userCount,
                products: productCount,
                orders: orderCount,
                revenue: totalRevenue._sum.amount || 0
            }
        });
    } catch (error) {
        next(error);
    }
});

// Get all users
router.get('/users', async (req, res, next) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                createdAt: true,
                wallet: {
                    select: { balance: true }
                },
                _count: {
                    select: { orders: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ users });
    } catch (error) {
        next(error);
    }
});

// Get all wallets with transactions
router.get('/wallets', async (req, res, next) => {
    try {
        const wallets = await prisma.wallet.findMany({
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                },
                transactions: {
                    orderBy: { createdAt: 'desc' },
                    take: 10
                }
            },
            orderBy: { balance: 'desc' }
        });

        res.json({ wallets });
    } catch (error) {
        next(error);
    }
});

// Get all transactions
router.get('/transactions', async (req, res, next) => {
    try {
        const transactions = await prisma.transaction.findMany({
            include: {
                wallet: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 100
        });

        res.json({ transactions });
    } catch (error) {
        next(error);
    }
});

// Get all orders
router.get('/orders', async (req, res, next) => {
    try {
        const { status } = req.query;

        const orders = await prisma.order.findMany({
            where: status ? { status } : {},
            include: {
                user: {
                    select: { id: true, name: true, email: true, phone: true }
                },
                product: true
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ orders });
    } catch (error) {
        next(error);
    }
});

// Get all products (including inactive)
router.get('/products', async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                _count: {
                    select: { orders: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ products });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
