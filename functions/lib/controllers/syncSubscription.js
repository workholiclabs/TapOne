"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncSubscription = void 0;
const https_1 = require("firebase-functions/v1/https");
const auth_1 = require("../middlewares/auth");
const subscription_1 = require("../services/subscription");
const errors_1 = require("../utils/errors");
exports.syncSubscription = (0, https_1.onCall)(async (_data, context) => {
    const auth = (0, auth_1.requireAuth)(context);
    try {
        const result = await (0, subscription_1.syncSubscription)(auth.uid);
        return result;
    }
    catch (error) {
        if (error instanceof https_1.HttpsError)
            throw error;
        throw (0, errors_1.toHttpsError)(error);
    }
});
//# sourceMappingURL=syncSubscription.js.map