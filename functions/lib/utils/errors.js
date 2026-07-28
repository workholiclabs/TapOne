"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalError = exports.FailedPreconditionError = exports.InvalidArgumentError = exports.NotFoundError = exports.PermissionError = exports.AuthenticationError = exports.AppError = void 0;
exports.toHttpsError = toHttpsError;
const https_1 = require("firebase-functions/v1/https");
class AppError extends Error {
    code;
    statusCode;
    constructor(code, message, statusCode = 500) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
class AuthenticationError extends AppError {
    constructor(message = 'User must be authenticated') {
        super('unauthenticated', message, 401);
    }
}
exports.AuthenticationError = AuthenticationError;
class PermissionError extends AppError {
    constructor(message = 'Permission denied') {
        super('permission-denied', message, 403);
    }
}
exports.PermissionError = PermissionError;
class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super('not-found', message, 404);
    }
}
exports.NotFoundError = NotFoundError;
class InvalidArgumentError extends AppError {
    constructor(message = 'Invalid argument') {
        super('invalid-argument', message, 400);
    }
}
exports.InvalidArgumentError = InvalidArgumentError;
class FailedPreconditionError extends AppError {
    constructor(message = 'Failed precondition') {
        super('failed-precondition', message, 400);
    }
}
exports.FailedPreconditionError = FailedPreconditionError;
class InternalError extends AppError {
    constructor(message = 'Internal server error') {
        super('internal', message, 500);
    }
}
exports.InternalError = InternalError;
function toHttpsError(error) {
    if (error instanceof AppError) {
        return new https_1.HttpsError(error.code, error.message);
    }
    if (error instanceof https_1.HttpsError) {
        return error;
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new https_1.HttpsError('internal', message);
}
//# sourceMappingURL=errors.js.map