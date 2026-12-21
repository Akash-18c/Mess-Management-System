const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');



const CATEGORY_ICONS = {
  meal:    '🍽️',
  expense: '🛒',
  payment: '💳',
  bill:    '📄',
  notice:  '📢',
  general: '⚡',
};

async function sendPushToAll({ title, body, tag, url = '/' }) {
  try {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      console.log('[Push] VAPID keys not set, skipping push');
      return;
    }
    webpush.setVapidDetails(
      process.env.VAPID_EMAIL || 'mailto:admin@example.com',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    const subs = await PushSubscription.find({}).lean();
    console.log(`[Push] Sending to ${subs.length} subscription(s): ${title}`);
    const payload = JSON.stringify({ title, body, tag, url });
    await Promise.allSettled(
      subs.map(s =>
        webpush.sendNotification(s.subscription, payload).catch(async err => {
          console.error('[Push] send error:', err.statusCode, err.message);
          if (err.statusCode === 410 || err.statusCode === 404) {
            await PushSubscription.deleteOne({ _id: s._id });
          }
        })
      )
    );
  } catch (err) { console.error('[Push] sendPushToAll error:', err.message); }
}

/**
 * Push a notification — only for manager/member actions, never admin.
 */
async function pushNotification({ user, message, category = 'general', month, year }) {
  if (!user || user.role === 'admin') return;
  try {
    const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };
    const now = new Date();
    const m = month || (now.getMonth() + 1);
    const y = year  || now.getFullYear();
    const expiresAt = new Date(y, m, 1, 0, 0, 0);
    const actorName = rn(user.name);

    await Notification.create({ message, category, actorName, actorRole: user.role, month: m, year: y, expiresAt });

    const icon = CATEGORY_ICONS[category] || '⚡';
    await sendPushToAll({
      title: `${icon} The Messy Kitchen`,
      body: `${actorName}: ${message}`,
      tag: category,
      url: '/',
    });
  } catch { /* non-critical */ }
}

module.exports = { pushNotification };
