import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import env from '../config/env.js';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { recordAuditLog } from '../utils/audit.js';
import { sendEmailNotification } from './emailAdapter.js';
import {
  generateRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
} from '../utils/tokens.js';

async function loadUserContext(userId) {
  const user = await models.User.findByPk(userId, {
    include: [
      {
        model: models.Role,
        as: 'role',
        include: [{ model: models.Permission, as: 'permissions', through: { attributes: [] } }],
      },
      { model: models.CustomerProfile, as: 'profile' },
      { model: models.LoginCredential, as: 'credential', attributes: ['username', 'lastLoginAt'] },
      { model: models.Author, as: 'authorProfile' },
      { model: models.Publisher, as: 'publisherProfile' },
    ],
  });

  if (!user) return null;

  const permissions = (user.role?.permissions || []).map((p) => p.key);

  return {
    id: user.id,
    email: user.email,
    username: user.credential?.username || null,
    status: user.status,
    emailVerified: Boolean(user.emailVerifiedAt),
    role: user.role?.slug || 'customer',
    roleName: user.role?.name || 'Customer',
    permissions,
    profile: user.profile,
    authorProfile: user.authorProfile || null,
    publisherProfile: user.publisherProfile || null,
    lastLoginAt: user.credential?.lastLoginAt || null,
  };
}

function buildJwtPayload(userCtx) {
  return {
    sub: userCtx.id,
    email: userCtx.email,
    username: userCtx.username,
    role: userCtx.role,
    permissions: userCtx.permissions,
  };
}

export async function registerUser(payload, req = null) {
  const existingEmail = await models.User.findOne({ where: { email: payload.email.toLowerCase() } });
  if (existingEmail) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const existingUsername = await models.LoginCredential.findOne({
    where: { username: payload.username },
  });
  if (existingUsername) {
    throw ApiError.conflict('This username is already taken');
  }

  const role = await models.Role.findOne({ where: { slug: payload.role || 'customer' } });
  if (!role) {
    throw ApiError.badRequest('Selected role is not configured');
  }

  const passwordHash = await bcrypt.hash(payload.password, env.security.bcryptSaltRounds);
  const rawVerificationToken = generateRandomToken(24);
  const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const createdUser = await sequelize.transaction(async (t) => {
    const user = await models.User.create(
      {
        email: payload.email.toLowerCase(),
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
      },
      { transaction: t }
    );

    await models.LoginCredential.create(
      {
        userId: user.id,
        username: payload.username,
        passwordHash,
        passwordAlgo: 'bcrypt',
        passwordUpdatedAt: new Date(),
        emailVerificationTokenHash: hashToken(rawVerificationToken),
        emailVerificationExpiresAt: verificationExpires,
      },
      { transaction: t }
    );

    if (role.slug === 'author') {
      await models.Author.create(
        {
          userId: user.id,
          penName: payload.penName?.trim() || `${payload.firstName} ${payload.lastName}`,
          verified: false,
        },
        { transaction: t }
      );
    } else if (role.slug === 'publisher') {
      await models.Publisher.create(
        {
          userId: user.id,
          name: payload.publisherName?.trim() || `${payload.firstName} ${payload.lastName} Press`,
          contactEmail: user.email,
          verified: false,
        },
        { transaction: t }
      );
    }

    return user;
  });

  const userCtx = await loadUserContext(createdUser.id);
  const jwtPayload = buildJwtPayload(userCtx);
  const accessToken = signAccessToken(jwtPayload);
  const refreshToken = signRefreshToken({ sub: createdUser.id });

  await models.LoginCredential.update(
    { refreshTokenHash: hashToken(refreshToken) },
    { where: { userId: createdUser.id } }
  );

  await recordAuditLog({
    actorUserId: createdUser.id,
    action: 'user.register',
    entityType: 'user',
    entityId: createdUser.id,
    req,
    details: { role: role.slug },
  });

  await sendEmailNotification({
    to: userCtx.email,
    subject: 'Verify your KitabGhar account',
    text: `Welcome to KitabGhar! Your email verification token: ${rawVerificationToken}`,
  }).catch(() => {});

  return {
    user: userCtx,
    accessToken,
    refreshToken,
    ...(!env.isProduction ? { devVerificationToken: rawVerificationToken } : {}),
  };
}

export async function loginUser({ usernameOrEmail, password }, req = null) {
  const trimmed = usernameOrEmail.trim();
  const userByEmail = trimmed.includes('@')
    ? await models.User.findOne({ where: { email: trimmed.toLowerCase() } })
    : null;

  const credential = await models.LoginCredential.scope('withSecrets').findOne({
    where: userByEmail
      ? { userId: userByEmail.id }
      : { username: trimmed },
  });

  if (!credential) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  if (credential.lockedUntil && new Date(credential.lockedUntil) > new Date()) {
    throw ApiError.forbidden('Account temporarily locked due to repeated failed attempts');
  }

  const user = await models.User.findByPk(credential.userId);
  if (!user || user.status === 'suspended' || user.status === 'inactive') {
    throw ApiError.forbidden('Account is not active');
  }

  const valid = await bcrypt.compare(password, credential.passwordHash);
  if (!valid) {
    const attempts = (credential.failedLoginAttempts || 0) + 1;
    const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await credential.update({ failedLoginAttempts: attempts, lockedUntil });
    throw ApiError.unauthorized('Invalid credentials');
  }

  const userCtx = await loadUserContext(user.id);
  const accessToken = signAccessToken(buildJwtPayload(userCtx));
  const refreshToken = signRefreshToken({ sub: user.id });

  await credential.update({
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLoginAt: new Date(),
    refreshTokenHash: hashToken(refreshToken),
  });

  await recordAuditLog({
    actorUserId: user.id,
    action: 'user.login',
    entityType: 'user',
    entityId: user.id,
    req,
  });

  return { user: userCtx, accessToken, refreshToken };
}

export async function refreshUserSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw ApiError.unauthorized('Refresh token missing');
  }

  let decoded;
  try {
    decoded = jwt.verify(rawRefreshToken, env.jwt.refreshSecret);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const credential = await models.LoginCredential.scope('withSecrets').findOne({
    where: {
      userId: decoded.sub,
      refreshTokenHash: hashToken(rawRefreshToken),
    },
  });

  if (!credential) {
    throw ApiError.unauthorized('Session has been revoked');
  }

  const userCtx = await loadUserContext(decoded.sub);
  if (!userCtx || userCtx.status !== 'active') {
    throw ApiError.forbidden('Account is not active');
  }

  const accessToken = signAccessToken(buildJwtPayload(userCtx));
  const refreshToken = signRefreshToken({ sub: userCtx.id });
  await credential.update({ refreshTokenHash: hashToken(refreshToken) });

  return { user: userCtx, accessToken, refreshToken };
}

export async function logoutUser(userId, req = null) {
  if (userId) {
    await models.LoginCredential.update({ refreshTokenHash: null }, { where: { userId } });
    await recordAuditLog({
      actorUserId: userId,
      action: 'user.logout',
      entityType: 'user',
      entityId: userId,
      req,
    });
  }
}

export async function verifyEmailToken(rawToken) {
  const tokenHash = hashToken(rawToken);
  const credential = await models.LoginCredential.scope('withSecrets').findOne({
    where: {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: { [Op.gt]: new Date() },
    },
  });

  if (!credential) {
    throw ApiError.badRequest('Verification token is invalid or expired');
  }

  await sequelize.transaction(async (t) => {
    await models.User.update(
      { emailVerifiedAt: new Date() },
      { where: { id: credential.userId }, transaction: t }
    );
    await credential.update(
      {
        emailVerificationTokenHash: null,
        emailVerificationExpiresAt: null,
      },
      { transaction: t }
    );
  });

  return loadUserContext(credential.userId);
}

export async function requestEmailVerification(userId) {
  const credential = await models.LoginCredential.scope('withSecrets').findOne({ where: { userId } });
  if (!credential) {
    throw ApiError.notFound('Account credentials not found');
  }

  const rawToken = generateRandomToken(24);
  await credential.update({
    emailVerificationTokenHash: hashToken(rawToken),
    emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const user = await models.User.findByPk(userId, { attributes: ['email'] });
  if (user?.email) {
    await sendEmailNotification({
      to: user.email,
      subject: 'KitabGhar Email Verification Code',
      text: `Your KitabGhar verification token: ${rawToken}`,
    }).catch(() => {});
  }

  return {
    sent: true,
    ...(!env.isProduction ? { devVerificationToken: rawToken } : {}),
  };
}

export async function requestPasswordReset(email) {
  const user = await models.User.findOne({ where: { email: email.toLowerCase() } });
  if (!user) {
    return { sent: true };
  }

  const rawToken = generateRandomToken(24);
  await models.LoginCredential.update(
    {
      passwordResetTokenHash: hashToken(rawToken),
      passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
    { where: { userId: user.id } }
  );

  await sendEmailNotification({
    to: user.email,
    subject: 'KitabGhar Password Reset Request',
    text: `Use this password reset token within 1 hour: ${rawToken}`,
  }).catch(() => {});

  return {
    sent: true,
    ...(!env.isProduction ? { devResetToken: rawToken } : {}),
  };
}

export async function resetPasswordWithToken({ token, newPassword }) {
  const tokenHash = hashToken(token);
  const credential = await models.LoginCredential.scope('withSecrets').findOne({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { [Op.gt]: new Date() },
    },
  });

  if (!credential) {
    throw ApiError.badRequest('Password reset token is invalid or expired');
  }

  const passwordHash = await bcrypt.hash(newPassword, env.security.bcryptSaltRounds);
  await credential.update({
    passwordHash,
    passwordUpdatedAt: new Date(),
    passwordResetTokenHash: null,
    passwordResetExpiresAt: null,
    refreshTokenHash: null,
    failedLoginAttempts: 0,
    lockedUntil: null,
  });

  return true;
}

export async function getAuthenticatedUser(userId) {
  const userCtx = await loadUserContext(userId);
  if (!userCtx) {
    throw ApiError.notFound('User not found');
  }
  return userCtx;
}
