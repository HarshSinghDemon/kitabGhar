import bcrypt from 'bcryptjs';

export async function up({ context: queryInterface }) {
  const sequelize = queryInterface.sequelize;
  const [roleRows] = await sequelize.query('SELECT id, slug FROM roles');
  const roleBySlug = Object.fromEntries(roleRows.map((r) => [r.slug, r.id]));

  const passwordHash = await bcrypt.hash('KitabGhar@2026', 10);

  const libraryUsers = [
    {
      email: 'instadmin@kitabghar.local',
      username: 'inst_admin',
      roleSlug: 'institutional_admin',
      firstName: 'Dr. Kavita',
      lastName: 'Rao',
    },
    {
      email: 'librarian@kitabghar.local',
      username: 'head_librarian',
      roleSlug: 'librarian',
      firstName: 'Ramesh',
      lastName: 'Kulkarni',
    },
    {
      email: 'student1@kitabghar.local',
      username: 'student_arjun',
      roleSlug: 'student',
      firstName: 'Arjun',
      lastName: 'Sen',
    },
    {
      email: 'faculty1@kitabghar.local',
      username: 'prof_mehta',
      roleSlug: 'faculty',
      firstName: 'Prof. Sunita',
      lastName: 'Mehta',
    },
  ];

  const userIds = {};
  for (const u of libraryUsers) {
    const [existing] = await sequelize.query('SELECT id FROM users WHERE email = :email LIMIT 1', {
      replacements: { email: u.email },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('users', [
        {
          email: u.email,
          role_id: roleBySlug[u.roleSlug],
          status: 'active',
          email_verified_at: new Date(),
        },
      ]);
      const [inserted] = await sequelize.query('SELECT id FROM users WHERE email = :email LIMIT 1', {
        replacements: { email: u.email },
      });
      const uid = inserted[0].id;
      await queryInterface.bulkInsert('customer_profiles', [
        { user_id: uid, first_name: u.firstName, last_name: u.lastName, city: 'Pune', country: 'India' },
      ]);
      await queryInterface.bulkInsert('login_credentials', [
        {
          user_id: uid,
          username: u.username,
          password_hash: passwordHash,
          password_algo: 'bcrypt',
          password_updated_at: new Date(),
        },
      ]);
      userIds[u.email] = uid;
    } else {
      userIds[u.email] = existing[0].id;
    }
  }

  // Seed sample institution
  const [existingInst] = await sequelize.query('SELECT id FROM institutions WHERE code = "KITAB-UNIV" LIMIT 1');
  let instId;
  if (existingInst.length === 0) {
    await queryInterface.bulkInsert('institutions', [
      {
        name: 'KitabGhar Institute of Technology',
        code: 'KITAB-UNIV',
        type: 'university',
        address: 'Academic Knowledge Park, Sector 4',
        city: 'Pune',
        state: 'Maharashtra',
        contact_email: 'library@kitabghar.edu.example',
        contact_phone: '9876543210',
        is_active: true,
        settings_json: JSON.stringify({
          defaultLoanDays: 14,
          maxRenewals: 2,
          finePerDay: 5,
          defaultStudentLimit: 5,
          defaultFacultyLimit: 10,
        }),
      },
    ]);
    const [ins] = await sequelize.query('SELECT id FROM institutions WHERE code = "KITAB-UNIV" LIMIT 1');
    instId = ins[0].id;
  } else {
    instId = existingInst[0].id;
  }

  // Seed branches
  const [existingBranch] = await sequelize.query(
    'SELECT id FROM branches WHERE institution_id = :instId AND code = "CENTRAL" LIMIT 1',
    { replacements: { instId } }
  );
  let branchId;
  if (existingBranch.length === 0) {
    await queryInterface.bulkInsert('branches', [
      {
        institution_id: instId,
        name: 'Central Reference Library',
        code: 'CENTRAL',
        address: 'Main Block, Floor 1',
        phone: '020-5551001',
        is_active: true,
      },
      {
        institution_id: instId,
        name: 'Engineering & Computing Wing',
        code: 'ENG-WING',
        address: 'CSE Annex, Floor 2',
        phone: '020-5551002',
        is_active: true,
      },
    ]);
    const [br] = await sequelize.query(
      'SELECT id FROM branches WHERE institution_id = :instId AND code = "CENTRAL" LIMIT 1',
      { replacements: { instId } }
    );
    branchId = br[0].id;
  } else {
    branchId = existingBranch[0].id;
  }

  // Seed Librarian record
  const libUserId = userIds['librarian@kitabghar.local'];
  const [existingLib] = await sequelize.query('SELECT id FROM librarians WHERE user_id = :uid LIMIT 1', {
    replacements: { uid: libUserId },
  });
  if (existingLib.length === 0) {
    await queryInterface.bulkInsert('librarians', [
      {
        user_id: libUserId,
        institution_id: instId,
        branch_id: branchId,
        employee_code: 'LIB-001',
        designation: 'Chief Librarian',
        joined_at: '2024-01-15',
      },
    ]);
  }

  // Seed Student & Faculty members
  const membersToSeed = [
    {
      userId: userIds['student1@kitabghar.local'],
      memberCode: 'MEM-STU-1001',
      memberType: 'student',
      maxLimit: 5,
      profile: { enrollment_no: 'CSE2024001', department: 'Computer Science', program: 'B.Tech', semester: 6 },
    },
    {
      userId: userIds['faculty1@kitabghar.local'],
      memberCode: 'MEM-FAC-2001',
      memberType: 'faculty',
      maxLimit: 10,
      profile: { employee_no: 'FAC-CSE-08', department: 'Computer Science', designation: 'Associate Professor' },
    },
  ];

  for (const m of membersToSeed) {
    const [existingM] = await sequelize.query('SELECT id FROM library_members WHERE member_code = :code LIMIT 1', {
      replacements: { code: m.memberCode },
    });
    if (existingM.length === 0) {
      await queryInterface.bulkInsert('library_members', [
        {
          user_id: m.userId,
          institution_id: instId,
          branch_id: branchId,
          member_code: m.memberCode,
          member_type: m.memberType,
          date_of_membership: '2025-07-01',
          books_issued_count: 0,
          max_book_limit: m.maxLimit,
          status: 'active',
        },
      ]);
      const [insM] = await sequelize.query('SELECT id FROM library_members WHERE member_code = :code LIMIT 1', {
        replacements: { code: m.memberCode },
      });
      const memberId = insM[0].id;
      if (m.memberType === 'student') {
        await queryInterface.bulkInsert('student_profiles', [{ library_member_id: memberId, ...m.profile }]);
      } else {
        await queryInterface.bulkInsert('faculty_profiles', [{ library_member_id: memberId, ...m.profile }]);
      }
    }
  }

  // Seed physical inventory (study books, journals, magazines, reference)
  const physicalCatalog = [
    {
      isbn: '9780134685991',
      title: 'Effective Software Engineering',
      author_name: 'Prof. R.K. Sharma',
      publisher_name: 'Academic Press',
      material_type: 'study_book',
      edition: '4th Edition',
      price: 850.0,
      subject: 'Software Engineering',
      publication_year: 2024,
      copies: [
        { copy_code: 'KIT-SB-001', rack_no: 'R-A12' },
        { copy_code: 'KIT-SB-002', rack_no: 'R-A12' },
      ],
    },
    {
      isbn: 'ISSN-2049-1120',
      title: 'IEEE Software Systems Quarterly',
      author_name: 'IEEE Editorial Board',
      publisher_name: 'IEEE Publications',
      material_type: 'journal',
      edition: 'Vol. 41 Issue 3',
      price: 1200.0,
      subject: 'Systems Research',
      publication_year: 2025,
      copies: [{ copy_code: 'KIT-JR-001', rack_no: 'R-J04' }],
    },
    {
      isbn: 'ISSN-0975-9901',
      title: 'Scientific Explorer Monthly',
      author_name: 'Science Review Guild',
      publisher_name: 'Horizon Periodicals',
      material_type: 'magazine',
      edition: 'Nov 2025',
      price: 250.0,
      subject: 'Space & Technology',
      publication_year: 2025,
      copies: [{ copy_code: 'KIT-MG-001', rack_no: 'R-M02' }],
    },
  ];

  for (const pb of physicalCatalog) {
    const [existingPb] = await sequelize.query(
      'SELECT id FROM physical_books WHERE institution_id = :instId AND title = :title LIMIT 1',
      { replacements: { instId, title: pb.title } }
    );
    if (existingPb.length === 0) {
      await queryInterface.bulkInsert('physical_books', [
        {
          institution_id: instId,
          isbn: pb.isbn,
          title: pb.title,
          author_name: pb.author_name,
          publisher_name: pb.publisher_name,
          material_type: pb.material_type,
          edition: pb.edition,
          price: pb.price,
          subject: pb.subject,
          publication_year: pb.publication_year,
          total_quantity: pb.copies.length,
          available_quantity: pb.copies.length,
        },
      ]);
      const [insPb] = await sequelize.query(
        'SELECT id FROM physical_books WHERE institution_id = :instId AND title = :title LIMIT 1',
        { replacements: { instId, title: pb.title } }
      );
      const pbId = insPb[0].id;
      for (const c of pb.copies) {
        await queryInterface.bulkInsert('physical_book_copies', [
          {
            physical_book_id: pbId,
            branch_id: branchId,
            copy_code: c.copy_code,
            rack_no: c.rack_no,
            status: 'available',
            date_of_purchase: '2025-01-10',
          },
        ]);
      }
    }
  }

  // Seed default system settings
  const defaultSettings = [
    { key: 'platform.name', category: 'general', value_json: JSON.stringify('KitabGhar') },
    { key: 'reader.defaultTheme', category: 'reader', value_json: JSON.stringify('light') },
    { key: 'library.defaultFinePerDay', category: 'library', value_json: JSON.stringify(5) },
    { key: 'library.defaultLoanDays', category: 'library', value_json: JSON.stringify(14) },
  ];

  for (const s of defaultSettings) {
    const [existingS] = await sequelize.query('SELECT id FROM system_settings WHERE `key` = :key LIMIT 1', {
      replacements: { key: s.key },
    });
    if (existingS.length === 0) {
      await queryInterface.bulkInsert('system_settings', [s]);
    }
  }
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('system_settings', null, {});
  await queryInterface.bulkDelete('physical_book_copies', null, {});
  await queryInterface.bulkDelete('physical_books', null, {});
  await queryInterface.bulkDelete('student_profiles', null, {});
  await queryInterface.bulkDelete('faculty_profiles', null, {});
  await queryInterface.bulkDelete('library_members', null, {});
  await queryInterface.bulkDelete('librarians', null, {});
  await queryInterface.bulkDelete('branches', null, {});
  await queryInterface.bulkDelete('institutions', null, {});
}
