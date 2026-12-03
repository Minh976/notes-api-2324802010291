const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRouter = require('./routes/auth');
const notesRouter = require('./routes/notes');

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ message: 'Notes API is running' }));

app.use('/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}), authRouter);

app.use('/notes', notesRouter);

app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.name === 'ValidationError' || err.name === 'CastError')
    return res.status(400).json({ error: 'Du lieu khong hop le' });
  if (err.code === 11000)
    return res.status(409).json({ error: 'Du lieu da ton tai' });
  res.status(500).json({ error: 'Loi may chu' });
});

module.exports = app;
