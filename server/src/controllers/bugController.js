const Bug = require('../models/bugModel');
const AuditLog = require('../models/auditModel');

const getBugs = async (req, res) => {
  const bugs = await Bug.find().sort({ createdAt: -1 });
  res.json(bugs);
};
const createBug = async (req, res) => {
  const newBug = await Bug.create(req.body);
  await AuditLog.create({ bugId: newBug._id, action: 'CREATE', details: 'Bug created' });
  res.status(201).json(newBug);
};
const updateBug = async (req, res) => {
  const bug = await Bug.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  await AuditLog.create({ bugId: bug._id, action: 'UPDATE', details: `Status: ${bug.status}` });
  res.json(bug);
};
const verifyBug = async (req, res) => {
  const { passed } = req.body;
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  bug.status = passed ? 'Verified' : 'Reopened';
  if (passed) bug.passCount += 1; else bug.failCount += 1;
  await bug.save();
  await AuditLog.create({ bugId: bug._id, action: passed ? 'VERIFIED_PASS' : 'VERIFIED_FAIL', details: `Fix verification result: ${passed ? 'PASS' : 'FAIL'}` });
  res.json(bug);
};
const deleteBug = async (req, res) => {
  const deleted = await Bug.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Bug not found' });
  await AuditLog.create({ bugId: deleted._id, action: 'DELETE', details: 'Bug deleted' });
  res.json({ message: 'Bug removed' });
};
const getAuditLogs = async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(20);
  res.json(logs);
};
module.exports = { getBugs, createBug, updateBug, verifyBug, deleteBug, getAuditLogs };
