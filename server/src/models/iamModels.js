import { DataTypes } from 'sequelize';

export function defineIamModels(sequelize) {
  const Role = sequelize.define(
    'Role',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
    },
    { tableName: 'roles' }
  );

  const Permission = sequelize.define(
    'Permission',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      module: { type: DataTypes.STRING(60), allowNull: false },
      description: { type: DataTypes.STRING(255), allowNull: true },
    },
    { tableName: 'permissions' }
  );

  const RolePermission = sequelize.define(
    'RolePermission',
    {
      roleId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, field: 'role_id' },
      permissionId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, field: 'permission_id' },
    },
    { tableName: 'role_permissions' }
  );

  const User = sequelize.define(
    'User',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
      roleId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'role_id' },
      status: {
        type: DataTypes.ENUM('active', 'inactive', 'suspended', 'pending_verification'),
        allowNull: false,
        defaultValue: 'active',
      },
      emailVerifiedAt: { type: DataTypes.DATE, allowNull: true, field: 'email_verified_at' },
      mfaEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'mfa_enabled' },
    },
    { tableName: 'users' }
  );

  const CustomerProfile = sequelize.define(
    'CustomerProfile',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      firstName: { type: DataTypes.STRING(60), allowNull: false, field: 'first_name' },
      lastName: { type: DataTypes.STRING(60), allowNull: false, field: 'last_name' },
      dob: { type: DataTypes.DATEONLY, allowNull: true },
      gender: { type: DataTypes.ENUM('M', 'F', 'O', 'N'), allowNull: true },
      phoneNumber: { type: DataTypes.STRING(20), allowNull: true, field: 'phone_number' },
      addressLine: { type: DataTypes.STRING(255), allowNull: true, field: 'address_line' },
      city: { type: DataTypes.STRING(80), allowNull: true },
      state: { type: DataTypes.STRING(80), allowNull: true },
      zipCode: { type: DataTypes.STRING(20), allowNull: true, field: 'zip_code' },
      country: { type: DataTypes.STRING(80), allowNull: true },
      avatarUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'avatar_url' },
      readingPreferences: { type: DataTypes.JSON, allowNull: true, field: 'reading_preferences' },
    },
    { tableName: 'customer_profiles' }
  );

  const LoginCredential = sequelize.define(
    'LoginCredential',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      username: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
      passwordAlgo: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'bcrypt', field: 'password_algo' },
      passwordUpdatedAt: { type: DataTypes.DATE, allowNull: true, field: 'password_updated_at' },
      failedLoginAttempts: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'failed_login_attempts' },
      lockedUntil: { type: DataTypes.DATE, allowNull: true, field: 'locked_until' },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true, field: 'last_login_at' },
      refreshTokenHash: { type: DataTypes.STRING(255), allowNull: true, field: 'refresh_token_hash' },
      emailVerificationTokenHash: { type: DataTypes.STRING(255), allowNull: true, field: 'email_verification_token_hash' },
      emailVerificationExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'email_verification_expires_at' },
      passwordResetTokenHash: { type: DataTypes.STRING(255), allowNull: true, field: 'password_reset_token_hash' },
      passwordResetExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'password_reset_expires_at' },
    },
    {
      tableName: 'login_credentials',
      defaultScope: {
        attributes: {
          exclude: [
            'passwordHash',
            'refreshTokenHash',
            'emailVerificationTokenHash',
            'passwordResetTokenHash',
          ],
        },
      },
      scopes: {
        withSecrets: { attributes: {} },
      },
    }
  );

  return { Role, Permission, RolePermission, User, CustomerProfile, LoginCredential };
}
