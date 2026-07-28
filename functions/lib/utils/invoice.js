"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInvoiceNumber = generateInvoiceNumber;
const config_1 = require("../config");
async function generateInvoiceNumber() {
    const year = new Date().getFullYear();
    const counterRef = config_1.db.collection(config_1.COLLECTIONS.SYSTEM_SETTINGS).doc('invoice_counter');
    const counter = await config_1.db.runTransaction(async (tx) => {
        const doc = await tx.get(counterRef);
        const current = doc.exists ? doc.data()?.count || 0 : 0;
        const next = current + 1;
        tx.set(counterRef, { count: next, year, updatedAt: new Date().toISOString() });
        return next;
    });
    const padded = String(counter).padStart(6, '0');
    return `TAP-${year}-${padded}`;
}
//# sourceMappingURL=invoice.js.map