import { Router } from 'express';
import * as supportController from '../controllers/supportController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { uploadSupportAttachmentMiddleware } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createTicketSchema,
  replyTicketSchema,
  updateAdminTicketSchema,
} from '../validators/supportValidator.js';

const router = Router();
router.use(authenticate);

router.get('/my-tickets', supportController.listMyTickets);
router.post(
  '/tickets',
  uploadSupportAttachmentMiddleware.single('attachment'),
  validateRequest(createTicketSchema),
  supportController.createTicket
);
router.get('/tickets/:id', supportController.getTicket);
router.post(
  '/tickets/:id/reply',
  uploadSupportAttachmentMiddleware.single('attachment'),
  validateRequest(replyTicketSchema),
  supportController.replyTicket
);

router.get('/admin/tickets', authorizeRoles('admin'), supportController.listAdminTickets);
router.patch(
  '/admin/tickets/:id',
  authorizeRoles('admin'),
  validateRequest(updateAdminTicketSchema),
  supportController.updateAdminTicket
);

export default router;
