const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const callRoutes = require('./routes/calls');
const debriefRoutes = require('./routes/debriefs');
const workspaceRoutes = require('./routes/workspace');
const exportRoutes = require('./routes/exports');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/debriefs', debriefRoutes);
app.use('/api/workspace', workspaceRoutes);
app.use('/api/export', exportRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;