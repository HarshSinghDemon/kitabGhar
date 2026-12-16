import { Router } from 'express';
import * as libraryController from '../controllers/libraryController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  branchSchema,
  copySchema,
  createBillSchema,
  institutionSchema,
  issueBookSchema,
  memberSchema,
  paySchema,
  physicalBookSchema,
  renewBookSchema,
  returnBookSchema,
} from '../validators/libraryValidator.js';

const router = Router();
router.use(authenticate);

// Student/Faculty personal institutional library status
router.get('/my-record', authorizeRoles('student', 'faculty', 'educator', 'librarian', 'institutional_admin', 'admin'), libraryController.getMyMemberRecord);

// Staff-only Institutional Library operations
router.use(authorizeRoles('librarian', 'institutional_admin', 'admin'));

router.get('/dashboard', libraryController.getDashboard);

router.get('/institutions', libraryController.listInstitutions);
router.post('/institutions', authorizeRoles('admin'), validateRequest(institutionSchema), libraryController.createInstitution);
router.put('/institutions/:id', validateRequest(institutionSchema), libraryController.updateInstitution);

router.get('/branches', libraryController.listBranches);
router.post('/branches', validateRequest(branchSchema), libraryController.createBranch);
router.put('/branches/:id', validateRequest(branchSchema), libraryController.updateBranch);

router.get('/librarians', libraryController.listLibrarians);

router.get('/members', libraryController.listMembers);
router.post('/members', validateRequest(memberSchema), libraryController.createMember);
router.put('/members/:id', libraryController.updateMember);

router.get('/books', libraryController.listBooks);
router.post('/books', validateRequest(physicalBookSchema), libraryController.createBook);
router.post('/copies', validateRequest(copySchema), libraryController.addCopy);

router.post('/circulation/issue', validateRequest(issueBookSchema), libraryController.issueBook);
router.post('/circulation/return', validateRequest(returnBookSchema), libraryController.returnBook);
router.post('/circulation/renew', validateRequest(renewBookSchema), libraryController.renewBook);

router.get('/transactions', libraryController.listTransactions);
router.get('/fines', libraryController.listFines);
router.post('/fines/:id/pay', validateRequest(paySchema), libraryController.payFine);

router.get('/bills', libraryController.listBills);
router.post('/bills', validateRequest(createBillSchema), libraryController.createBill);
router.post('/bills/:id/pay', validateRequest(paySchema), libraryController.payBill);

export default router;
