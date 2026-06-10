import { addCorsHeaders } from './cors.js';

export function ok(data, status = 200) {
  return addCorsHeaders({
    statusCode: status,
    body: JSON.stringify(data),
  });
}

export function created(data) {
  return ok(data, 201);
}

export function noContent() {
  return addCorsHeaders({ statusCode: 204, body: '' });
}

export function badRequest(message = 'Bad request') {
  return addCorsHeaders({
    statusCode: 400,
    body: JSON.stringify({ error: message }),
  });
}

export function unauthorized(message = 'Unauthorized') {
  return addCorsHeaders({
    statusCode: 401,
    body: JSON.stringify({ error: message }),
  });
}

export function forbidden(message = 'Forbidden') {
  return addCorsHeaders({
    statusCode: 403,
    body: JSON.stringify({ error: message }),
  });
}

export function notFound(message = 'Not found') {
  return addCorsHeaders({
    statusCode: 404,
    body: JSON.stringify({ error: message }),
  });
}

export function methodNotAllowed() {
  return addCorsHeaders({
    statusCode: 405,
    body: JSON.stringify({ error: 'Method not allowed' }),
  });
}

export function tooManyRequests(message = 'Too many requests', headers = {}) {
  return {
    statusCode: 429,
    headers: {
      'Content-Type': 'application/json',
      'Retry-After': '60',
      ...headers
    },
    body: JSON.stringify({ error: message })
  };
}

export function serverError(error) {
  console.error('Server error:', error);
  return addCorsHeaders({
    statusCode: 500,
    body: JSON.stringify({ error: 'Internal server error' }),
  });
}
