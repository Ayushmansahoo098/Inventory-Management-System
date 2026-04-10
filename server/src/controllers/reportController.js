import { asyncHandler } from '../utils/asyncHandler.js';
import {
  buildInventoryCsv,
  buildInventoryReport,
  buildMovementCsv,
  buildMovementReport
} from '../services/reportService.js';
import { buildDashboardOverview } from '../services/dashboardService.js';

export const getReportSummary = asyncHandler(async (req, res) => {
  const [dashboard, inventoryReport, movementReport] = await Promise.all([
    buildDashboardOverview(),
    buildInventoryReport(),
    buildMovementReport({ query: req.query })
  ]);

  res.json({
    success: true,
    data: {
      dashboard,
      inventoryTotals: inventoryReport.totals,
      movementTotals: movementReport.totals
    }
  });
});

export const getInventoryReport = asyncHandler(async (req, res) => {
  const report = await buildInventoryReport();
  const lowStockOnly = req.query.lowStockOnly === 'true';
  const outOfStockOnly = req.query.outOfStockOnly === 'true';

  let rows = report.rows;
  if (lowStockOnly) {
    rows = rows.filter((row) => row.inventoryStatus === 'Low Stock');
  }
  if (outOfStockOnly) {
    rows = rows.filter((row) => row.inventoryStatus === 'Out of Stock');
  }

  res.json({
    success: true,
    data: rows,
    totals: report.totals
  });
});

export const getMovementReport = asyncHandler(async (req, res) => {
  const report = await buildMovementReport({ query: req.query });
  res.json({
    success: true,
    data: report.rows,
    totals: report.totals
  });
});

export const exportReport = asyncHandler(async (req, res) => {
  const type = req.query.type || 'inventory';

  if (type === 'movements') {
    const report = await buildMovementReport({ query: req.query });
    const csv = buildMovementCsv(report.rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-movements.csv"');
    return res.send(csv);
  }

  const report = await buildInventoryReport();
  const csv = buildInventoryCsv(report.rows);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.csv"');
  return res.send(csv);
});

