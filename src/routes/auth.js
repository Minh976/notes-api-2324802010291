const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

function credentials(body) {
  const { email, password } = body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return null;
  return { email: email.trim().toLowerCase(), password };
}

router.post('/register', async (req, res) => {
  const cred = credentials(req.body);
  if (!cred) return res.status(400).json({ error: 'Email hoac mat khau khong hop le' });
  if (await User.exists({ email: cred.email }))
    return res.status(409).json({ error: 'Email da ton tai' });

  const passwordHash = await bcrypt.hash(cred.password, 10);
  const user = await User.create({ email: cred.email, passwordHash });
  res.status(201).json({ id: user._id, email: user.email });
});

router.post('/login', async (req, res) => {
  const cred = credentials(req.body);
  const user = cred && await User.findOne({ email: cred.email });
  const ok = user && await bcrypt.compare(cred.password, user.passwordHash);

  if (!ok) return res.status(401).json({ error: 'Sai email hoac mat khau' });

  const token = jwt.sign(
    { sub: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ token });
});

module.exports = router;
