import Joi from 'joi';

export const institutionSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(150).required(),
    code: Joi.string().trim().min(2).max(40).required(),
    type: Joi.string().valid('university', 'college', 'school', 'public_library', 'organization').default('university'),
    address: Joi.string().trim().max(255).allow('', null),
    city: Joi.string().trim().max(80).allow('', null),
    state: Joi.string().trim().max(80).allow('', null),
    contactEmail: Joi.string().email().max(120).allow('', null),
    contactPhone: Joi.string().trim().max(20).allow('', null),
    isActive: Joi.boolean().default(true),
    settingsJson: Joi.object({
      defaultLoanDays: Joi.number().integer().min(1).max(180).default(14),
      maxRenewals: Joi.number().integer().min(0).max(10).default(2),
      finePerDay: Joi.number().min(0).max(500).default(5),
      defaultStudentLimit: Joi.number().integer().min(1).max(30).default(5),
      defaultFacultyLimit: Joi.number().integer().min(1).max(50).default(10),
    }).unknown(true),
  }),
};

export const branchSchema = {
  body: Joi.object({
    institutionId: Joi.number().integer().positive().optional(),
    name: Joi.string().trim().min(2).max(150).required(),
    code: Joi.string().trim().min(2).max(40).required(),
    address: Joi.string().trim().max(255).allow('', null),
    phone: Joi.string().trim().max(20).allow('', null),
    isActive: Joi.boolean().default(true),
  }),
};

export const memberSchema = {
  body: Joi.object({
    userId: Joi.number().integer().positive().optional(),
    email: Joi.string().email().max(120).optional(),
    firstName: Joi.string().trim().min(1).max(60).optional(),
    lastName: Joi.string().trim().min(1).max(60).optional(),
    username: Joi.string().alphanum().min(3).max(50).optional(),
    password: Joi.string().min(8).max(128).optional(),
    phoneNumber: Joi.string().trim().max(20).allow('', null),
    addressLine: Joi.string().trim().max(255).allow('', null),
    institutionId: Joi.number().integer().positive().optional(),
    branchId: Joi.number().integer().positive().required(),
    memberCode: Joi.string().trim().min(2).max(40).required(),
    memberType: Joi.string().valid('student', 'faculty').required(),
    dateOfMembership: Joi.date().iso().default(() => new Date().toISOString().slice(0, 10)),
    maxBookLimit: Joi.number().integer().min(1).max(50).optional(),
    status: Joi.string().valid('active', 'suspended', 'expired').default('active'),
    enrollmentNo: Joi.string().trim().max(60).allow('', null),
    employeeNo: Joi.string().trim().max(60).allow('', null),
    department: Joi.string().trim().max(100).default('General'),
    program: Joi.string().trim().max(100).allow('', null),
    semester: Joi.number().integer().min(1).max(12).allow(null),
    designation: Joi.string().trim().max(100).allow('', null),
  }),
};

export const physicalBookSchema = {
  body: Joi.object({
    institutionId: Joi.number().integer().positive().optional(),
    branchId: Joi.number().integer().positive().required(),
    isbn: Joi.string().trim().max(20).allow('', null),
    title: Joi.string().trim().min(2).max(255).required(),
    authorName: Joi.string().trim().min(2).max(150).required(),
    publisherName: Joi.string().trim().max(150).allow('', null),
    materialType: Joi.string().valid('study_book', 'journal', 'magazine', 'reference').default('study_book'),
    edition: Joi.string().trim().max(40).allow('', null),
    price: Joi.number().min(0).default(0),
    subject: Joi.string().trim().max(100).allow('', null),
    publicationYear: Joi.number().integer().min(1800).max(2100).allow(null),
    rackNo: Joi.string().trim().min(1).max(40).required(),
    quantity: Joi.number().integer().min(1).max(100).default(1),
    copyPrefix: Joi.string().trim().max(30).allow('', null),
    dateOfPurchase: Joi.date().iso().allow(null),
  }),
};

export const copySchema = {
  body: Joi.object({
    physicalBookId: Joi.number().integer().positive().required(),
    branchId: Joi.number().integer().positive().required(),
    copyCode: Joi.string().trim().min(2).max(50).required(),
    rackNo: Joi.string().trim().min(1).max(40).required(),
    status: Joi.string().valid('available', 'issued', 'reserved', 'damaged', 'lost').default('available'),
    dateOfPurchase: Joi.date().iso().allow(null),
  }),
};

export const issueBookSchema = {
  body: Joi.object({
    libraryMemberId: Joi.number().integer().positive().required(),
    physicalBookCopyId: Joi.number().integer().positive().required(),
    dueDate: Joi.date().iso().optional(),
    notes: Joi.string().trim().max(500).allow('', null),
  }),
};

export const returnBookSchema = {
  body: Joi.object({
    transactionId: Joi.number().integer().positive().required(),
    returnDate: Joi.date().iso().optional(),
    conditionStatus: Joi.string().valid('available', 'damaged', 'lost').default('available'),
    notes: Joi.string().trim().max(500).allow('', null),
  }),
};

export const renewBookSchema = {
  body: Joi.object({
    transactionId: Joi.number().integer().positive().required(),
    extendDays: Joi.number().integer().min(1).max(90).optional(),
  }),
};

export const createBillSchema = {
  body: Joi.object({
    libraryMemberId: Joi.number().integer().positive().required(),
    libraryTransactionId: Joi.number().integer().positive().allow(null),
    fineIds: Joi.array().items(Joi.number().integer().positive()).default([]),
    customAmount: Joi.number().min(0).optional(),
  }),
};

export const paySchema = {
  body: Joi.object({
    amount: Joi.number().positive().optional(),
    paymentMethod: Joi.string().trim().max(40).default('cash'),
    notes: Joi.string().trim().max(255).allow('', null),
  }),
};
