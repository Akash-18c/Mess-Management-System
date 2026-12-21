const express = require('express');
const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Save push subscription for this device
router.post('/push-subscribe', async (req, res) => {
  try {
    const { subscription } = req.body;
    if (!subscription?.endpoint) return res.status(400).json({ message: 'Invalid subscription' });
    await PushSubscription.findOneAndUpdate(
      { userId: req.user._id, 'subscription.endpoint': subscription.endpoint },
      { userId: req.user._id, subscription, userAgent: req.headers['user-agent'] || '' },
      { upsert: true, new: true }
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Remove push subscription (on logout or permission revoke)
router.post('/push-unsubscribe', async (req, res) => {
  try {
    const { endpoint } = req.body;
    if (endpoint) await PushSubscription.deleteOne({ userId: req.user._id, 'subscription.endpoint': endpoint });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Expose VAPID public key to frontend
router.get('/vapid-key', (req, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
});

// GET current month's notifications only, with unread flag for current user
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year  = now.getFullYear();
    const uid = req.user._id;
    // Show broadcast (targetUserId null) + notifications targeted to this user
    const notes = await Notification.find({
      month, year,
      $or: [{ targetUserId: null }, { targetUserId: uid }],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(notes.map(n => ({ ...n, isRead: n.readBy.map(String).includes(uid.toString()) })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Mark all as read — MUST be before /:id/read to avoid 'read-all' matching :id
router.patch('/read-all', async (req, res) => {
  try {
    const now = new Date();
    await Notification.updateMany(
      { month: now.getMonth() + 1, year: now.getFullYear() },
      { $addToSet: { readBy: req.user._id } }
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Mark one as read
router.patch('/:id/read', async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user._id } });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
