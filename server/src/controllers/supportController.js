import * as supportService from '../services/supportService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await supportService.createSupportTicket(req.user.sub, req.body, req.file || null, req);
  res.status(201).json({ success: true, data: ticket });
});

export const listMyTickets = asyncHandler(async (req, res) => {
  const tickets = await supportService.listUserTickets(req.user.sub);
  res.status(200).json({ success: true, data: tickets });
});

export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await supportService.getTicketDetail(req.params.id, req.user);
  res.status(200).json({ success: true, data: ticket });
});

export const replyTicket = asyncHandler(async (req, res) => {
  const msg = await supportService.replyToTicket(
    req.params.id,
    req.user,
    req.body.message,
    req.file || null
  );
  res.status(201).json({ success: true, data: msg });
});

export const listAdminTickets = asyncHandler(async (req, res) => {
  const tickets = await supportService.listAllTicketsAdmin(req.query);
  res.status(200).json({ success: true, data: tickets });
});

export const updateAdminTicket = asyncHandler(async (req, res) => {
  const ticket = await supportService.updateTicketAdmin(req.params.id, req.body, req.user, req);
  res.status(200).json({ success: true, data: ticket });
});
