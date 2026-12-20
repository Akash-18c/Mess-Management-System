const express = require('express');
const Bill = require('../models/Bill');
const Meal = require('../models/Meal');
const Payment = require('../models/Payment');
const MonthlySummary = require('../models/MonthlySummary');
const OtherCharge = require('../models/OtherCharge');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');
const { pushNotification } = require('../utils/notify');

const router = express.Router();
router.use(auth);

// Member — only their own bill — MUST be before /:month/:year to avoid 'my' matching :month
router.get('/my/:month/:year', async (req, res) => {
  try {
    const bill = await Bill.findOne({ memberId: req.user._id, month: req.params.month, year: req.params.year })
      .populate('memberId', 'name room email');
    res.json(bill || null);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Manager/Admin — all bills for a month
router.get('/:month/:year', requireRole('admin', 'manager'), async (req, res) => {
  try {
    const bills = await Bill.find({ month: req.params.month, year: req.params.year })
      .populate('memberId', 'name room email');
    res.json(bills);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/generate/:month/:year', requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { month, year } = req.params;
    const summary = await MonthlySummary.findOne({ month, year });
    const mealRate = summary?.mealRate || 0;
    const masiRec = await require('../models/MasiSalary').findOne({ month, year });
    const masiPerMember = masiRec?.perMemberAmount || 0;
    const otherSharedCharge = summary?.otherPaidPerMember || 0;
    const gasCharge  = 0;
    const riceCharge = 0;

    const members = await User.find({ isActive: true });
    const allOtherCharges = await OtherCharge.find({ month, year });
    const bills = [];

    for (const member of members) {
      const meals = await Meal.find({ month, year, memberId: member._id, isOff: false });
      let lunch = 0, dinner = 0, guestMeals = 0;
      meals.forEach(m => {
        if (m.lunch) lunch++;
        if (m.dinner) dinner++;
        guestMeals += m.guestMeals || 0;
      });
      const mealCount   = lunch + dinner;
      const guestCharge = parseFloat((guestMeals * mealRate).toFixed(2));
      const mealCost    = parseFloat(((mealCount + guestMeals) * mealRate).toFixed(2));

      const memberOtherCharges = allOtherCharges.filter(c => c.memberId.toString() === member._id.toString());
      const otherCharges = parseFloat(memberOtherCharges.reduce((s, c) => s + c.amount, 0).toFixed(2));

      // totalBill = mealCost + masi + otherSharedCharge + gas + rice + individual otherCharges
      const totalBill = parseFloat((mealCost + masiPerMember + otherSharedCharge + gasCharge + riceCharge + otherCharges).toFixed(2));

      const payments = await Payment.find({ memberId: member._id, month, year });
      const advance   = parseFloat(payments.reduce((s, p) => s + p.amount, 0).toFixed(2));
      const dueAmount = parseFloat((totalBill - advance).toFixed(2));

      const bill = await Bill.findOneAndUpdate(
        { memberId: member._id, month, year },
        { mealCount, breakfastCount: 0, lunchCount: lunch, dinnerCount: dinner,
          mealRate, guestMeals, guestCharge, mealCost, otherCharges, otherSharedCharge,
          gasCharge, riceCharge, masiSalary: masiPerMember, advance, totalBill, dueAmount,
          generatedBy: req.user._id },
        { upsert: true, new: true }
      );
      bills.push(bill);
    }
    await pushNotification({ user: req.user, message: `Generated bills for ${new Date(0, month-1).toLocaleString('en',{month:'long'})} ${year}`, category: 'bill', month: +month, year: +year });
    res.json(bills);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Settlement calculation for a month (also accessible to ex-managers who are now members)
router.get('/settlement/:month/:year', async (req, res) => {
  // Members can only access months where they were the manager OR have been granted settlement access
  if (req.user.role === 'member') {
    const MonthAssignment = require('../models/MonthAssignment');
    const assignment = await MonthAssignment.findOne({ month: req.params.month, year: req.params.year }).lean();
    const isManager = assignment?.managerId?.toString() === req.user._id.toString();
    const hasAccess = assignment?.settlementAccessId?.toString() === req.user._id.toString();
    if (!isManager && !hasAccess) return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const { month, year } = req.params;
    const SettlementCheck = require('../models/SettlementCheck');
    const [bills, summary, checks, activeCount] = await Promise.all([
      Bill.find({ month, year }).populate('memberId', 'name room'),
      MonthlySummary.findOne({ month, year }).lean(),
      SettlementCheck.find({ month, year }).lean(),
      User.countDocuments({ isActive: true }),
    ]);

    // Previous month carry-forward
    let prevMonth = parseInt(month) - 1, prevYear = parseInt(year);
    if (prevMonth === 0) { prevMonth = 12; prevYear -= 1; }
    const prevSummary = await MonthlySummary.findOne({ month: prevMonth, year: prevYear }).lean();
    const prevBalance = parseFloat((prevSummary?.messBalance || 0).toFixed(2));

    const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || '—'); };

    const refundMembers = [];
    const dueMembers = [];
    let totalRefund = 0, totalDueCollected = 0;

    bills.forEach(b => {
      const due = b.dueAmount ?? 0;
      const name = rn(b.memberId?.name);
      const chk = checks.find(c => c.memberId.toString() === b.memberId?._id?.toString());
      if (due < 0) {
        const refAmt = parseFloat(Math.abs(due).toFixed(2));
        totalRefund += refAmt;
        refundMembers.push({ memberId: b.memberId?._id, name, room: b.memberId?.room, amount: refAmt, paid: chk?.paid ?? false });
      } else if (due > 0) {
        totalDueCollected += due;
        dueMembers.push({ memberId: b.memberId?._id, name, room: b.memberId?.room, amount: parseFloat(due.toFixed(2)), paid: chk?.paid ?? false });
      }
    });

    totalRefund        = parseFloat(totalRefund.toFixed(2));
    totalDueCollected  = parseFloat(totalDueCollected.toFixed(2));

    // Total pool = mess balance (collected - expenses) + prev carry-forward + all due amounts from members
    const messBalance      = parseFloat((summary?.messBalance || 0).toFixed(2));
    const totalPool        = parseFloat((messBalance + prevBalance + totalDueCollected).toFixed(2));
    const balAfterRefund   = parseFloat((totalPool - totalRefund).toFixed(2));
    // Masi = ₹400 per active member
    const masiPerMember    = 400;
    const masiSalary       = parseFloat((masiPerMember * activeCount).toFixed(2));
    const extraBalance     = parseFloat((balAfterRefund - masiSalary).toFixed(2));

    res.json({
      messBalance, prevBalance, totalDueCollected, totalPool,
      totalRefund, refundMembers, dueMembers,
      balAfterRefund, masiPerMember, masiSalary, activeCount, extraBalance,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Toggle settlement checklist — also accessible to ex-managers (members who managed that month) or have settlement access
router.patch('/settlement/check/:month/:year/:memberId', async (req, res) => {
  if (req.user.role === 'member') {
    const MonthAssignment = require('../models/MonthAssignment');
    const assignment = await MonthAssignment.findOne({ month: req.params.month, year: req.params.year }).lean();
    const isManager = assignment?.managerId?.toString() === req.user._id.toString();
    const hasAccess = assignment?.settlementAccessId?.toString() === req.user._id.toString();
    if (!isManager && !hasAccess) return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const { month, year, memberId } = req.params;
    const { paid, type } = req.body;
    const SettlementCheck = require('../models/SettlementCheck');
    const doc = await SettlementCheck.findOneAndUpdate(
      { memberId, month, year },
      { paid: !!paid, type, updatedBy: req.user._id },
      { upsert: true, new: true }
    );
    res.json(doc);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.get('/:memberId/:month/:year', async (req, res) => {
  try {
    const { memberId, month, year } = req.params;
    if (req.user.role === 'member' && req.user._id.toString() !== memberId)
      return res.status(403).json({ message: 'Forbidden' });
    const bill = await Bill.findOne({ memberId, month, year }).populate('memberId', 'name room email');
    res.json(bill);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
