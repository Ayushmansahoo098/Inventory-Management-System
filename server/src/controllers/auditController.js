import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';

export const listAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.entityType) {
    filter.entityType = req.query.entityType;
  }
  if (req.query.action) {
    filter.action = req.query.action;
  }
  if (req.query.actor) {
    filter.actor = req.query.actor;
  }

  const { items, pagination } = await paginateQuery({
    model: AuditLog,
    filter,
    query: req.query,
    sort: '-createdAt',
    populate: ['actor']
  });

  res.json({
    success: true,
    data: items.map((item) => item.toObject({ virtuals: true })),
    pagination
  });
});

