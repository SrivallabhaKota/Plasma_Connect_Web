const dotenv = require('dotenv');

dotenv.config();

const hasPrimaryDbHost = Boolean(process.env.DB_HOST && process.env.DB_HOST.trim());
const dbHost = hasPrimaryDbHost ? process.env.DB_HOST.trim() : (process.env.TIDB_HOST || 'localhost');
const dbPort = hasPrimaryDbHost
  ? Number(process.env.DB_PORT || 3306)
  : Number(process.env.TIDB_PORT || process.env.DB_PORT || (process.env.TIDB_HOST ? 4000 : 3306));
const dbName = hasPrimaryDbHost
  ? (process.env.DB_NAME || 'plasma_connect')
  : (process.env.TIDB_DATABASE || process.env.DB_NAME || 'plasma_connect');
const dbUser = hasPrimaryDbHost
  ? (process.env.DB_USER || 'root')
  : (process.env.TIDB_USER || process.env.DB_USER || 'root');
const dbPassword = hasPrimaryDbHost
  ? (process.env.DB_PASSWORD ?? '')
  : (process.env.TIDB_PASSWORD ?? process.env.DB_PASSWORD ?? '');
const explicitSsl = process.env.DB_SSL;
const isTiDbTarget = dbHost.includes('tidbcloud.com') || dbPort === 4000;
const dbSsl = explicitSsl !== undefined
  ? String(explicitSsl).toLowerCase() === 'true'
  : isTiDbTarget;

module.exports = {
  port: Number(process.env.PORT || 8000),
  jwtSecret: process.env.JWT_SECRET || 'change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    host: dbHost,
    port: dbPort,
    database: dbName,
    username: dbUser,
    password: dbPassword,
    dialect: 'mysql',
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  },
  tidbFallback: process.env.TIDB_HOST
    ? {
        host: process.env.TIDB_HOST,
        port: Number(process.env.TIDB_PORT || 4000),
        database: process.env.TIDB_DATABASE || dbName,
        username: process.env.TIDB_USER || dbUser,
        password: process.env.TIDB_PASSWORD || '',
        dialect: 'mysql',
        logging: process.env.DB_LOGGING === 'true' ? console.log : false,
      }
    : null,
  dbSsl,
  dbSslRejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED ?? 'true').toLowerCase() !== 'false',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3500',
};
