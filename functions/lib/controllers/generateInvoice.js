"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInvoice = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const config_1 = require("../config");
const errors_1 = require("../utils/errors");
exports.generateInvoice = (0, https_1.onCall)(async (data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    const { paymentId } = data;
    if (!paymentId) {
        throw new https_1.HttpsError('invalid-argument', 'paymentId is required');
    }
    try {
        const snapshot = await config_1.db
            .collection(config_1.COLLECTIONS.BILLING_HISTORY)
            .where('userId', '==', auth.uid)
            .where('paymentId', '==', paymentId)
            .limit(1)
            .get();
        if (snapshot.empty) {
            throw new errors_1.NotFoundError('Invoice not found for this payment');
        }
        const invoice = snapshot.docs[0].data();
        return {
            invoiceNumber: invoice.invoiceNumber,
            invoiceUrl: invoice.invoiceUrl,
        };
    }
    catch (error) {
        if (error instanceof https_1.HttpsError)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=generateInvoice.js.map