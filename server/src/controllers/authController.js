import asyncHandler from '../utils/asyncHandler.js';
import { clearAuthCookies, setAuthCookies } from '../utils/tokens.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body, req);
  setAuthCookies(res, result.accessToken, result.refreshToken);

  res.status(201).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
      ...(result.devVerificationToken ? { devVerificationToken: result.devVerificationToken } : {}),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body, req);
  setAuthCookies(res, result.accessToken, result.refreshToken);

  res.status(200).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.refreshUserSession(rawRefreshToken);
  setAuthCookies(res, result.accessToken, result.refreshToken);

  res.status(200).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user?.sub, req);
  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getAuthenticatedUser(req.user.sub);
  res.status(200).json({
    success: true,
    data: user,
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmailToken(req.body.token);
  res.status(200).json({
    success: true,
    message: 'Email verified successfully',
    data: user,
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const result = await authService.requestEmailVerification(req.user.sub);
  res.status(200).json({
    success: true,
    message: 'Verification instructions generated',
    data: result,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  res.status(200).json({
    success: true,
    message: 'If an account matches that email, reset instructions have been issued.',
    data: result,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPasswordWithToken(req.body);
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. Please sign in again.',
  });
});
