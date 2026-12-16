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
  // 1. roles
  await queryInterface.createTable('roles', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: Sequelize.STRING(60), allowNull: false, unique: true },
    slug: { type: Sequelize.STRING(60), allowNull: false, unique: true },
    description: { type: Sequelize.STRING(255), allowNull: true },
    ...timestamps(Sequelize),
  });

  // 2. permissions
  await queryInterface.createTable('permissions', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    key: { type: Sequelize.STRING(100), allowNull: false, unique: true },
    module: { type: Sequelize.STRING(60), allowNull: false },
    description: { type: Sequelize.STRING(255), allowNull: true },
    ...timestamps(Sequelize),
  });

  // 3. role_permissions
  await queryInterface.createTable('role_permissions', {
    role_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: { model: 'roles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    permission_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: { model: 'permissions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    ...timestamps(Sequelize),
  });

  // 4. users (core identity; maps to PDF Customer/User)
  await queryInterface.createTable('users', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    email: { type: Sequelize.STRING(120), allowNull: false, unique: true },
    role_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'roles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    status: {
      type: Sequelize.ENUM('active', 'inactive', 'suspended', 'pending_verification'),
      allowNull: false,
      defaultValue: 'active',
    },
    email_verified_at: { type: Sequelize.DATE, allowNull: true },
    mfa_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('users', ['role_id'], { name: 'idx_users_role_id' });
  await queryInterface.addIndex('users', ['status'], { name: 'idx_users_status' });

  // 5. customer_profiles (preserves & expands PDF Customer + Customer Detail tables)
  await queryInterface.createTable('customer_profiles', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    first_name: { type: Sequelize.STRING(60), allowNull: false },
    last_name: { type: Sequelize.STRING(60), allowNull: false },
    dob: { type: Sequelize.DATEONLY, allowNull: true },
    gender: { type: Sequelize.ENUM('M', 'F', 'O', 'N'), allowNull: true },
    phone_number: { type: Sequelize.STRING(20), allowNull: true },
    address_line: { type: Sequelize.STRING(255), allowNull: true },
    city: { type: Sequelize.STRING(80), allowNull: true },
    state: { type: Sequelize.STRING(80), allowNull: true },
    zip_code: { type: Sequelize.STRING(20), allowNull: true },
    country: { type: Sequelize.STRING(80), allowNull: true },
    avatar_url: { type: Sequelize.STRING(500), allowNull: true },
    reading_preferences: { type: Sequelize.JSON, allowNull: true },
    ...timestamps(Sequelize),
  });
  await queryInterface.addIndex('customer_profiles', ['phone_number'], { name: 'idx_customer_profiles_phone' });

  // 6. login_credentials (preserves & secures PDF Login table — hashes only, never plaintext)
  await queryInterface.createTable('login_credentials', {
    id: { type: Sequelize.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    username: { type: Sequelize.STRING(60), allowNull: false, unique: true },
    password_hash: { type: Sequelize.STRING(255), allowNull: false },
    password_algo: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'bcrypt' },
    password_updated_at: { type: Sequelize.DATE, allowNull: true },
    failed_login_attempts: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    locked_until: { type: Sequelize.DATE, allowNull: true },
    last_login_at: { type: Sequelize.DATE, allowNull: true },
    refresh_token_hash: { type: Sequelize.STRING(255), allowNull: true },
    ...timestamps(Sequelize),
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('login_credentials');
  await queryInterface.dropTable('customer_profiles');
  await queryInterface.dropTable('users');
  await queryInterface.dropTable('role_permissions');
  await queryInterface.dropTable('permissions');
  await queryInterface.dropTable('roles');
}
