/**
 * Order Service
 * Centralized business logic for order operations.
 */

const prisma = require('../lib/prisma');
const walletService = require('./wallet.service');

class OrderService {
    /**
     * Create a new order with wallet payment
     * Enforces: wallet balance >= product price
     * 
     * This is the ONLY way to create an order.
     * Direct database inserts are not allowed.
     */
    async createOrder(userId, productId, quantity = 1) {
        // Get product
        const product = await prisma.product.findUnique({
            where: { id: productId }
        });

        if (!product || !product.isActive) {
            throw new Error('Product not found');
        }

        if (product.stock < quantity) {
            throw new Error('Insufficient stock');
        }

        const totalAmount = product.price * quantity;

        // Check wallet balance
        const canAfford = await walletService.canAfford(userId, totalAmount);
        if (!canAfford) {
            const balance = await walletService.getBalance(userId);
            throw new Error(`Insufficient wallet balance. Required: ${totalAmount}, Available: ${balance}`);
        }

        // Atomic transaction: debit wallet, create order, update stock
        const result = await prisma.$transaction(async (tx) => {
            // Get wallet and verify balance again inside transaction
            const wallet = await tx.wallet.findUnique({
                where: { userId }
            });

            if (!wallet || wallet.balance < totalAmount) {
                throw new Error('Insufficient wallet balance');
            }

            // Debit wallet
            const updatedWallet = await tx.wallet.update({
                where: { id: wallet.id },
                data: { balance: { decrement: totalAmount } }
            });

            // Create transaction record
            const transactionRef = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            await tx.transaction.create({
                data: {
                    walletId: wallet.id,
                    amount: totalAmount,
                    type: 'PURCHASE',
                    reference: transactionRef,
                    status: 'SUCCESS',
                    metadata: { productId, productName: product.name, quantity }
                }
            });

            // Update stock
            await tx.product.update({
                where: { id: productId },
                data: { stock: { decrement: quantity } }
            });

            // Create order
            const order = await tx.order.create({
                data: {
                    userId,
                    productId,
                    quantity,
                    amount: totalAmount,
                    status: 'PENDING'
                },
                include: { product: true }
            });

            return { order, balance: updatedWallet.balance };
        });

        return result;
    }

    /**
     * Get orders for a user
     */
    async getUserOrders(userId) {
        return prisma.order.findMany({
            where: { userId },
            include: { product: true },
            orderBy: { createdAt: 'desc' }
        });
    }

    /**
     * Get single order by ID (with ownership check)
     */
    async getOrderById(orderId, userId) {
        return prisma.order.findFirst({
            where: { id: orderId, userId },
            include: { product: true }
        });
    }

    /**
     * Update order status (admin only)
     */
    async updateOrderStatus(orderId, status) {
        const validStatuses = ['PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED'];
        if (!validStatuses.includes(status)) {
            throw new Error('Invalid status');
        }

        return prisma.order.update({
            where: { id: orderId },
            data: { status },
            include: {
                product: true,
                user: { select: { id: true, name: true, email: true } }
            }
        });
    }

    /**
     * Get all orders (admin)
     */
    async getAllOrders(statusFilter = null) {
        const where = statusFilter ? { status: statusFilter } : {};

        return prisma.order.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, phone: true } },
                product: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}

module.exports = new OrderService();
