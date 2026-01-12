/**
 * Paystack Webhook Handler
 * 
 * SECURITY NOTES:
 * - This endpoint receives raw payment events from Paystack
 * - Always validate the signature before processing
 * - Never expose sensitive logic in this file
 * - Log all events for audit purposes
 */

const express = require('express');
const walletService = require('../services/wallet.service');
const paymentService = require('../services/payment.service');

const router = express.Router();

/**
 * POST /webhooks/paystack
 * Receives payment notifications from Paystack
 */
router.post('/', async (req, res) => {
    try {
        const signature = req.headers['x-paystack-signature'];

        // Validate webhook signature
        if (!paymentService.validateWebhookSignature(req.body, signature)) {
            console.warn('[Paystack Webhook] Invalid signature received');
            return res.status(400).json({ error: 'Invalid signature' });
        }

        const event = req.body;

        console.log(`[Paystack Webhook] Event received: ${event.event}`);

        switch (event.event) {
            case 'charge.success':
                await handleChargeSuccess(event.data);
                break;

            case 'charge.failed':
                await handleChargeFailed(event.data);
                break;

            default:
                console.log(`[Paystack Webhook] Unhandled event type: ${event.event}`);
        }

        // Always return 200 to acknowledge receipt
        res.sendStatus(200);
    } catch (error) {
        console.error('[Paystack Webhook] Error:', error);
        // Still return 200 to prevent retries for processing errors
        res.sendStatus(200);
    }
});

/**
 * Handle successful charge event
 */
async function handleChargeSuccess(data) {
    const reference = data.reference;

    console.log(`[Paystack Webhook] Processing successful charge: ${reference}`);

    try {
        const result = await walletService.creditWallet(reference);

        if (result.alreadyProcessed) {
            console.log(`[Paystack Webhook] Transaction already processed: ${reference}`);
        } else {
            console.log(`[Paystack Webhook] Wallet credited successfully: ${reference}, New balance: ${result.balance}`);
        }
    } catch (error) {
        console.error(`[Paystack Webhook] Error crediting wallet for ${reference}:`, error.message);
    }
}

/**
 * Handle failed charge event
 */
async function handleChargeFailed(data) {
    const reference = data.reference;

    console.log(`[Paystack Webhook] Processing failed charge: ${reference}`);

    try {
        await walletService.failDeposit(reference);
        console.log(`[Paystack Webhook] Transaction marked as failed: ${reference}`);
    } catch (error) {
        console.error(`[Paystack Webhook] Error marking transaction failed for ${reference}:`, error.message);
    }
}

module.exports = router;
