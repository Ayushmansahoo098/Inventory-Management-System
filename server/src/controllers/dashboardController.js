import { asyncHandler } from '../utils/asyncHandler.js';
import { buildDashboardOverview } from '../services/dashboardService.js';

export const getDashboardOverview = asyncHandler(async (_req, res) => {
  const overview = await buildDashboardOverview();
  res.json({
    success: true,
    data: overview
  });
});

