const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const auth = require('../middleware/auth');

// Require authentication for all chat routes
router.use(auth);

// List chats for the authenticated user
router.get('/', async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.user._id }).sort({ updatedAt: -1 }).limit(100);
    res.json(chats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new chat for the authenticated user
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    const chat = await Chat.create({ title: title || 'New Chat', userId: req.user._id });
    res.json(chat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific chat (must belong to user)
router.get('/:id', async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat || String(chat.userId) !== String(req.user._id)) return res.status(404).json({ error: 'Not found' });
    res.json(chat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Append a message to a chat (must belong to user)
router.post('/:id/messages', async (req, res) => {
  try {
    const { sender, content } = req.body;
    const chat = await Chat.findById(req.params.id);
    if (!chat || String(chat.userId) !== String(req.user._id)) return res.status(404).json({ error: 'Not found' });
    chat.messages.push({ sender, content });
    await chat.save();
    res.json(chat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete all chats for the authenticated user (must come BEFORE /:id route)
router.delete('/', async (req, res) => {
  try {
    console.log('Deleting all chats for user:', req.user._id);
    const result = await Chat.deleteMany({ userId: req.user._id });
    console.log('Delete result:', result);
    res.json({ ok: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Error deleting all chats:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a chat (must belong to user)
router.delete('/:id', async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat || String(chat.userId) !== String(req.user._id)) return res.status(404).json({ error: 'Not found' });
    await Chat.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
