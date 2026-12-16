import * as libraryService from '../services/libraryService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await libraryService.getLibraryDashboard(req.user, req.query.institutionId);
  res.status(200).json({ success: true, data });
});

export const getMyMemberRecord = asyncHandler(async (req, res) => {
  const data = await libraryService.getMemberOwnLibraryRecord(req.user.sub);
  res.status(200).json({ success: true, data });
});

export const listInstitutions = asyncHandler(async (req, res) => {
  const data = await libraryService.listInstitutions(req.user);
  res.status(200).json({ success: true, data });
});

export const createInstitution = asyncHandler(async (req, res) => {
  const data = await libraryService.createInstitution(req.body, req.user);
  res.status(201).json({ success: true, data });
});

export const updateInstitution = asyncHandler(async (req, res) => {
  const data = await libraryService.updateInstitution(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});

export const listBranches = asyncHandler(async (req, res) => {
  const data = await libraryService.listBranches(req.user, req.query.institutionId);
  res.status(200).json({ success: true, data });
});

export const createBranch = asyncHandler(async (req, res) => {
  const data = await libraryService.createBranch(req.body, req.user);
  res.status(201).json({ success: true, data });
});

export const updateBranch = asyncHandler(async (req, res) => {
  const data = await libraryService.updateBranch(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});

export const listLibrarians = asyncHandler(async (req, res) => {
  const data = await libraryService.listLibrarians(req.user, req.query.institutionId);
  res.status(200).json({ success: true, data });
});

export const listMembers = asyncHandler(async (req, res) => {
  const data = await libraryService.listMembers(req.user, req.query);
  res.status(200).json({ success: true, data });
});

export const createMember = asyncHandler(async (req, res) => {
  const data = await libraryService.createMember(req.body, req.user, req);
  res.status(201).json({ success: true, data });
});

export const updateMember = asyncHandler(async (req, res) => {
  const data = await libraryService.updateMember(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});

export const listBooks = asyncHandler(async (req, res) => {
  const data = await libraryService.listPhysicalBooks(req.user, req.query);
  res.status(200).json({ success: true, data });
});

export const createBook = asyncHandler(async (req, res) => {
  const data = await libraryService.createPhysicalBookWithCopies(req.body, req.user, req);
  res.status(201).json({ success: true, data });
});

export const addCopy = asyncHandler(async (req, res) => {
  const data = await libraryService.addBookCopy(req.body, req.user);
  res.status(201).json({ success: true, data });
});

export const issueBook = asyncHandler(async (req, res) => {
  const data = await libraryService.issuePhysicalBook(req.body, req.user, req);
  res.status(201).json({ success: true, data });
});

export const returnBook = asyncHandler(async (req, res) => {
  const data = await libraryService.returnPhysicalBook(req.body, req.user, req);
  res.status(200).json({ success: true, data });
});

export const renewBook = asyncHandler(async (req, res) => {
  const data = await libraryService.renewPhysicalBook(req.body, req.user, req);
  res.status(200).json({ success: true, data });
});

export const listTransactions = asyncHandler(async (req, res) => {
  const data = await libraryService.listTransactions(req.user, req.query);
  res.status(200).json({ success: true, data });
});

export const listFines = asyncHandler(async (req, res) => {
  const data = await libraryService.listFines(req.user, req.query);
  res.status(200).json({ success: true, data });
});

export const payFine = asyncHandler(async (req, res) => {
  const data = await libraryService.payFine(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});

export const listBills = asyncHandler(async (req, res) => {
  const data = await libraryService.listBills(req.user, req.query);
  res.status(200).json({ success: true, data });
});

export const createBill = asyncHandler(async (req, res) => {
  const data = await libraryService.createBill(req.body, req.user);
  res.status(201).json({ success: true, data });
});

export const payBill = asyncHandler(async (req, res) => {
  const data = await libraryService.payBill(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});
