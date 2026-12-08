const env = require('./env');

const devLanPattern = /^https?:\/\/172\.16\.16\.\d+:(3000|3001|3443|5000)$/;

function getAllowedOrigins() {
  return env.clientOrigin
    .split(',')
    .map((item) => item.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function isOriginAllowed(origin) {
  const allowedOrigins = getAllowedOrigins();
  const normalizedOrigin = typeof origin === 'string' ? origin.replace(/\/$/, '') : origin;

  return (
    allowedOrigins.includes('*')
    || !normalizedOrigin
    || allowedOrigins.includes(normalizedOrigin)
    || devLanPattern.test(normalizedOrigin)
  );
}

function corsOriginValidator(origin, callback) {
  if (isOriginAllowed(origin)) {
    return callback(null, true);
  }
  return callback(new Error('Not allowed by CORS'));
}

module.exports = {
  corsOriginValidator,
};
