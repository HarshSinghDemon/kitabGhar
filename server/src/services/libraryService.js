import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import {
  addDays,
  calculateOverdueFine,
  computeRenewalDueDate,
  formatDateOnly,
} from '../utils/libraryRules.js';

const DEFAULT_SETTINGS = {
  defaultLoanDays: 14,
  maxRenewals: 2,
  finePerDay: 5,
  defaultStudentLimit: 5,
  defaultFacultyLimit: 10,
};

async function getActorInstitutionContext(actor, requestedInstitutionId = null) {
  if (actor.role === 'admin') {
    if (requestedInstitutionId) {
      const inst = await models.Institution.findByPk(requestedInstitutionId);
      if (!inst) throw ApiError.notFound('Institution not found');
      return {
        institutionId: inst.id,
        institution: inst,
        librarian: await models.Librarian.findOne({ where: { institutionId: inst.id } }),
      };
    }
    const firstInst = await models.Institution.findOne({ order: [['id', 'ASC']] });
    return {
      institutionId: firstInst?.id || null,
      institution: firstInst || null,
      librarian: firstInst ? await models.Librarian.findOne({ where: { institutionId: firstInst.id } }) : null,
    };
  }

  const librarian = await models.Librarian.findOne({
    where: { userId: actor.sub },
    include: [{ model: models.Institution, as: 'institution' }],
  });

  if (librarian) {
    if (requestedInstitutionId && Number(requestedInstitutionId) !== librarian.institutionId) {
      throw ApiError.forbidden('Access Denied: Cannot access another institution’s records');
    }
    return {
      institutionId: librarian.institutionId,
      institution: librarian.institution,
      librarian,
    };
  }

  throw ApiError.forbidden('Access Denied: Institutional library staff record required');
}

function getInstitutionSettings(institution) {
  return {
    ...DEFAULT_SETTINGS,
    ...(institution?.settingsJson || {}),
  };
}

// --- Institutions & Branches ---
export async function listInstitutions(actor) {
  if (actor.role === 'admin') {
    return models.Institution.findAll({
      include: [{ model: models.Branch, as: 'branches' }],
      order: [['name', 'ASC']],
    });
  }
  const ctx = await getActorInstitutionContext(actor);
  return models.Institution.findAll({
    where: { id: ctx.institutionId },
    include: [{ model: models.Branch, as: 'branches' }],
  });
}

export async function createInstitution(payload, actor) {
  const existing = await models.Institution.findOne({ where: { code: payload.code } });
  if (existing) throw ApiError.conflict('Institution code already exists');
  return models.Institution.create({
    ...payload,
    settingsJson: { ...DEFAULT_SETTINGS, ...(payload.settingsJson || {}) },
  });
}

export async function updateInstitution(id, payload, actor) {
  if (actor.role !== 'admin') {
    const ctx = await getActorInstitutionContext(actor, id);
    if (ctx.institutionId !== Number(id)) throw ApiError.forbidden('Access Denied');
  }
  const inst = await models.Institution.findByPk(id);
  if (!inst) throw ApiError.notFound('Institution not found');
  await inst.update({
    ...payload,
    ...(payload.settingsJson ? { settingsJson: { ...getInstitutionSettings(inst), ...payload.settingsJson } } : {}),
  });
  return inst;
}

export async function listBranches(actor, requestedInstitutionId = null) {
  const ctx = await getActorInstitutionContext(actor, requestedInstitutionId);
  return models.Branch.findAll({
    where: { institutionId: ctx.institutionId },
    order: [['name', 'ASC']],
  });
}

export async function createBranch(payload, actor) {
  const ctx = await getActorInstitutionContext(actor, payload.institutionId);
  return models.Branch.create({
    ...payload,
    institutionId: ctx.institutionId,
  });
}

export async function updateBranch(branchId, payload, actor) {
  const branch = await models.Branch.findByPk(branchId);
  if (!branch) throw ApiError.notFound('Branch not found');
  await getActorInstitutionContext(actor, branch.institutionId);
  await branch.update(payload);
  return branch;
}

// --- Librarians & Members ---
export async function listLibrarians(actor, requestedInstitutionId = null) {
  const ctx = await getActorInstitutionContext(actor, requestedInstitutionId);
  return models.Librarian.findAll({
    where: { institutionId: ctx.institutionId },
    include: [
      {
        model: models.User,
        as: 'user',
        attributes: ['id', 'email', 'status'],
        include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName', 'phoneNumber'] }],
      },
      { model: models.Branch, as: 'branch', attributes: ['id', 'name', 'code'] },
    ],
  });
}

export async function listMembers(actor, query = {}) {
  const ctx = await getActorInstitutionContext(actor, query.institutionId);
  const where = { institutionId: ctx.institutionId };
  if (query.memberType) where.memberType = query.memberType;
  if (query.status) where.status = query.status;
  if (query.branchId) where.branchId = query.branchId;

  const q = String(query.q || '').trim();
  if (q) {
    where[Op.or] = [
      { memberCode: { [Op.like]: `%${q}%` } },
      { '$user.email$': { [Op.like]: `%${q}%` } },
      { '$user.profile.first_name$': { [Op.like]: `%${q}%` } },
      { '$user.profile.last_name$': { [Op.like]: `%${q}%` } },
    ];
  }

  return models.LibraryMember.findAll({
    where,
    include: [
      {
        model: models.User,
        as: 'user',
        attributes: ['id', 'email', 'status'],
        include: [{ model: models.CustomerProfile, as: 'profile' }],
      },
      { model: models.Branch, as: 'branch', attributes: ['id', 'name', 'code'] },
      { model: models.StudentProfile, as: 'studentProfile' },
      { model: models.FacultyProfile, as: 'facultyProfile' },
    ],
    subQuery: false,
    order: [['created_at', 'DESC']],
  });
}

export async function createMember(payload, actor, req = null) {
  const ctx = await getActorInstitutionContext(actor, payload.institutionId);
  const settings = getInstitutionSettings(ctx.institution);

  const branch = await models.Branch.findOne({
    where: { id: payload.branchId, institutionId: ctx.institutionId },
  });
  if (!branch) throw ApiError.badRequest('Branch does not belong to this institution');

  const existingCode = await models.LibraryMember.findOne({ where: { memberCode: payload.memberCode } });
  if (existingCode) throw ApiError.conflict('Member ID/code already exists');

  const member = await sequelize.transaction(async (t) => {
    let userId = payload.userId;

    if (!userId) {
      if (!payload.email || !payload.firstName || !payload.lastName) {
        throw ApiError.badRequest('Either userId or email, firstName, and lastName are required');
      }

      const existingUser = await models.User.findOne({
        where: { email: payload.email.trim().toLowerCase() },
        transaction: t,
      });

      if (existingUser) {
        userId = existingUser.id;
      } else {
        const role = await models.Role.findOne({ where: { slug: payload.memberType }, transaction: t });
        if (!role) throw ApiError.badRequest(`Role "${payload.memberType}" not found`);

        const passwordHash = await bcrypt.hash(
          payload.password || 'LibraryMember@2026',
          env.security.bcryptSaltRounds
        );
        const user = await models.User.create(
          {
            email: payload.email.trim().toLowerCase(),
            roleId: role.id,
            status: 'active',
          },
          { transaction: t }
        );
        await models.CustomerProfile.create(
          {
            userId: user.id,
            firstName: payload.firstName,
            lastName: payload.lastName,
            phoneNumber: payload.phoneNumber || null,
            addressLine: payload.addressLine || null,
          },
          { transaction: t }
        );
        await models.LoginCredential.create(
          {
            userId: user.id,
            username: payload.username || payload.memberCode.toLowerCase().replace(/[^a-z0-9]/g, ''),
            passwordHash,
            passwordAlgo: 'bcrypt',
            passwordUpdatedAt: new Date(),
          },
          { transaction: t }
        );
        userId = user.id;
      }
    }

    const defaultLimit =
      payload.memberType === 'faculty' ? settings.defaultFacultyLimit : settings.defaultStudentLimit;

    const createdMember = await models.LibraryMember.create(
      {
        userId,
        institutionId: ctx.institutionId,
        branchId: branch.id,
        memberCode: payload.memberCode,
        memberType: payload.memberType,
        dateOfMembership: payload.dateOfMembership || formatDateOnly(),
        booksIssuedCount: 0,
        maxBookLimit: payload.maxBookLimit || defaultLimit,
        status: payload.status || 'active',
      },
      { transaction: t }
    );

    if (payload.memberType === 'student') {
      await models.StudentProfile.create(
        {
          libraryMemberId: createdMember.id,
          enrollmentNo: payload.enrollmentNo || payload.memberCode,
          department: payload.department || 'General',
          program: payload.program || null,
          semester: payload.semester || null,
        },
        { transaction: t }
      );
    } else {
      await models.FacultyProfile.create(
        {
          libraryMemberId: createdMember.id,
          employeeNo: payload.employeeNo || payload.memberCode,
          department: payload.department || 'General',
          designation: payload.designation || 'Faculty',
        },
        { transaction: t }
      );
    }

    return createdMember;
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'library.member_created',
    entityType: 'library_member',
    entityId: member.id,
    req,
    details: { institutionId: ctx.institutionId, memberCode: member.memberCode },
  });

  return models.LibraryMember.findByPk(member.id, {
    include: [
      { model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] },
      { model: models.Branch, as: 'branch' },
      { model: models.StudentProfile, as: 'studentProfile' },
      { model: models.FacultyProfile, as: 'facultyProfile' },
    ],
  });
}

export async function updateMember(memberId, payload, actor) {
  const member = await models.LibraryMember.findByPk(memberId);
  if (!member) throw ApiError.notFound('Library member not found');
  await getActorInstitutionContext(actor, member.institutionId);

  await sequelize.transaction(async (t) => {
    await member.update(
      {
        branchId: payload.branchId ?? member.branchId,
        maxBookLimit: payload.maxBookLimit ?? member.maxBookLimit,
        status: payload.status ?? member.status,
      },
      { transaction: t }
    );
    if (payload.firstName || payload.lastName || payload.phoneNumber !== undefined || payload.addressLine !== undefined) {
      const profile = await models.CustomerProfile.findOne({ where: { userId: member.userId }, transaction: t });
      if (profile) {
        await profile.update(
          {
            firstName: payload.firstName ?? profile.firstName,
            lastName: payload.lastName ?? profile.lastName,
            phoneNumber: payload.phoneNumber !== undefined ? payload.phoneNumber : profile.phoneNumber,
            addressLine: payload.addressLine !== undefined ? payload.addressLine : profile.addressLine,
          },
          { transaction: t }
        );
      }
    }
  });

  return models.LibraryMember.findByPk(member.id, {
    include: [
      { model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] },
      { model: models.Branch, as: 'branch' },
    ],
  });
}

// --- Physical Inventory ---
export async function listPhysicalBooks(actor, query = {}) {
  const ctx = await getActorInstitutionContext(actor, query.institutionId);
  const where = { institutionId: ctx.institutionId };
  if (query.materialType) where.materialType = query.materialType;
  const q = String(query.q || '').trim();
  if (q) {
    where[Op.or] = [
      { title: { [Op.like]: `%${q}%` } },
      { authorName: { [Op.like]: `%${q}%` } },
      { isbn: { [Op.like]: `%${q}%` } },
      { subject: { [Op.like]: `%${q}%` } },
    ];
  }

  return models.PhysicalBook.findAll({
    where,
    include: [
      {
        model: models.PhysicalBookCopy,
        as: 'copies',
        ...(query.branchId ? { where: { branchId: query.branchId }, required: false } : {}),
        include: [{ model: models.Branch, as: 'branch', attributes: ['id', 'name', 'code'] }],
      },
    ],
    order: [['title', 'ASC']],
  });
}

export async function createPhysicalBookWithCopies(payload, actor, req = null) {
  const ctx = await getActorInstitutionContext(actor, payload.institutionId);
  const branch = await models.Branch.findOne({
    where: { id: payload.branchId, institutionId: ctx.institutionId },
  });
  if (!branch) throw ApiError.badRequest('Selected branch does not belong to this institution');

  const quantity = Number(payload.quantity || 1);
  const prefix = payload.copyPrefix?.trim() || `${branch.code}-${Date.now().toString().slice(-4)}`;

  const created = await sequelize.transaction(async (t) => {
    const book = await models.PhysicalBook.create(
      {
        institutionId: ctx.institutionId,
        isbn: payload.isbn || null,
        title: payload.title,
        authorName: payload.authorName,
        publisherName: payload.publisherName || null,
        materialType: payload.materialType || 'study_book',
        edition: payload.edition || null,
        price: payload.price || 0,
        subject: payload.subject || null,
        publicationYear: payload.publicationYear || null,
        totalQuantity: quantity,
        availableQuantity: quantity,
      },
      { transaction: t }
    );

    for (let i = 1; i <= quantity; i += 1) {
      await models.PhysicalBookCopy.create(
        {
          physicalBookId: book.id,
          branchId: branch.id,
          copyCode: `${prefix}-${String(i).padStart(3, '0')}`,
          rackNo: payload.rackNo,
          status: 'available',
          dateOfPurchase: payload.dateOfPurchase || formatDateOnly(),
        },
        { transaction: t }
      );
    }

    return book;
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'library.book_added',
    entityType: 'physical_book',
    entityId: created.id,
    req,
    details: { institutionId: ctx.institutionId, quantity },
  });

  return models.PhysicalBook.findByPk(created.id, {
    include: [{ model: models.PhysicalBookCopy, as: 'copies' }],
  });
}

export async function addBookCopy(payload, actor) {
  const book = await models.PhysicalBook.findByPk(payload.physicalBookId);
  if (!book) throw ApiError.notFound('Physical book record not found');
  await getActorInstitutionContext(actor, book.institutionId);

  const branch = await models.Branch.findOne({
    where: { id: payload.branchId, institutionId: book.institutionId },
  });
  if (!branch) throw ApiError.badRequest('Branch does not belong to this institution');

  return sequelize.transaction(async (t) => {
    const copy = await models.PhysicalBookCopy.create(
      {
        physicalBookId: book.id,
        branchId: branch.id,
        copyCode: payload.copyCode,
        rackNo: payload.rackNo,
        status: payload.status || 'available',
        dateOfPurchase: payload.dateOfPurchase || formatDateOnly(),
      },
      { transaction: t }
    );
    await book.increment('totalQuantity', { by: 1, transaction: t });
    if (copy.status === 'available') {
      await book.increment('availableQuantity', { by: 1, transaction: t });
    }
    return copy;
  });
}

// --- Circulation: Issue, Return, Renew ---
export async function issuePhysicalBook(payload, actor, req = null) {
  const ctx = await getActorInstitutionContext(actor);
  const settings = getInstitutionSettings(ctx.institution);

  if (!ctx.librarian) {
    throw ApiError.badRequest('An active librarian profile for this institution is required to issue books');
  }

  const result = await sequelize.transaction(async (t) => {
    const member = await models.LibraryMember.findByPk(payload.libraryMemberId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!member) throw ApiError.notFound('Library member not found');
    if (member.institutionId !== ctx.institutionId) {
      throw ApiError.forbidden('Access Denied: Member belongs to a different institution');
    }
    if (member.status !== 'active') {
      throw ApiError.badRequest('Cannot issue book to an inactive or suspended member');
    }
    if (member.booksIssuedCount >= member.maxBookLimit) {
      throw ApiError.badRequest(`Member has reached maximum issue limit (${member.maxBookLimit})`);
    }

    const copy = await models.PhysicalBookCopy.findByPk(payload.physicalBookCopyId, {
      include: [{ model: models.PhysicalBook, as: 'physicalBook' }],
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!copy || !copy.physicalBook) throw ApiError.notFound('Physical book copy not found');
    if (copy.physicalBook.institutionId !== ctx.institutionId) {
      throw ApiError.forbidden('Access Denied: Physical copy belongs to a different institution');
    }
    if (copy.status !== 'available') {
      throw ApiError.conflict(`Physical copy ${copy.copyCode} is currently "${copy.status}" and unavailable`);
    }

    const activeDuplicate = await models.LibraryTransaction.findOne({
      where: {
        physicalBookCopyId: copy.id,
        status: { [Op.in]: ['issued', 'renewed', 'overdue'] },
      },
      transaction: t,
    });
    if (activeDuplicate) {
      throw ApiError.conflict('Duplicate active transaction prevented for this physical copy');
    }

    const issueDate = formatDateOnly();
    const dueDate = payload.dueDate ? formatDateOnly(payload.dueDate) : addDays(issueDate, settings.defaultLoanDays);
    const transCode = `LIB-TXN-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const transactionRecord = await models.LibraryTransaction.create(
      {
        transactionCode: transCode,
        libraryMemberId: member.id,
        physicalBookCopyId: copy.id,
        issuedByLibrarianId: ctx.librarian.id,
        dateOfIssue: issueDate,
        dueDate,
        status: 'issued',
        notes: payload.notes || null,
      },
      { transaction: t }
    );

    await copy.update({ status: 'issued' }, { transaction: t });
    await member.increment('booksIssuedCount', { by: 1, transaction: t });
    await models.PhysicalBook.update(
      { availableQuantity: Math.max(0, copy.physicalBook.availableQuantity - 1) },
      { where: { id: copy.physicalBook.id }, transaction: t }
    );

    await models.Notification.create(
      {
        userId: member.userId,
        type: 'library_issue',
        title: 'Library Book Issued',
        message: `"${copy.physicalBook.title}" (${copy.copyCode}) issued. Due back on ${dueDate}.`,
        channel: 'in_app',
        metadataJson: { transactionId: transactionRecord.id, dueDate },
      },
      { transaction: t }
    );

    return transactionRecord;
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'library.book_issued',
    entityType: 'library_transaction',
    entityId: result.id,
    req,
    details: { institutionId: ctx.institutionId, transactionCode: result.transactionCode },
  });

  return models.LibraryTransaction.findByPk(result.id, {
    include: [
      { model: models.LibraryMember, as: 'member', include: [{ model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] }] },
      { model: models.PhysicalBookCopy, as: 'bookCopy', include: [{ model: models.PhysicalBook, as: 'physicalBook' }] },
    ],
  });
}

export async function returnPhysicalBook(payload, actor, req = null) {
  const ctx = await getActorInstitutionContext(actor);
  const settings = getInstitutionSettings(ctx.institution);

  const result = await sequelize.transaction(async (t) => {
    const txn = await models.LibraryTransaction.findByPk(payload.transactionId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!txn) throw ApiError.notFound('Library transaction not found');
    if (txn.status === 'returned') {
      throw ApiError.badRequest('This book transaction has already been returned');
    }

    const member = await models.LibraryMember.findByPk(txn.libraryMemberId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (member.institutionId !== ctx.institutionId) {
      throw ApiError.forbidden('Access Denied: Transaction belongs to a different institution');
    }

    const copy = await models.PhysicalBookCopy.findByPk(txn.physicalBookCopyId, {
      include: [{ model: models.PhysicalBook, as: 'physicalBook' }],
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    const returnDate = payload.returnDate ? formatDateOnly(payload.returnDate) : formatDateOnly();
    const { daysOverdue, amount } = calculateOverdueFine(txn.dueDate, returnDate, settings.finePerDay);

    await txn.update(
      {
        status: 'returned',
        dateOfReturn: returnDate,
        returnedToLibrarianId: ctx.librarian?.id || null,
        notes: payload.notes ?? txn.notes,
      },
      { transaction: t }
    );

    const newCopyStatus = payload.conditionStatus || 'available';
    await copy.update({ status: newCopyStatus }, { transaction: t });

    await models.LibraryMember.update(
      { booksIssuedCount: Math.max(0, member.booksIssuedCount - 1) },
      { where: { id: member.id }, transaction: t }
    );

    if (newCopyStatus === 'available') {
      await models.PhysicalBook.increment('availableQuantity', {
        by: 1,
        where: { id: copy.physicalBook.id },
        transaction: t,
      });
    }

    let fine = null;
    if (amount > 0 || newCopyStatus === 'damaged' || newCopyStatus === 'lost') {
      const fineReason = newCopyStatus === 'lost' ? 'lost' : newCopyStatus === 'damaged' ? 'damage' : 'overdue';
      const fineAmount =
        fineReason === 'lost' ? Number(copy.physicalBook.price || 500) + amount : amount > 0 ? amount : 100;

      fine = await models.LibraryFine.create(
        {
          libraryTransactionId: txn.id,
          libraryMemberId: member.id,
          assessedByLibrarianId: ctx.librarian?.id || null,
          fineReason,
          daysOverdue,
          amount: fineAmount,
          status: 'unpaid',
        },
        { transaction: t }
      );

      await models.Notification.create(
        {
          userId: member.userId,
          type: 'library_fine',
          title: 'Library Fine Assessed',
          message: `A fine of ₹${fineAmount.toFixed(2)} (${fineReason}) was recorded for "${copy.physicalBook.title}".`,
          channel: 'in_app',
          metadataJson: { fineId: fine.id, transactionId: txn.id },
        },
        { transaction: t }
      );
    }

    return { transaction: txn, fine };
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'library.book_returned',
    entityType: 'library_transaction',
    entityId: result.transaction.id,
    req,
    details: { institutionId: ctx.institutionId, fineAssessed: Boolean(result.fine) },
  });

  return result;
}

export async function renewPhysicalBook(payload, actor, req = null) {
  const ctx = await getActorInstitutionContext(actor);
  const settings = getInstitutionSettings(ctx.institution);

  const result = await sequelize.transaction(async (t) => {
    const txn = await models.LibraryTransaction.findByPk(payload.transactionId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!txn) throw ApiError.notFound('Library transaction not found');
    if (!['issued', 'renewed'].includes(txn.status)) {
      throw ApiError.badRequest(`Cannot renew transaction in "${txn.status}" status`);
    }

    const member = await models.LibraryMember.findByPk(txn.libraryMemberId, { transaction: t });
    if (member.institutionId !== ctx.institutionId) {
      throw ApiError.forbidden('Access Denied');
    }
    if (member.status !== 'active') {
      throw ApiError.badRequest('Inactive members cannot renew books');
    }

    const existingRenewals = await models.LibraryRenewal.count({
      where: { libraryTransactionId: txn.id },
      transaction: t,
    });
    if (existingRenewals >= settings.maxRenewals) {
      throw ApiError.badRequest(`Maximum renewal limit (${settings.maxRenewals}) reached`);
    }

    const copy = await models.PhysicalBookCopy.findByPk(txn.physicalBookCopyId, { transaction: t });
    if (copy.status === 'reserved') {
      throw ApiError.conflict('Cannot renew because another member has reserved this copy');
    }

    const previousDueDate = txn.dueDate;
    const newDueDate = computeRenewalDueDate(previousDueDate, payload.extendDays || settings.defaultLoanDays);

    const renewal = await models.LibraryRenewal.create(
      {
        libraryTransactionId: txn.id,
        approvedByLibrarianId: ctx.librarian?.id || null,
        previousDueDate,
        newDueDate,
        renewalNumber: existingRenewals + 1,
        renewedAt: new Date(),
      },
      { transaction: t }
    );

    await txn.update({ dueDate: newDueDate, status: 'renewed' }, { transaction: t });

    return { transaction: txn, renewal };
  });

  await recordAuditLog({
    actorUserId: actor.sub,
    action: 'library.book_renewed',
    entityType: 'library_transaction',
    entityId: result.transaction.id,
    req,
    details: { newDueDate: result.transaction.dueDate },
  });

  return result;
}

// --- Transactions, Fines, Bills, Dashboard & Reports ---
export async function listTransactions(actor, query = {}) {
  const ctx = await getActorInstitutionContext(actor, query.institutionId);
  const where = {};
  if (query.status) where.status = query.status;

  return models.LibraryTransaction.findAll({
    where,
    include: [
      {
        model: models.LibraryMember,
        as: 'member',
        where: { institutionId: ctx.institutionId },
        required: true,
        include: [{ model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] }],
      },
      {
        model: models.PhysicalBookCopy,
        as: 'bookCopy',
        include: [{ model: models.PhysicalBook, as: 'physicalBook' }, { model: models.Branch, as: 'branch' }],
      },
      { model: models.LibraryRenewal, as: 'renewals' },
      { model: models.LibraryFine, as: 'fines' },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function listFines(actor, query = {}) {
  const ctx = await getActorInstitutionContext(actor, query.institutionId);
  const where = {};
  if (query.status) where.status = query.status;

  return models.LibraryFine.findAll({
    where,
    include: [
      {
        model: models.LibraryMember,
        as: 'member',
        where: { institutionId: ctx.institutionId },
        required: true,
        include: [{ model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] }],
      },
      {
        model: models.LibraryTransaction,
        as: 'transaction',
        include: [{ model: models.PhysicalBookCopy, as: 'bookCopy', include: [{ model: models.PhysicalBook, as: 'physicalBook' }] }],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function payFine(fineId, payload, actor) {
  const fine = await models.LibraryFine.findByPk(fineId, {
    include: [{ model: models.LibraryMember, as: 'member' }],
  });
  if (!fine) throw ApiError.notFound('Fine record not found');
  await getActorInstitutionContext(actor, fine.member.institutionId);

  const amountPaid = Number(payload.amount || fine.amount);
  await fine.update({
    paidAmount: amountPaid,
    paidAt: new Date(),
    paymentMethod: payload.paymentMethod || 'cash',
    notes: payload.notes || null,
    status: amountPaid >= Number(fine.amount) ? 'paid' : fine.status,
  });

  return fine;
}

export async function listBills(actor, query = {}) {
  const ctx = await getActorInstitutionContext(actor, query.institutionId);
  return models.LibraryBill.findAll({
    include: [
      {
        model: models.LibraryMember,
        as: 'member',
        where: { institutionId: ctx.institutionId },
        required: true,
        include: [{ model: models.User, as: 'user', include: [{ model: models.CustomerProfile, as: 'profile' }] }],
      },
      { model: models.LibraryTransaction, as: 'transaction' },
    ],
    order: [['created_at', 'DESC']],
  });
}

export async function createBill(payload, actor) {
  const ctx = await getActorInstitutionContext(actor);
  if (!ctx.librarian) throw ApiError.badRequest('Librarian profile required');

  const member = await models.LibraryMember.findByPk(payload.libraryMemberId);
  if (!member || member.institutionId !== ctx.institutionId) {
    throw ApiError.forbidden('Member does not belong to your institution');
  }

  return sequelize.transaction(async (t) => {
    let totalAmount = Number(payload.customAmount || 0);
    if (payload.fineIds && payload.fineIds.length > 0) {
      const fines = await models.LibraryFine.findAll({
        where: { id: { [Op.in]: payload.fineIds }, libraryMemberId: member.id, status: 'unpaid' },
        transaction: t,
      });
      totalAmount += fines.reduce((sum, f) => sum + Number(f.amount), 0);
      await models.LibraryFine.update(
        { status: 'billed' },
        { where: { id: fines.map((f) => f.id) }, transaction: t }
      );
    }

    const billNo = `BILL-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    return models.LibraryBill.create(
      {
        billNo,
        libraryMemberId: member.id,
        libraryTransactionId: payload.libraryTransactionId || null,
        createdByLibrarianId: ctx.librarian.id,
        billDate: formatDateOnly(),
        totalAmount: Number(totalAmount.toFixed(2)),
        paidAmount: 0,
        status: 'unpaid',
      },
      { transaction: t }
    );
  });
}

export async function payBill(billId, payload, actor) {
  const bill = await models.LibraryBill.findByPk(billId, {
    include: [{ model: models.LibraryMember, as: 'member' }],
  });
  if (!bill) throw ApiError.notFound('Bill not found');
  await getActorInstitutionContext(actor, bill.member.institutionId);

  const increment = Number(payload.amount || Number(bill.totalAmount) - Number(bill.paidAmount));
  const nextPaid = Number((Number(bill.paidAmount) + increment).toFixed(2));
  const fullyPaid = nextPaid >= Number(bill.totalAmount);

  await bill.update({
    paidAmount: nextPaid,
    status: fullyPaid ? 'paid' : 'partial',
    paidAt: fullyPaid ? new Date() : null,
  });

  if (fullyPaid && bill.libraryTransactionId) {
    await models.LibraryFine.update(
      { status: 'paid', paidAt: new Date(), paymentMethod: payload.paymentMethod || 'bill_settlement' },
      { where: { libraryTransactionId: bill.libraryTransactionId, status: { [Op.in]: ['unpaid', 'billed'] } } }
    );
  }

  return bill;
}

export async function getLibraryDashboard(actor, requestedInstitutionId = null) {
  const ctx = await getActorInstitutionContext(actor, requestedInstitutionId);
  const instId = ctx.institutionId;
  const today = formatDateOnly();

  const [books, members, activeTxns, pendingFines, recentTxns] = await Promise.all([
    models.PhysicalBook.findAll({ where: { institutionId: instId } }),
    models.LibraryMember.findAll({ where: { institutionId: instId } }),
    models.LibraryTransaction.findAll({
      where: { status: { [Op.in]: ['issued', 'renewed', 'overdue'] } },
      include: [{ model: models.LibraryMember, as: 'member', where: { institutionId: instId }, required: true }],
    }),
    models.LibraryFine.findAll({
      where: { status: { [Op.in]: ['unpaid', 'billed'] } },
      include: [{ model: models.LibraryMember, as: 'member', where: { institutionId: instId }, required: true }],
    }),
    listTransactions(actor, { institutionId: instId }),
  ]);

  const totalBooks = books.reduce((s, b) => s + Number(b.totalQuantity || 0), 0);
  const availableBooks = books.reduce((s, b) => s + Number(b.availableQuantity || 0), 0);
  const issuedBooks = activeTxns.length;
  const overdueBooks = activeTxns.filter((t) => t.dueDate < today).length;

  return {
    institution: ctx.institution,
    stats: {
      totalBooks,
      availableBooks,
      issuedBooks,
      overdueBooks,
      totalMembers: members.length,
      activeMemberships: members.filter((m) => m.status === 'active').length,
      pendingFinesAmount: pendingFines.reduce((s, f) => s + Number(f.amount), 0),
      pendingFinesCount: pendingFines.length,
    },
    inventorySummary: {
      studyBooks: books.filter((b) => b.materialType === 'study_book').length,
      journals: books.filter((b) => b.materialType === 'journal').length,
      magazines: books.filter((b) => b.materialType === 'magazine').length,
      reference: books.filter((b) => b.materialType === 'reference').length,
    },
    recentIssues: recentTxns.filter((t) => ['issued', 'renewed'].includes(t.status)).slice(0, 6),
    recentReturns: recentTxns.filter((t) => t.status === 'returned').slice(0, 6),
  };
}

export async function getMemberOwnLibraryRecord(userId) {
  return models.LibraryMember.findAll({
    where: { userId },
    include: [
      { model: models.Institution, as: 'institution' },
      { model: models.Branch, as: 'branch' },
      {
        model: models.LibraryTransaction,
        as: 'transactions',
        include: [{ model: models.PhysicalBookCopy, as: 'bookCopy', include: [{ model: models.PhysicalBook, as: 'physicalBook' }] }],
      },
      { model: models.LibraryFine, as: 'fines' },
      { model: models.LibraryBill, as: 'bills' },
    ],
  });
}
