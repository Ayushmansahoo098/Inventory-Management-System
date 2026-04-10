import { body } from 'express-validator';
import Supplier from '../models/Supplier.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginateQuery } from '../utils/paginate.js';
import { escapeRegex } from '../utils/query.js';
import { serializeDocument } from '../utils/serializers.js';
import { createAuditLog } from '../services/auditService.js';

export const supplierValidators = [
  body('name').trim().notEmpty().withMessage('Supplier name is required'),
  body('contactPerson').optional().isString().trim(),
  body('email').optional({ nullable: true, checkFalsy: true }).isEmail().withMessage('Invalid supplier email').normalizeEmail(),
  body('phone').optional().isString().trim(),
  body('address').optional().isString().trim(),
  body('notes').optional().isString().trim()
];

export const listSuppliers = asyncHandler(async (req, res) => {
  const search = req.query.search ? escapeRegex(req.query.search) : '';
  const includeInactive = req.query.includeInactive === 'true';
  const filter = {};

  if (search) {
    filter.$or = [{ name: { $regex: search, $options: 'i' } }, { contactPerson: { $regex: search, $options: 'i' } }];
  }

  if (!includeInactive) {
    filter.isActive = true;
  }

  const { items, pagination } = await paginateQuery({
    model: Supplier,
    filter,
    query: req.query,
    sort: 'name'
  });

  res.json({
    success: true,
    data: items.map(serializeDocument),
    pagination
  });
});

export const createSupplier = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const duplicate = await Supplier.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, 'i') });
  if (duplicate) {
    throw new ApiError(409, 'Supplier already exists');
  }

  const supplier = await Supplier.create({
    ...req.body,
    createdBy: req.user._id,
    updatedBy: req.user._id
  });

  await createAuditLog({
    action: 'SUPPLIER_CREATE',
    entityType: 'Supplier',
    entityId: supplier._id,
    actor: req.user._id,
    message: `Created supplier ${supplier.name}`,
    afterState: serializeDocument(supplier)
  });

  res.status(201).json({
    success: true,
    message: 'Supplier created successfully',
    data: serializeDocument(supplier)
  });
});

export const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);
  if (!supplier) {
    throw new ApiError(404, 'Supplier not found');
  }

  const duplicate = await Supplier.findOne({
    _id: { $ne: supplier._id },
    name: new RegExp(`^${escapeRegex(req.body.name)}$`, 'i')
  });
  if (duplicate) {
    throw new ApiError(409, 'Supplier already exists');
  }

  const beforeState = serializeDocument(supplier);
  Object.assign(supplier, req.body, { updatedBy: req.user._id });
  await supplier.save();

  await createAuditLog({
    action: 'SUPPLIER_UPDATE',
    entityType: 'Supplier',
    entityId: supplier._id,
    actor: req.user._id,
    message: `Updated supplier ${supplier.name}`,
    beforeState,
    afterState: serializeDocument(supplier)
  });

  res.json({
    success: true,
    message: 'Supplier updated successfully',
    data: serializeDocument(supplier)
  });
});

export const deleteSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);
  if (!supplier) {
    throw new ApiError(404, 'Supplier not found');
  }

  const beforeState = serializeDocument(supplier);
  supplier.isActive = false;
  supplier.updatedBy = req.user._id;
  await supplier.save();

  await createAuditLog({
    action: 'SUPPLIER_DELETE',
    entityType: 'Supplier',
    entityId: supplier._id,
    actor: req.user._id,
    message: `Deactivated supplier ${supplier.name}`,
    beforeState,
    afterState: serializeDocument(supplier)
  });

  res.json({
    success: true,
    message: 'Supplier deactivated successfully'
  });
});

