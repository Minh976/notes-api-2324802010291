const router = require('express').Router();
const Note = require('../models/note');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = { owner: req.user.sub };
  if (req.query.tag) filter.tags = String(req.query.tag);
  res.json(await Note.find(filter).sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  const { title, content, tags } = req.body || {};
  if (typeof title !== 'string' || !title.trim())
    return res.status(400).json({ error: 'Title bat buoc' });

  const note = await Note.create({
    title: title.trim(),
    content: typeof content === 'string' ? content : '',
    tags: Array.isArray(tags) ? tags.filter(x => typeof x === 'string') : [],
    owner: req.user.sub
  });
  res.status(201).json(note);
});

router.get('/:id', async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, owner: req.user.sub });
  if (!note) return res.status(404).json({ error: 'Khong tim thay ghi chu' });
  res.json(note);
});

router.put('/:id', async (req, res) => {
  const { title, content, tags } = req.body || {};
  const update = {};
  if (typeof title === 'string') update.title = title.trim();
  if (typeof content === 'string') update.content = content;
  if (Array.isArray(tags) && tags.every(x => typeof x === 'string')) update.tags = tags;

  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.sub },
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!note) return res.status(404).json({ error: 'Khong tim thay ghi chu' });
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  const note = await Note.findOneAndDelete({
    _id: req.params.id,
    owner: req.user.sub
  });
  if (!note) return res.status(404).json({ error: 'Khong tim thay ghi chu' });
  res.status(204).end();
});

module.exports = router;
