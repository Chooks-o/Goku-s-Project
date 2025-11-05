import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Delete as DeleteIcon,
  MarkEmailRead as MarkEmailReadIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

// Persistent notifications service using localStorage
const persistentNotificationsService = {
  getNotifications: () => {
    try {
      const stored = localStorage.getItem('attendantly_notifications');
      if (stored) {
        return JSON.parse(stored);
      }
      // Initial notifications if none exist
      const initialNotifications = [
        {
          id: 1,
          title: 'Welcome to Attendantly',
          message: 'Your university staff attendance system is now active.',
          type: 'info',
          isRead: false,
          timestamp: new Date().toISOString(),
        },
        {
          id: 2,
          title: 'System Update',
          message: 'Attendance system has been updated with new features.',
          type: 'success',
          isRead: false,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        },
      ];
      localStorage.setItem(
        'attendantly_notifications',
        JSON.stringify(initialNotifications)
      );
      return initialNotifications;
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  },

  saveNotifications: (notifications) => {
    try {
      localStorage.setItem(
        'attendantly_notifications',
        JSON.stringify(notifications)
      );
      return true;
    } catch (error) {
      console.error('Error saving notifications:', error);
      return false;
    }
  },

  markAsRead: (notificationId) => {
    const notifications = persistentNotificationsService.getNotifications();
    const updatedNotifications = notifications.map((notification) =>
      notification.id === notificationId
        ? { ...notification, isRead: true }
        : notification
    );
    return persistentNotificationsService.saveNotifications(
      updatedNotifications
    );
  },

  markAllAsRead: () => {
    const notifications = persistentNotificationsService.getNotifications();
    const updatedNotifications = notifications.map((notification) => ({
      ...notification,
      isRead: true,
    }));
    return persistentNotificationsService.saveNotifications(
      updatedNotifications
    );
  },

  deleteNotification: (notificationId) => {
    const notifications = persistentNotificationsService.getNotifications();
    const updatedNotifications = notifications.filter(
      (notification) => notification.id !== notificationId
    );
    return persistentNotificationsService.saveNotifications(
      updatedNotifications
    );
  },

  clearAll: () => {
    return persistentNotificationsService.saveNotifications([]);
  },

  addNotification: (notification) => {
    const notifications = persistentNotificationsService.getNotifications();
    const newNotification = {
      id: Date.now(), // Use timestamp as ID
      ...notification,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    const updatedNotifications = [newNotification, ...notifications];
    return persistentNotificationsService.saveNotifications(
      updatedNotifications
    );
  },
};

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = () => {
    try {
      setLoading(true);
      let notificationsData = persistentNotificationsService.getNotifications();

      // Filter notifications based on user role if needed
      if (user?.role === 'admin') {
        // Admin might see system-wide notifications
        notificationsData = notificationsData.filter(
          (n) => n.audience !== 'staff_only'
        );
      } else if (user?.role === 'staff' || user?.role === 'lecturer') {
        // Staff and lecturers see general notifications
        notificationsData = notificationsData.filter(
          (n) => n.audience !== 'admin_only'
        );
      }

      setNotifications(notificationsData);
    } catch (err) {
      setError('Failed to fetch notifications');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'info':
        return <InfoIcon color="info" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'success':
        return <CheckCircleIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <NotificationsIcon />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'info':
        return 'info';
      case 'warning':
        return 'warning';
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const markAsRead = (id) => {
    try {
      persistentNotificationsService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (err) {
      setError('Failed to mark notification as read');
    }
  };

  const markAllAsRead = () => {
    try {
      persistentNotificationsService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, isRead: true }))
      );
    } catch (err) {
      setError('Failed to mark all notifications as read');
    }
  };

  const deleteNotification = (id) => {
    try {
      persistentNotificationsService.deleteNotification(id);
      setNotifications((prev) =>
        prev.filter((notification) => notification.id !== id)
      );
    } catch (err) {
      setError('Failed to delete notification');
    }
  };

  const clearAll = () => {
    try {
      persistentNotificationsService.clearAll();
      setNotifications([]);
    } catch (err) {
      setError('Failed to clear all notifications');
    }
  };

  // Function to add a test notification (you can call this from browser console)
  const addTestNotification = () => {
    const newNotification = {
      title: 'Test Notification',
      message:
        'This is a test notification added at ' +
        new Date().toLocaleTimeString(),
      type: 'info',
    };
    persistentNotificationsService.addNotification(newNotification);
    fetchNotifications(); // Refresh the list
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">Notifications</Typography>

        <Box sx={{ display: 'flex', gap: 1, borderRadius: 5 }}>
          {unreadCount > 0 && (
            <Button
              variant="outlined"
              startIcon={<MarkEmailReadIcon />}
              onClick={markAllAsRead}
            >
              Mark All as Read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={clearAll}
            >
              Clear All
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Notification Stats */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 5 }}>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {notifications.length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {unreadCount}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Unread
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {notifications.length - unreadCount}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Read
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Notifications List */}
      <Paper sx={{ p: 3, borderRadius: 10 }}>
        <List>
          {notifications.map((notification, index) => (
            <React.Fragment key={notification.id}>
              <ListItem>
                <ListItemIcon>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>

                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: notification.isRead ? 'normal' : 'bold',
                        }}
                      >
                        {notification.title}
                      </Typography>
                      <Chip
                        label={notification.type}
                        color={getTypeColor(notification.type)}
                        size="small"
                      />
                      {!notification.isRead && (
                        <Chip
                          label="New"
                          color="primary"
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(notification.timestamp).toLocaleString()}
                      </Typography>
                    </Box>
                  }
                />

                <ListItemSecondaryAction>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {!notification.isRead && (
                      <IconButton
                        edge="end"
                        color="primary"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <MarkEmailReadIcon />
                      </IconButton>
                    )}
                    <IconButton
                      edge="end"
                      color="error"
                      onClick={() => deleteNotification(notification.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>

              {index < notifications.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>

        {notifications.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <NotificationsIcon
              sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }}
            />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No notifications
            </Typography>
            <Typography variant="body2" color="textSecondary">
              You're all caught up! New notifications will appear here.
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default Notifications;
