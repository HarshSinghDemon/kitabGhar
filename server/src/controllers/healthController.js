import asyncHandler from '../utils/asyncHandler.js';
import { getSystemHealth } from '../services/healthService.js';

export const checkHealth = asyncHandler(async (_req, res) => {
  const health = await getSystemHealth();
  const statusCode = health.status === 'ok' ? 200 : 503;

  res.status(statusCode).json({
    success: health.status === 'ok',
    data: health,
  });
});

export default checkHealth;
