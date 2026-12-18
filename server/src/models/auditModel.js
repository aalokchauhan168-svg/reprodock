const mongoose = require('mongoose');
const auditSchema = mongoose.Schema({
  bugId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug', required: true },
  action: { type: String, required: true },
  details: { type: String },
  performedBy: { type: String, default: 'System/User' }
}, { timestamps: true });
module.exports = mongoose.model('AuditLog', auditSchema);
