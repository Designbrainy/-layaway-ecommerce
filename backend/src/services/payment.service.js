/**
 * Payment Service
 * Handles all Paystack integration logic.
 * Isolates payment provider details from business logic.
 */

const axios = require('axios');

class PaymentService {
    constructor() {
        this.baseUrl = 'https://api.paystack.co';
        this.secretKey = process.env.PAYSTACK_SECRET_KEY;
    }

    /**
     * Get authorization headers for Paystack API
     */
    getHeaders() {
        return {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
        };
    }

    /**
     * Initialize a Paystack transaction
     * Returns authorization URL for payment
     */
    async initializeTransaction(email, amount, reference, callbackUrl) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/transaction/initialize`,
                {
                    email,
                    amount: amount * 100, // Paystack uses kobo (smallest unit)
                    reference,
                    callback_url: callbackUrl
                },
                { headers: this.getHeaders() }
            );

            return {
                success: true,
                authorizationUrl: response.data.data.authorization_url,
                accessCode: response.data.data.access_code,
                reference: response.data.data.reference
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Payment initialization failed'
            };
        }
    }

    /**
     * Verify a Paystack transaction
     * Returns transaction status and details
     */
    async verifyTransaction(reference) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/transaction/verify/${reference}`,
                { headers: this.getHeaders() }
            );

            const data = response.data.data;

            return {
                success: data.status === 'success',
                status: data.status,
                amount: data.amount / 100, // Convert back from kobo
                reference: data.reference,
                paidAt: data.paid_at,
                channel: data.channel,
                currency: data.currency,
                metadata: data.metadata
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Payment verification failed'
            };
        }
    }

    /**
     * Validate Paystack webhook signature
     */
    validateWebhookSignature(payload, signature) {
        const crypto = require('crypto');
        const hash = crypto
            .createHmac('sha512', this.secretKey)
            .update(JSON.stringify(payload))
            .digest('hex');

        return hash === signature;
    }

    /**
     * Generate a unique payment reference
     */
    generateReference(prefix = 'WLT') {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9);
        return `${prefix}-${timestamp}-${random}`;
    }
}

module.exports = new PaymentService();
