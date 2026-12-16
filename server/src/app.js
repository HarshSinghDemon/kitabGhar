import cookieParser from 'cookie-parser';
import express from 'express';
import morgan from 'morgan';
import env from './config/env.js';
import applySecurityMiddleware from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

export function createApp() {
  const app = express();

  applySecurityMiddleware(app);

  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: `${env.appName} API is running`,
      healthUrl: `${env.apiPrefix}/health`,
    });
  });

  app.use(env.apiPrefix, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
