const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');

function getWebpush() {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return null;
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:admin@example.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  return webpush;
}

async function sendPush(subs, payload) {
  const wp = getWebpush();
  if (!wp || !subs.length) return;
  console.log(`[Push] Sending to ${subs.length} subscription(s)`);
  await Promise.allSettled(
    subs.map(s =>
      wp.sendNotification(s.subscription, payload).catch(async err => {
        console.error('[Push] send error:', err.statusCode, err.message);
        if (err.statusCode === 410 || err.statusCode === 404)
          await PushSubscription.deleteOne({ _id: s._id });
      })
    )
  );
}

// Send to ALL subscribed devices
async function sendPushToAll({ title, body, tag, url = '/' }) {
  try {
    const subs = await PushSubscription.find({}).lean();
    await sendPush(subs, JSON.stringify({ title, body, tag, url }));
  } catch (err) { console.error('[Push] sendPushToAll error:', err.message); }
}

// Send only to a specific user's devices
async function sendPushToUser(userId, { title, body, tag, url = '/' }) {
  try {
    const subs = await PushSubscription.find({ userId }).lean();
    await sendPush(subs, JSON.stringify({ title, body, tag, url }));
  } catch (err) { console.error('[Push] sendPushToUser error:', err.message); }
}

function rn(name) {
  const m = name?.match(/^\w+\s*\((.+)\)$/);
  return m ? m[1] : (name || '');
}

// Meal notification → only to the specific member
async function pushMealNotification({ user, memberId, memberName, marks, month, year }) {
  try {
    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year  || now.getFullYear();
    const expiresAt = new Date(y, m, 1, 0, 0, 0);
    const actorName = rn(user.name);
    const targetName = rn(memberName);
    const message = `${marks.join(' + ')} marked for you`;

    await Notification.create({ message: `${actorName} marked ${marks.join(' + ')} for ${targetName}`, category: 'meal', actorName, actorRole: user.role, month: m, year: y, expiresAt });

    await sendPushToUser(memberId, {
      title: '🍽️ Meal Updated',
      body: `${marks.join(' & ')} has been marked for you today`,
      tag: 'meal',
      url: '/member/meals',
    });
  } catch (err) { console.error('[Push] pushMealNotification error:', err.message); }
}

// Payment notification → only to the specific member who paid
async function pushPaymentNotification({ user, memberId, memberName, amount, month, year }) {
  try {
    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year  || now.getFullYear();
    const expiresAt = new Date(y, m, 1, 0, 0, 0);
    const actorName = rn(user.name);
    const targetName = rn(memberName);

    await Notification.create({ message: `Payment of ₹${amount} recorded for ${targetName}`, category: 'payment', actorName, actorRole: user.role, month: m, year: y, expiresAt });

    await sendPushToUser(memberId, {
      title: '💰 Payment Recorded',
      body: `₹${amount} has been added to your account ✅`,
      tag: 'payment',
      url: '/member/history',
    });
  } catch (err) { console.error('[Push] pushPaymentNotification error:', err.message); }
}

// Expense notification → to ALL members
async function pushExpenseNotification({ user, item, amount, category, meal, month, year }) {
  try {
    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year  || now.getFullYear();
    const expiresAt = new Date(y, m, 1, 0, 0, 0);
    const actorName = rn(user.name);

    // Pick emoji + title based on category/meal
    let emoji, title, bodyPrefix;
    if (category === 'grocery') {
      const isLunch = (meal || '').toLowerCase() === 'lunch';
      emoji      = isLunch ? '☀️' : '🌙';
      title      = isLunch ? '☀️ Lunch Expense Added' : '🌙 Dinner Expense Added';
      bodyPrefix = isLunch ? 'Lunch' : 'Dinner';
    } else if (category === 'Gas Cylinder') {
      emoji = '🔥'; title = '🔥 Gas Cylinder Added'; bodyPrefix = 'Gas Cylinder';
    } else if (category === 'Rice Bag') {
      emoji = '🌾'; title = '🌾 Rice Bag Added'; bodyPrefix = 'Rice Bag';
    } else {
      emoji = '📦'; title = '📦 Other Expense Added'; bodyPrefix = category || 'Other';
    }

    await Notification.create({
      message: `${actorName} added ${bodyPrefix} expense: ${item} (₹${amount})`,
      category: 'expense', actorName, actorRole: user.role, month: m, year: y, expiresAt,
    });

    await sendPushToAll({
      title,
      body: `${item} — ₹${amount}`,
      tag: 'expense',
      url: '/member/expenses-history',
    });
  } catch (err) { console.error('[Push] pushExpenseNotification error:', err.message); }
}

// Generic push (for notices etc.)
async function pushNotification({ user, message, category = 'general', month, year }) {
  if (!user || user.role === 'admin') return;
  try {
    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year  || now.getFullYear();
    const expiresAt = new Date(y, m, 1, 0, 0, 0);
    const actorName = rn(user.name);

    await Notification.create({ message, category, actorName, actorRole: user.role, month: m, year: y, expiresAt });

    const icons = { meal: '🍽️', expense: '🛒', payment: '💰', bill: '📄', notice: '📢', general: '⚡' };
    await sendPushToAll({
      title: `${icons[category] || '⚡'} The Messy Kitchen`,
      body: `${actorName}: ${message}`,
      tag: category,
      url: '/',
    });
  } catch { /* non-critical */ }
}

module.exports = { pushNotification, pushMealNotification, pushPaymentNotification, pushExpenseNotification, sendPushToAll, sendPushToUser };
