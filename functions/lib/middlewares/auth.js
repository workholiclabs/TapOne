"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpsError = void 0;
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
const https_1 = require("firebase-functions/v1/https");
Object.defineProperty(exports, "HttpsError", { enumerable: true, get: function () { return https_1.HttpsError; } });
function requireAuth(context) {
    if (!context.auth) {
        throw new https_1.HttpsError('unauthenticated', 'User must be authenticated');
    }
    return {
        uid: context.auth.uid,
        email: context.auth.token.email,
        token: context.auth.token,
    };
}
function requireAdmin(context) {
    const authCtx = requireAuth(context);
    if (authCtx.token.admin !== true) {
        throw new https_1.HttpsError('permission-denied', 'Admin access required');
    }
    return authCtx;
}
//# sourceMappingURL=auth.js.map