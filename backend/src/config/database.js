const { Sequelize } = require('sequelize');
const env = require('./env');

const sequelizeConfig = {
  ...env.db,
  define: {
    underscored: true,
    freezeTableName: true,
    timestamps: true,
  },
};

if (env.dbSsl) {
  sequelizeConfig.dialectOptions = {
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: env.dbSslRejectUnauthorized,
    },
  };
}

const sequelize = new Sequelize(sequelizeConfig);

module.exports = sequelize;
