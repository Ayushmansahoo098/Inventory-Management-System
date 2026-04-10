import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import Product from '../models/Product.js';
import StockTransaction from '../models/StockTransaction.js';
import AuditLog from '../models/AuditLog.js';
import { connectDB } from '../config/db.js';
import { createAuditLog } from '../services/auditService.js';
import { normalizeStockMovement } from '../utils/inventory.js';

dotenv.config();

const usersSeed = [
  { name: 'Ava Admin', email: 'admin@inventory.local', password: 'Admin123!', role: 'Admin' },
  { name: 'Maya Manager', email: 'manager@inventory.local', password: 'Manager123!', role: 'Manager' },
  { name: 'Noah Staff', email: 'staff@inventory.local', password: 'Staff123!', role: 'Staff' }
];

const categoriesSeed = [
  { name: 'Electronics', description: 'Devices and accessories' },
  { name: 'Stationery', description: 'Office and school supplies' },
  { name: 'Furniture', description: 'Desks, chairs, storage' },
  { name: 'Apparel', description: 'Clothing, uniforms, and wear' },
  { name: 'Pantry', description: 'Food and pantry supplies' }
];

const suppliersSeed = [
  {
    name: 'Nova Traders',
    contactPerson: 'Riya Sharma',
    email: 'sales@novatraders.com',
    phone: '+91 98765 43210',
    address: 'Mumbai, India'
  },
  {
    name: 'Northwind Supplies',
    contactPerson: 'Arjun Mehta',
    email: 'hello@northwind.com',
    phone: '+91 90000 11111',
    address: 'Delhi, India'
  },
  {
    name: 'Techtronics Global',
    contactPerson: 'David Chen',
    email: 'contact@techtronics.com',
    phone: '+1 555-010-2938',
    address: 'San Jose, CA, USA'
  },
  {
    name: 'Office Comforts',
    contactPerson: 'Sarah Jenkins',
    email: 'support@officecomforts.net',
    phone: '+44 20 7946 0958',
    address: 'London, UK'
  }
];

const upsertUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    existing.name = payload.name;
    existing.role = payload.role;
    existing.password = payload.password;
    existing.isActive = true;
    await existing.save();
    return existing;
  }

  return User.create(payload);
};

const upsertNamedDocument = async (Model, selector, payload) => {
  const existing = await Model.findOne(selector);
  if (existing) {
    Object.assign(existing, payload, { isActive: true });
    await existing.save();
    return existing;
  }

  return Model.create(payload);
};

const seed = async () => {
  await connectDB();

  const users = [];
  for (const user of usersSeed) {
    users.push(await upsertUser(user));
  }

  const categories = [];
  for (const category of categoriesSeed) {
    categories.push(
      await upsertNamedDocument(Category, { name: category.name }, {
        ...category,
        createdBy: users[0]._id,
        updatedBy: users[0]._id
      })
    );
  }

  const suppliers = [];
  for (const supplier of suppliersSeed) {
    suppliers.push(
      await upsertNamedDocument(Supplier, { name: supplier.name }, {
        ...supplier,
        createdBy: users[0]._id,
        updatedBy: users[0]._id
      })
    );
  }

  const productsSeed = [
    {
      name: 'Wireless Keyboard',
      sku: 'ELEC-KB-1001',
      category: categories[0]._id,
      supplier: suppliers[0]._id,
      quantity: 28,
      costPrice: 1200,
      sellingPrice: 1799,
      reorderLevel: 10,
      unit: 'pcs',
      description: 'Slim wireless keyboard with rechargeable battery',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    },
    {
      name: 'A4 Copy Paper',
      sku: 'STAT-PAPER-2001',
      category: categories[1]._id,
      supplier: suppliers[1]._id,
      quantity: 4,
      costPrice: 180,
      sellingPrice: 260,
      reorderLevel: 10,
      unit: 'ream',
      description: 'Premium bright white copy paper',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1512295767273-ac109ac3acfa?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    },
    {
      name: 'Ergonomic Office Chair',
      sku: 'FURN-CH-3001',
      category: categories[2]._id,
      supplier: suppliers[3]._id,
      quantity: 15,
      costPrice: 4500,
      sellingPrice: 8999,
      reorderLevel: 5,
      unit: 'pcs',
      description: 'Adjustable ergonomic chair with lumbar support',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    },
    {
      name: 'Bluetooth Mouse',
      sku: 'ELEC-MS-1002',
      category: categories[0]._id,
      supplier: suppliers[2]._id,
      quantity: 50,
      costPrice: 600,
      sellingPrice: 1299,
      reorderLevel: 15,
      unit: 'pcs',
      description: 'Silent click wireless bluetooth mouse',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    },
    {
      name: 'Company Logo Hoodie',
      sku: 'APP-HD-4001',
      category: categories[3]._id,
      supplier: suppliers[1]._id,
      quantity: 120,
      costPrice: 850,
      sellingPrice: 1500,
      reorderLevel: 30,
      unit: 'pcs',
      description: 'Comfortable cotton blend hoodie with embroidered logo',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    },
    {
      name: 'Premium Espresso Beans',
      sku: 'PANT-CF-5001',
      category: categories[4]._id,
      supplier: suppliers[0]._id,
      quantity: 8,
      costPrice: 1200,
      sellingPrice: 1800,
      reorderLevel: 10,
      unit: 'kg',
      description: 'Dark roast espresso beans for the office coffee machine',
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=1200&q=80',
      createdBy: users[0]._id,
      updatedBy: users[0]._id
    }
  ];

  const products = [];
  for (const product of productsSeed) {
    const existing = await Product.findOne({ sku: product.sku });
    if (existing) {
      Object.assign(existing, product, { isArchived: false, archivedAt: null });
      await existing.save();
      products.push(existing);
    } else {
      products.push(await Product.create(product));
    }
  }

  const hasTransactions = await StockTransaction.countDocuments({});
  if (!hasTransactions) {
    const transactions = [];
    for (const product of products) {
      const movement = normalizeStockMovement({ type: 'STOCK_IN', quantity: product.quantity });
      const transaction = await StockTransaction.create({
        product: product._id,
        type: 'STOCK_IN',
        quantity: product.quantity,
        direction: null,
        delta: movement,
        previousQuantity: 0,
        resultingQuantity: product.quantity,
        note: 'Initial seed stock',
        reference: 'SEED',
        performedBy: users[0]._id
      });
      transactions.push(transaction);
      await createAuditLog({
        action: 'SEED_STOCK',
        entityType: 'StockTransaction',
        entityId: transaction._id,
        actor: users[0]._id,
        message: `Seeded stock for ${product.name}`,
        beforeState: { quantity: 0 },
        afterState: { quantity: product.quantity }
      });
    }
    console.log(`Seeded ${transactions.length} stock transactions`);
  }

  await AuditLog.create({
    action: 'SEED_COMPLETE',
    entityType: 'System',
    message: 'Demo data has been seeded',
    metadata: {
      users: users.length,
      categories: categories.length,
      suppliers: suppliers.length,
      products: products.length
    }
  });

  console.log('Demo data seeded successfully');
  console.log('Admin login: admin@inventory.local / Admin123!');
  console.log('Manager login: manager@inventory.local / Manager123!');
  console.log('Staff login: staff@inventory.local / Staff123!');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});

