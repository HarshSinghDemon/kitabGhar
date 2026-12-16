const roles = [
  { name: 'Customer', slug: 'customer', description: 'General digital eBook reader and buyer' },
  { name: 'Author', slug: 'author', description: 'Content creator who uploads and manages eBooks' },
  { name: 'Publisher', slug: 'publisher', description: 'Publishing house managing catalogs and royalties' },
  { name: 'Student', slug: 'student', description: 'Institutional library student member' },
  { name: 'Faculty', slug: 'faculty', description: 'Institutional library faculty educator' },
  { name: 'Librarian', slug: 'librarian', description: 'Institutional physical circulation and branch manager' },
  { name: 'Administrator', slug: 'admin', description: 'Platform administrator with full system governance' },
];

const permissions = [
  { key: 'ebook.browse', module: 'catalog', description: 'Browse and search digital eBook catalog' },
  { key: 'ebook.upload', module: 'catalog', description: 'Upload and manage eBook files and metadata' },
  { key: 'ebook.read', module: 'reader', description: 'Read acquired or subscribed eBooks online' },
  { key: 'order.create', module: 'storefront', description: 'Place digital eBook orders and payments' },
  { key: 'subscription.manage', module: 'storefront', description: 'Manage personal subscription plans' },
  { key: 'review.create', module: 'community', description: 'Submit ratings and reviews' },
  { key: 'review.moderate', module: 'admin', description: 'Moderate user reviews' },
  { key: 'library.catalog.manage', module: 'institutional_library', description: 'Manage physical books, journals, magazines, and copies' },
  { key: 'library.member.manage', module: 'institutional_library', description: 'Register and manage student/faculty library members' },
  { key: 'library.circulation.manage', module: 'institutional_library', description: 'Issue, renew, return books and assess fines/bills' },
  { key: 'library.reports.view', module: 'institutional_library', description: 'View institutional library circulation reports' },
  { key: 'admin.dashboard.view', module: 'admin', description: 'Access platform analytics and system dashboard' },
  { key: 'admin.users.manage', module: 'admin', description: 'Manage user accounts, roles, and permissions' },
  { key: 'support.tickets.manage', module: 'support', description: 'View and resolve customer support tickets' },
];

const rolePermissionMap = {
  customer: ['ebook.browse', 'ebook.read', 'order.create', 'subscription.manage', 'review.create'],
  author: ['ebook.browse', 'ebook.upload', 'ebook.read', 'review.create'],
  publisher: ['ebook.browse', 'ebook.upload', 'ebook.read', 'review.create'],
  student: ['ebook.browse', 'ebook.read', 'order.create', 'review.create', 'library.reports.view'],
  faculty: ['ebook.browse', 'ebook.read', 'order.create', 'review.create', 'library.reports.view'],
  librarian: [
    'ebook.browse',
    'library.catalog.manage',
    'library.member.manage',
    'library.circulation.manage',
    'library.reports.view',
  ],
  admin: permissions.map((p) => p.key),
};

export async function up({ context: queryInterface }) {
  const sequelize = queryInterface.sequelize;

  for (const role of roles) {
    const [existing] = await sequelize.query('SELECT id FROM roles WHERE slug = :slug LIMIT 1', {
      replacements: { slug: role.slug },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('roles', [role]);
    }
  }

  for (const perm of permissions) {
    const [existing] = await sequelize.query('SELECT id FROM permissions WHERE `key` = :key LIMIT 1', {
      replacements: { key: perm.key },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('permissions', [perm]);
    }
  }

  const [roleRows] = await sequelize.query('SELECT id, slug FROM roles');
  const [permRows] = await sequelize.query('SELECT id, `key` FROM permissions');
  const roleBySlug = Object.fromEntries(roleRows.map((r) => [r.slug, r.id]));
  const permByKey = Object.fromEntries(permRows.map((p) => [p.key, p.id]));

  for (const [slug, keys] of Object.entries(rolePermissionMap)) {
    const roleId = roleBySlug[slug];
    if (!roleId) continue;

    for (const key of keys) {
      const permissionId = permByKey[key];
      if (!permissionId) continue;

      const [existing] = await sequelize.query(
        'SELECT role_id FROM role_permissions WHERE role_id = :roleId AND permission_id = :permissionId LIMIT 1',
        { replacements: { roleId, permissionId } }
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('role_permissions', [{ role_id: roleId, permission_id: permissionId }]);
      }
    }
  }
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('role_permissions', null, {});
  await queryInterface.bulkDelete('permissions', null, {});
  await queryInterface.bulkDelete('roles', null, {});
}
