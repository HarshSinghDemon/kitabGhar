import { DataTypes } from 'sequelize';

export function defineLibraryModels(sequelize) {
  const Institution = sequelize.define(
    'Institution',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(150), allowNull: false },
      code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      type: {
        type: DataTypes.ENUM('university', 'college', 'school', 'public_library', 'organization'),
        allowNull: false,
        defaultValue: 'university',
      },
      address: { type: DataTypes.STRING(255), allowNull: true },
      city: { type: DataTypes.STRING(80), allowNull: true },
      state: { type: DataTypes.STRING(80), allowNull: true },
      contactEmail: { type: DataTypes.STRING(120), allowNull: true, field: 'contact_email' },
      contactPhone: { type: DataTypes.STRING(20), allowNull: true, field: 'contact_phone' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
      settingsJson: { type: DataTypes.JSON, allowNull: true, field: 'settings_json' },
    },
    { tableName: 'institutions' }
  );

  const Branch = sequelize.define(
    'Branch',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      institutionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'institution_id' },
      name: { type: DataTypes.STRING(150), allowNull: false },
      code: { type: DataTypes.STRING(40), allowNull: false },
      address: { type: DataTypes.STRING(255), allowNull: true },
      phone: { type: DataTypes.STRING(20), allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'branches' }
  );

  const Librarian = sequelize.define(
    'Librarian',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      institutionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'institution_id' },
      branchId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'branch_id' },
      employeeCode: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'employee_code' },
      designation: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Librarian' },
      joinedAt: { type: DataTypes.DATEONLY, allowNull: true, field: 'joined_at' },
    },
    { tableName: 'librarians' }
  );

  const LibraryMember = sequelize.define(
    'LibraryMember',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'user_id' },
      institutionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'institution_id' },
      branchId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'branch_id' },
      memberCode: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'member_code' },
      memberType: { type: DataTypes.ENUM('student', 'faculty'), allowNull: false, field: 'member_type' },
      dateOfMembership: { type: DataTypes.DATEONLY, allowNull: false, field: 'date_of_membership' },
      booksIssuedCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'books_issued_count' },
      maxBookLimit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 5, field: 'max_book_limit' },
      status: { type: DataTypes.ENUM('active', 'suspended', 'expired'), allowNull: false, defaultValue: 'active' },
    },
    { tableName: 'library_members' }
  );

  const StudentProfile = sequelize.define(
    'StudentProfile',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      libraryMemberId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'library_member_id' },
      enrollmentNo: { type: DataTypes.STRING(60), allowNull: false, field: 'enrollment_no' },
      department: { type: DataTypes.STRING(100), allowNull: false },
      program: { type: DataTypes.STRING(100), allowNull: true },
      semester: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    },
    { tableName: 'student_profiles' }
  );

  const FacultyProfile = sequelize.define(
    'FacultyProfile',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      libraryMemberId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'library_member_id' },
      employeeNo: { type: DataTypes.STRING(60), allowNull: false, field: 'employee_no' },
      department: { type: DataTypes.STRING(100), allowNull: false },
      designation: { type: DataTypes.STRING(100), allowNull: true },
    },
    { tableName: 'faculty_profiles' }
  );

  const PhysicalBook = sequelize.define(
    'PhysicalBook',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      institutionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'institution_id' },
      isbn: { type: DataTypes.STRING(20), allowNull: true },
      title: { type: DataTypes.STRING(255), allowNull: false },
      authorName: { type: DataTypes.STRING(150), allowNull: false, field: 'author_name' },
      publisherName: { type: DataTypes.STRING(150), allowNull: true, field: 'publisher_name' },
      materialType: {
        type: DataTypes.ENUM('study_book', 'journal', 'magazine', 'reference'),
        allowNull: false,
        defaultValue: 'study_book',
        field: 'material_type',
      },
      edition: { type: DataTypes.STRING(40), allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
      subject: { type: DataTypes.STRING(100), allowNull: true },
      publicationYear: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true, field: 'publication_year' },
      totalQuantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'total_quantity' },
      availableQuantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'available_quantity' },
    },
    { tableName: 'physical_books' }
  );

  const PhysicalBookCopy = sequelize.define(
    'PhysicalBookCopy',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      physicalBookId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'physical_book_id' },
      branchId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'branch_id' },
      copyCode: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'copy_code' },
      rackNo: { type: DataTypes.STRING(40), allowNull: false, field: 'rack_no' },
      status: {
        type: DataTypes.ENUM('available', 'issued', 'reserved', 'damaged', 'lost'),
        allowNull: false,
        defaultValue: 'available',
      },
      dateOfPurchase: { type: DataTypes.DATEONLY, allowNull: true, field: 'date_of_purchase' },
    },
    { tableName: 'physical_book_copies' }
  );

  const LibraryTransaction = sequelize.define(
    'LibraryTransaction',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      transactionCode: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'transaction_code' },
      libraryMemberId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'library_member_id' },
      physicalBookCopyId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'physical_book_copy_id' },
      issuedByLibrarianId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'issued_by_librarian_id' },
      returnedToLibrarianId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'returned_to_librarian_id' },
      dateOfIssue: { type: DataTypes.DATEONLY, allowNull: false, field: 'date_of_issue' },
      dueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'due_date' },
      dateOfReturn: { type: DataTypes.DATEONLY, allowNull: true, field: 'date_of_return' },
      status: {
        type: DataTypes.ENUM('issued', 'renewed', 'returned', 'overdue', 'lost'),
        allowNull: false,
        defaultValue: 'issued',
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'library_transactions' }
  );

  const LibraryRenewal = sequelize.define(
    'LibraryRenewal',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      libraryTransactionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'library_transaction_id' },
      approvedByLibrarianId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'approved_by_librarian_id' },
      previousDueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'previous_due_date' },
      newDueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'new_due_date' },
      renewalNumber: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1, field: 'renewal_number' },
      renewedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'renewed_at' },
    },
    { tableName: 'library_renewals' }
  );

  const LibraryFine = sequelize.define(
    'LibraryFine',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      libraryTransactionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'library_transaction_id' },
      libraryMemberId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'library_member_id' },
      assessedByLibrarianId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'assessed_by_librarian_id' },
      fineReason: { type: DataTypes.ENUM('overdue', 'damage', 'lost'), allowNull: false, defaultValue: 'overdue', field: 'fine_reason' },
      daysOverdue: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'days_overdue' },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      status: { type: DataTypes.ENUM('unpaid', 'billed', 'paid', 'waived'), allowNull: false, defaultValue: 'unpaid' },
      paidAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'paid_amount' },
      paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
      paymentMethod: { type: DataTypes.STRING(40), allowNull: true, field: 'payment_method' },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'library_fines' }
  );

  const LibraryBill = sequelize.define(
    'LibraryBill',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      billNo: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'bill_no' },
      libraryMemberId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'library_member_id' },
      libraryTransactionId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'library_transaction_id' },
      createdByLibrarianId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'created_by_librarian_id' },
      billDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'bill_date' },
      totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_amount' },
      paidAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'paid_amount' },
      status: { type: DataTypes.ENUM('unpaid', 'partial', 'paid', 'void'), allowNull: false, defaultValue: 'unpaid' },
      paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
    },
    { tableName: 'library_bills' }
  );

  return {
    Institution,
    Branch,
    Librarian,
    LibraryMember,
    StudentProfile,
    FacultyProfile,
    PhysicalBook,
    PhysicalBookCopy,
    LibraryTransaction,
    LibraryRenewal,
    LibraryFine,
    LibraryBill,
  };
}
