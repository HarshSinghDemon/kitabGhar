import asyncHandler from '../utils/asyncHandler.js';
import { getAuthenticatedUser } from '../services/authService.js';
import * as userService from '../services/userService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await getAuthenticatedUser(req.user.sub);
  res.status(200).json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updated = await userService.updateUserProfile(req.user.sub, req.body);
  res.status(200).json({ success: true, data: updated });
});

export const changePassword = asyncHandler(async (req, res) => {
  await userService.changeUserPassword(req.user.sub, req.body, req);
  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await userService.getCustomerDashboard(req.user.sub);
  res.status(200).json({ success: true, data });
});

export const getLibrary = asyncHandler(async (req, res) => {
  const items = await userService.getPersonalLibrary(req.user.sub, req.query.filter);
  res.status(200).json({ success: true, data: items });
});

export const getReadingHistory = asyncHandler(async (req, res) => {
  const items = await userService.getReadingHistory(req.user.sub);
  res.status(200).json({ success: true, data: items });
});

export const getNotifications = asyncHandler(async (req, res) => {
  const items = await userService.getUserNotifications(req.user.sub);
  res.status(200).json({ success: true, data: items });
});

export const readNotification = asyncHandler(async (req, res) => {
  const item = await userService.markNotificationRead(req.user.sub, req.params.id);
  res.status(200).json({ success: true, data: item });
});

export const readAllNotifications = asyncHandler(async (req, res) => {
  await userService.markAllNotificationsRead(req.user.sub);
  res.status(200).json({ success: true, message: 'All notifications marked as read' });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  await userService.deleteUserNotification(req.user.sub, req.params.id);
  res.status(200).json({ success: true, message: 'Notification deleted' });
});

export const getNotificationPreferences = asyncHandler(async (req, res) => {
  const prefs = await userService.getNotificationPreferences(req.user.sub);
  res.status(200).json({ success: true, data: prefs });
});

export const updateNotificationPreferences = asyncHandler(async (req, res) => {
  const prefs = await userService.updateNotificationPreferences(req.user.sub, req.body);
  res.status(200).json({ success: true, data: prefs });
});

export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await userService.getUserReviews(req.user.sub);
  res.status(200).json({ success: true, data: reviews });
});
