const Application = require('../models/Application');
const { STATUSES } = Application;
const { ApiError } = require('../middleware/errorHandler');

const FIELDS = ['company', 'role', 'status', 'priority', 'location', 'jobUrl', 'appliedDate', 'notes'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Wraps async handlers so rejections reach the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.list = wrap(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) {
    if (!STATUSES.includes(status)) throw new ApiError(400, 'Invalid status filter');
    filter.status = status;
  }
  if (q && typeof q === 'string') {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  const items = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.json(items);
});

exports.stats = wrap(async (req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { stats[r._id] = r.count; });
  res.json({ total: Object.values(stats).reduce((a, b) => a + b, 0), byStatus: stats });
});

exports.get = wrap(async (req, res) => {
  const doc = await Application.findById(req.params.id);
  if (!doc) throw new ApiError(404, 'Application not found');
  res.json(doc);
});

exports.create = wrap(async (req, res) => {
  const doc = await Application.create(pick(req.body));
  res.status(201).json(doc);
});

exports.update = wrap(async (req, res) => {
  const doc = await Application.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Application not found');
  res.json(doc);
});

exports.remove = wrap(async (req, res) => {
  const doc = await Application.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Application not found');
  res.status(204).end();
});
