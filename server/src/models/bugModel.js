const mongoose = require('mongoose');
const bugSchema = mongoose.Schema({
  title: { type: String, required: true },
  steps: { type: String, required: true },
  expected: { type: String, required: true },
  actual: { type: String, required: true },
  env: { type: String, required: true },
  screenshotName: { type: String },
  status: { type: String, enum: ['Open', 'Investigating', 'Fixed', 'Verified', 'Reopened'], default: 'Open' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  assignee: { type: String, default: 'Unassigned' },
  passCount: { type: Number, default: 0 },
  failCount: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
module.exports = mongoose.model('Bug', bugSchema);
