import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async ({
  action,
  entityType,
  entityId,
  actor,
  message,
  beforeState = null,
  afterState = null,
  metadata = {}
}) => {
  try {
    await AuditLog.create({
      action,
      entityType,
      entityId,
      actor,
      message,
      beforeState,
      afterState,
      metadata
    });
  } catch (error) {
    console.error('Audit log write failed:', error.message);
  }
};

