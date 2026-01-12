/**
 * Wallet Routes
 * HTTP handlers for wallet operations.
 * Business logic is delegated to wallet.service.js
 */

const express = require('express');
const { authenticate } = require('../middleware/auth');
const walletService = require('../services/wallet.service');
const paymentService = require('../services/payment.service');

const router = express.Router();

// Get wallet balance
router.get('/', authenticate, async (req, res, next) => {
    try {
        const wallet = await walletService.getWalletByUserId(req.user.id);

        res.json({
            balance: wallet?.balance || 0,
            walletId: wallet?.id
        });
    } catch (error) {
        next(error);
    }
});

// Get transaction history
router.get('/transactions', authenticate, async (req, res, next) => {
    try {
        const transactions = await walletService.getTransactions(req.user.id);
        res.json({ transactions });
    } catch (error) {
        next(error);
    }
});

// Initialize payment (Paystack)
router.post('/fund', authenticate, async (req, res, next) => {
    try {
        const { amount } = req.body;

        if (!amount || amount < 100) {
            return res.status(400).json({ error: 'Minimum amount is 100 NGN' });
        }

        const reference = paymentService.generateReference('WLT');

        // Create pending transaction
        await walletService.createPendingDeposit(
            req.user.id,
            amount,
            reference,
            { email: req.user.email }
        );

        // Initialize Paystack transaction
        const callbackUrl = `${process.env.FRONTEND_URL}/wallet/verify`;
        const result = await paymentService.initializeTransaction(
            req.user.email,
            amount,
            reference,
            callbackUrl
        );

        if (!result.success) {
            return res.status(400).json({ error: result.error });
        }

        res.json({
            authorization_url: result.authorizationUrl,
            reference
        });
    } catch (error) {
        next(error);
    }
});

// Verify payment and credit wallet
router.post('/verify', authenticate, async (req, res, next) => {
    try {
        const { reference } = req.body;

        if (!reference) {
            return res.status(400).json({ error: 'Reference is required' });
        }

        // Verify with Paystack
        const verification = await paymentService.verifyTransaction(reference);

        if (!verification.success) {
            await walletService.failDeposit(reference);
            return res.status(400).json({ error: 'Payment was not successful' });
        }

        // Credit wallet using service
        const result = await walletService.creditWallet(reference);

        if (result.alreadyProcessed) {
            return res.json({
                message: 'Payment already verified',
                balance: result.balance
            });
        }

        res.json({
            message: 'Wallet funded successfully',
            balance: result.balance
        });
    } catch (error) {
        if (error.message === 'Transaction not found') {
            return res.status(404).json({ error: error.message });
        }
        next(error);
    }
});

module.exports = router;
