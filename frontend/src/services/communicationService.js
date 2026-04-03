import api from './api';

export const getAnnouncements = () =>
    api.get('/communication/announcements/');

export const createAnnouncement = (data) =>
    api.post('/communication/announcements/', data);

export const getEvents = () =>
    api.get('/communication/events/');

export const createEvent = (data) =>
    api.post('/communication/events/', data);

export const getNotifications = () =>
    api.get('/communication/notifications/');

export const markNotificationRead = (id) =>
    api.patch(`/communication/notifications/${id}/read/`);

export const getMessages = () =>
    api.get('/communication/messages/');

export const sendMessage = (data) =>
    api.post('/communication/messages/', data);
