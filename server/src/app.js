const express = require('express');
const cors = require('cors');
const applications = require('./routes/applications');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/applications', applications);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
