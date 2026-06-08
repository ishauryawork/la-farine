const allowedOrigins = [
  'http://localhost:8888',
  'https://lafarine.netlify.app',
];

function getOrigin(context) {
  if (!context) return '*';
  const reqOrigin = context.headers?.origin || context.headers?.Origin || '';
  if (allowedOrigins.includes(reqOrigin)) return reqOrigin;
  return allowedOrigins[1];
}

function getHeaders(context) {
  const origin = getOrigin(context);
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Vary': 'Origin',
  };
}

export function handleCors(context) {
  if (context?.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: getHeaders(context), body: '' };
  }
  return null;
}

export function addCorsHeaders(response, context) {
  const headers = getHeaders(context);
  return { ...response, headers: { ...headers, ...response.headers } };
}
