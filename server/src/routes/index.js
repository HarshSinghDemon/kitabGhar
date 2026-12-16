import { Router } from 'express';
import env from '../config/env.js';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import authorRoutes from './authorRoutes.js';
import bookRoutes from './bookRoutes.js';
import cartRoutes from './cartRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import healthRoutes from './healthRoutes.js';
import integrationsRoutes from './integrationsRoutes.js';
import libraryRoutes from './libraryRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import publicRoutes from './publicRoutes.js';
import publisherRoutes from './publisherRoutes.js';
import readerRoutes from './readerRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import sharingRoutes from './sharingRoutes.js';
import subscriptionRoutes from './subscriptionRoutes.js';
import supportRoutes from './supportRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import userRoutes from './userRoutes.js';
import wishlistRoutes from './wishlistRoutes.js';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: env.appName,
      version: env.appVersion,
      phase: 'Phase 3 — Online Reader, Institutional Library, Recommendations & Analytics',
      endpoints: {
        health: `${env.apiPrefix}/health`,
        auth: `${env.apiPrefix}/auth`,
        users: `${env.apiPrefix}/users`,
        books: `${env.apiPrefix}/books`,
        uploads: `${env.apiPrefix}/uploads`,
        reader: `${env.apiPrefix}/reader`,
        sharing: `${env.apiPrefix}/sharing`,
        library: `${env.apiPrefix}/library`,
        recommendations: `${env.apiPrefix}/recommendations`,
        categories: `${env.apiPrefix}/categories`,
        authors: `${env.apiPrefix}/authors`,
        publishers: `${env.apiPrefix}/publishers`,
        reviews: `${env.apiPrefix}/reviews`,
        wishlist: `${env.apiPrefix}/wishlist`,
        cart: `${env.apiPrefix}/cart`,
        orders: `${env.apiPrefix}/orders`,
        payments: `${env.apiPrefix}/payments`,
        subscriptions: `${env.apiPrefix}/subscriptions`,
        support: `${env.apiPrefix}/support`,
        integrations: `${env.apiPrefix}/integrations`,
        public: `${env.apiPrefix}/public`,
        admin: `${env.apiPrefix}/admin`,
      },
    },
  });
});

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/books', bookRoutes);
router.use('/uploads', uploadRoutes);
router.use('/reader', readerRoutes);
router.use('/sharing', sharingRoutes);
router.use('/library', libraryRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/categories', categoryRoutes);
router.use('/authors', authorRoutes);
router.use('/publishers', publisherRoutes);
router.use('/reviews', reviewRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/support', supportRoutes);
router.use('/integrations', integrationsRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);

export default router;
