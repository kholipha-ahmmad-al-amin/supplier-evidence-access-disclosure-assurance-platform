export class DomainError extends Error {
  constructor(code, message, status = 422) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const invalidInput = (message) => new DomainError('invalid_input', message);
export const forbidden = (message) => new DomainError('forbidden', message, 403);
export const invalidState = (message) => new DomainError('invalid_state', message, 409);
export const notFound = (message) => new DomainError('not_found', message, 404);
