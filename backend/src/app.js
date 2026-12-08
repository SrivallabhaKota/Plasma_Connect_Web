const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { corsOriginValidator } = require('./config/cors');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
  }),
);

app.use(express.json());

app.use('/api', routes);
app.use('/api/v1', routes);

app.use(errorHandler);

module.exports = app;
