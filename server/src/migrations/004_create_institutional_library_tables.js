const timestamps = (Sequelize) => ({
  created_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
  updated_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
  },
});

export async function up({ context: queryInterface, Sequelize }) {
  // 1. institutions
  await queryInterface.createTable('institutions', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: Sequelize.STRING(150), allowNull: false },
    code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    type: {
      type: Sequelize.ENUM('university', 'college', 'school', 'public_library', 'organization'),
      allowNull: false,
      defaultValue: 'university',
    },
    address: { type: Sequelize.STRING(255), allowNull: true },
    city: { type: Sequelize.STRING(80), allowNull: true },
    state: { type: Sequelize.STRING(80), allowNull: true },
    contact_email: { type: Sequelize.STRING(120), allowNull: true },
    contact_phone: { type: Sequelize.STRING(20), allowNull: true },
    is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    ...timestamps(Sequelize),
  });

  // 2. branches (preserves Exp 4 "Add Branch" use case)
  await queryInterface.createTable('branches', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    institution_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    name: { type: Sequelize.STRING(150), allowNull: false },
    code: { type: Sequelize.STRING(40), allowNull: false },
    address: { type: Sequelize.STRING(255), allowNull: true },
    phone: { type: Sequelize.STRING(20), allowNull: true },
    is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('branches', {
    fields: ['institution_id', 'code'],
    type: 'unique',
    name: 'uq_branches_institution_code',
  });

  // 3. librarians (preserves Exp 4 Librarian entity)
  await queryInterface.createTable('librarians', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    institution_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    branch_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'branches', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    employee_code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    designation: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'Librarian' },
    joined_at: { type: Sequelize.DATEONLY, allowNull: true },
    ...timestamps(Sequelize),
  });

  // 4. library_members (preserves Exp 4 MemberRecord: memberId, type, dateOfMembership, noBookIssued, maxBookLimit)
  await queryInterface.createTable('library_members', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    institution_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    branch_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'branches', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    member_code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    member_type: { type: Sequelize.ENUM('student', 'faculty'), allowNull: false },
    date_of_membership: { type: Sequelize.DATEONLY, allowNull: false },
    books_issued_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    max_book_limit: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 5 },
    status: {
      type: Sequelize.ENUM('active', 'suspended', 'expired'),
      allowNull: false,
      defaultValue: 'active',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addConstraint('library_members', {
    fields: ['user_id', 'institution_id'],
    type: 'unique',
    name: 'uq_library_members_user_institution',
  });
  await queryInterface.addIndex('library_members', ['branch_id', 'member_type'], { name: 'idx_library_members_branch_type' });

  // 5. student_profiles (Exp 4 Student subclass)
  await queryInterface.createTable('student_profiles', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    library_member_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'library_members', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    enrollment_no: { type: Sequelize.STRING(60), allowNull: false },
    department: { type: Sequelize.STRING(100), allowNull: false },
    program: { type: Sequelize.STRING(100), allowNull: true },
    semester: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
    ...timestamps(Sequelize),
  });

  // 6. faculty_profiles (Exp 4 Faculty subclass)
  await queryInterface.createTable('faculty_profiles', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    library_member_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'library_members', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    employee_no: { type: Sequelize.STRING(60), allowNull: false },
    department: { type: Sequelize.STRING(100), allowNull: false },
    designation: { type: Sequelize.STRING(100), allowNull: true },
    ...timestamps(Sequelize),
  });

  // 7. physical_books (Exp 4 Book + Journals, Magazines, StudyBooks)
  await queryInterface.createTable('physical_books', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    institution_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'institutions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    isbn: { type: Sequelize.STRING(20), allowNull: true },
    title: { type: Sequelize.STRING(255), allowNull: false },
    author_name: { type: Sequelize.STRING(150), allowNull: false },
    publisher_name: { type: Sequelize.STRING(150), allowNull: true },
    material_type: {
      type: Sequelize.ENUM('study_book', 'journal', 'magazine', 'reference'),
      allowNull: false,
      defaultValue: 'study_book',
    },
    edition: { type: Sequelize.STRING(40), allowNull: true },
    price: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    subject: { type: Sequelize.STRING(100), allowNull: true },
    publication_year: { type: Sequelize.SMALLINT.UNSIGNED, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('physical_books', ['institution_id', 'material_type'], {
    name: 'idx_physical_books_inst_type',
  });
  await queryInterface.addIndex('physical_books', ['title'], { name: 'idx_physical_books_title' });

  // 8. physical_book_copies (rackNo, status, dateOfPurchase per physical copy)
  await queryInterface.createTable('physical_book_copies', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    physical_book_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'physical_books', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    branch_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'branches', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    copy_code: { type: Sequelize.STRING(50), allowNull: false, unique: true },
    rack_no: { type: Sequelize.STRING(40), allowNull: false },
    status: {
      type: Sequelize.ENUM('available', 'issued', 'reserved', 'damaged', 'lost'),
      allowNull: false,
      defaultValue: 'available',
    },
    date_of_purchase: { type: Sequelize.DATEONLY, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('physical_book_copies', ['branch_id', 'status'], {
    name: 'idx_physical_book_copies_branch_status',
  });

  // 9. library_transactions (Exp 4 Transaction: transId, memberId, bookId, dateOfIssue, dueDate)
  await queryInterface.createTable('library_transactions', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    transaction_code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    library_member_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'library_members', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    physical_book_copy_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'physical_book_copies', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    issued_by_librarian_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'librarians', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    returned_to_librarian_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'librarians', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    date_of_issue: { type: Sequelize.DATEONLY, allowNull: false },
    due_date: { type: Sequelize.DATEONLY, allowNull: false },
    date_of_return: { type: Sequelize.DATEONLY, allowNull: true },
    status: {
      type: Sequelize.ENUM('issued', 'renewed', 'returned', 'overdue', 'lost'),
      allowNull: false,
      defaultValue: 'issued',
    },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('library_transactions', ['library_member_id', 'status'], {
    name: 'idx_library_transactions_member_status',
  });
  await queryInterface.addIndex('library_transactions', ['due_date', 'status'], {
    name: 'idx_library_transactions_due_status',
  });

  // 10. library_renewals (Exp 4 Activity Diagram 3.1 Be Renewed)
  await queryInterface.createTable('library_renewals', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    library_transaction_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'library_transactions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    approved_by_librarian_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'librarians', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    previous_due_date: { type: Sequelize.DATEONLY, allowNull: false },
    new_due_date: { type: Sequelize.DATEONLY, allowNull: false },
    renewal_number: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    renewed_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    ...timestamps(Sequelize),
  });

  // 11. library_fines
  await queryInterface.createTable('library_fines', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    library_transaction_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'library_transactions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    library_member_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'library_members', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    assessed_by_librarian_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'librarians', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    fine_reason: {
      type: Sequelize.ENUM('overdue', 'damage', 'lost'),
      allowNull: false,
      defaultValue: 'overdue',
    },
    days_overdue: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
    status: {
      type: Sequelize.ENUM('unpaid', 'billed', 'paid', 'waived'),
      allowNull: false,
      defaultValue: 'unpaid',
    },
    ...timestamps(Sequelize),
  });

  // 12. library_bills (Exp 4 Bill: billNo, date, memberId, amount)
  await queryInterface.createTable('library_bills', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    bill_no: { type: Sequelize.STRING(40), allowNull: false, unique: true },
    library_member_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'library_members', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    library_transaction_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'library_transactions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    created_by_librarian_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'librarians', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    bill_date: { type: Sequelize.DATEONLY, allowNull: false },
    total_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
    paid_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0 },
    status: {
      type: Sequelize.ENUM('unpaid', 'partial', 'paid', 'void'),
      allowNull: false,
      defaultValue: 'unpaid',
    },
    paid_at: { type: Sequelize.DATE, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('library_bills', ['library_member_id', 'status'], {
    name: 'idx_library_bills_member_status',
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('library_bills');
  await queryInterface.dropTable('library_fines');
  await queryInterface.dropTable('library_renewals');
  await queryInterface.dropTable('library_transactions');
  await queryInterface.dropTable('physical_book_copies');
  await queryInterface.dropTable('physical_books');
  await queryInterface.dropTable('faculty_profiles');
  await queryInterface.dropTable('student_profiles');
  await queryInterface.dropTable('library_members');
  await queryInterface.dropTable('librarians');
  await queryInterface.dropTable('branches');
  await queryInterface.dropTable('institutions');
}
