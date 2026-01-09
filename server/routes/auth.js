const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
// Control whether users must verify their email before logging in.
const REQUIRE_EMAIL_VERIFICATION = process.env.REQUIRE_EMAIL_VERIFICATION === 'true';

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already in use' });
    const user = await User.createUser({ name, email, password });

    // create verification token and send email (or log)
    const vtoken = user.createVerificationToken();
    await user.save();
    const verifyLink = `${FRONTEND_URL}/verify-email?token=${vtoken}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your email',
      text: `Click to verify: ${verifyLink}`,
      html: `<p>Click to verify: <a href="${verifyLink}">${verifyLink}</a></p>`
    });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ user: { id: user._id, name: user.name, email: user.email, emailVerified: user.emailVerified }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await user.verifyPassword(password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    if (REQUIRE_EMAIL_VERIFICATION && !user.emailVerified) return res.status(403).json({ error: 'Email not verified' });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ user: { id: user._id, name: user.name, email: user.email, emailVerified: user.emailVerified }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify email: GET /api/auth/verify?token=...
router.get('/verify', async (req, res) => {
  try {
    const token = req.query.token;
    if (!token) return res.status(400).json({ error: 'Missing token' });
    const user = await User.findOne({ verificationToken: token });
    if (!user) return res.status(400).json({ error: 'Invalid token' });
    user.emailVerified = true;
    user.verificationToken = null;
    await user.save();
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Request password reset
router.post('/request-reset', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Missing email' });
    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ ok: true }); // don't reveal existence
    const rtoken = user.createResetToken();
    await user.save();
    const resetLink = `${FRONTEND_URL}/reset-password?token=${rtoken}`;
    await sendEmail({
      to: user.email,
      subject: 'Password reset',
      text: `Reset link: ${resetLink}`,
      html: `<p>Reset link: <a href="${resetLink}">${resetLink}</a></p>`
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Perform password reset
router.post('/reset', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Missing fields' });
    const user = await User.findOne({ resetToken: token, resetTokenExpiry: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });
    await user.setPassword(password);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
