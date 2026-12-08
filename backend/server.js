const http = require('http');
const net = require('net');
const env = require('./src/config/env');

function isTcpReachable(host, port, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (reachable) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(reachable);
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

async function resolveDatabaseTarget() {
  const isLocalHost = env.db.host === 'localhost' || env.db.host === '127.0.0.1';
  if (!isLocalHost || !env.tidbFallback) {
    return;
  }

  const localReachable = await isTcpReachable(env.db.host, env.db.port);
  if (localReachable) {
    console.log(`Connected target: Local MySQL (${env.db.host}:${env.db.port})`);
    return;
  }

  console.log(`Local MySQL (${env.db.host}:${env.db.port}) not reachable; switching to TiDB Cloud (${env.tidbFallback.host}:${env.tidbFallback.port})`);
  env.db = { ...env.tidbFallback };
  env.dbSsl = true;
}

async function startServer() {
  try {
    await resolveDatabaseTarget();

    const app = require('./src/app');
    const { sequelize } = require('./src/models');
    const { runMigrations } = require('./db/migrationRunner');
    const seedAdmin = require('./src/seeders/adminSeeder');
    const { initSocket } = require('./src/socket');

    await sequelize.authenticate();
    await runMigrations(sequelize);
    await seedAdmin();

    const server = http.createServer(app);
    initSocket(server);

    server.listen(env.port, () => {
      console.log(`Plasma Connect API running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to boot server:', error);
    process.exit(1);
  }
}

startServer();
