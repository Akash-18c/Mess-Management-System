const mongoose = require('mongoose');

const settlementCheckSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month:    { type: Number, required: true },
  year:     { type: Number, required: true },
  type:     { type: String, enum: ['due', 'refund'], required: true }, // due = member owes, refund = member gets back
  paid:     { type: Boolean, default: false },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

settlementCheckSchema.index({ memberId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('SettlementCheck', settlementCheckSchema);
