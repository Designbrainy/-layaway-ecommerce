/**
 * Wallet Service
 * Centralized business logic for all wallet operations.
 * All money-related logic MUST go through this service.
 */

const prisma = require('../lib/prisma');

class WalletService {
    /**
     * Get wallet by user ID
     */
    async getWalletByUserId(userId) {
        return prisma.wallet.findUnique({
            where: { userId }
        });
    }

    /**
     * Get wallet balance
     */
    async getBalance(userId) {
        const wallet = await this.getWalletByUserId(userId);
        return wallet?.balance || 0;
    }

    /**
     * Get transaction history for a wallet
     */
    async getTransactions(userId, limit = 50) {
        const wallet = await this.getWalletByUserId(userId);
        if (!wallet) return [];

        return prisma.transaction.findMany({
            where: { walletId: wallet.id },
            orderBy: { createdAt: 'desc' },
            take: limit
        });
    }

    /**
     * Create a pending deposit transaction
     * Called when initializing a Paystack payment
     */
    async createPendingDeposit(userId, amount, reference, metadata = {}) {
        const wallet = await this.getWalletByUserId(userId);
        if (!wallet) {
            throw new Error('Wallet not found');
        }

        return prisma.transaction.create({
            data: {
                walletId: wallet.id,
                amount,
                type: 'DEPOSIT',
                reference,
                status: 'PENDING',
                metadata
            }
        });
    }

    /**
     * Credit wallet after successful payment verification
     * Uses atomic transaction to ensure consistency
     */
    async creditWallet(reference) {
        const transaction = await prisma.transaction.findUnique({
            where: { reference },
            include: { wallet: true }
        });

        if (!transaction) {
            throw new Error('Transaction not found');
        }

        if (transaction.status === 'SUCCESS') {
            return {
                alreadyProcessed: true,
                balance: transaction.wallet.balance
            };
        }

        // Atomic: update wallet balance and transaction status
        const result = await prisma.$transaction(async (tx) => {
            const updatedWallet = await tx.wallet.update({
                where: { id: transaction.walletId },
                data: { balance: { increment: transaction.amount } }
            });

            await tx.transaction.update({
                where: { reference },
                data: { status: 'SUCCESS' }
            });

            return updatedWallet;
        });

        return {
            alreadyProcessed: false,
            balance: result.balance
        };
    }

    /**
     * Mark a deposit as failed
     */
    async failDeposit(reference) {
        return prisma.transaction.update({
            where: { reference },
            data: { status: 'FAILED' }
        });
    }

    /**
     * Debit wallet for a purchase
     * Returns the new balance and transaction reference
     * 
     * IMPORTANT: This is atomic - either both wallet debit and 
     * transaction record succeed, or neither does.
     */
    async debitForPurchase(userId, amount, metadata = {}) {
        const wallet = await this.getWalletByUserId(userId);

        if (!wallet) {
            throw new Error('Wallet not found');
        }

        if (wallet.balance < amount) {
            throw new Error('Insufficient wallet balance');
        }

        const reference = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Atomic: debit wallet and create transaction record
        const result = await prisma.$transaction(async (tx) => {
            const updatedWallet = await tx.wallet.update({
                where: { id: wallet.id },
                data: { balance: { decrement: amount } }
            });

            await tx.transaction.create({
                data: {
                    walletId: wallet.id,
                    amount,
                    type: 'PURCHASE',
                    reference,
                    status: 'SUCCESS',
                    metadata
                }
            });

            return updatedWallet;
        });

        return {
            balance: result.balance,
            reference
        };
    }

    /**
     * Check if user can afford a purchase
     */
    async canAfford(userId, amount) {
        const balance = await this.getBalance(userId);
        return balance >= amount;
    }
}

module.exports = new WalletService();
