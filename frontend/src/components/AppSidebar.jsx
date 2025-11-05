import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Toolbar,
  Typography,
  Divider,
  Box,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  LocationOn as LocationIcon,
  Map as MapIcon,
  Notifications as NotificationsIcon,
  Assignment as AssignmentIcon,
  Settings as SettingsIcon,
  AccountCircle as ProfileIcon,
  Assessment as AuditIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const drawerWidth = 240;

const AppSidebar = ({ open, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, isTeacher } = useAuth(); // Use isTeacher (not isLecturer)

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/', show: true },
    { text: 'Activity', icon: <ScheduleIcon />, path: '/activity', show: true }, // Changed to true - everyone can see // Only admin
    { text: 'Users', icon: <PeopleIcon />, path: '/users', show: isAdmin }, // Only admin
    {
      text: 'Leave Requests',
      icon: <AssignmentIcon />,
      path: '/leave-requests',
      show: true, // Everyone sees their own leave requests
    },
    {
      text: 'Notifications',
      icon: <NotificationsIcon />,
      path: '/notifications',
      show: true, // Everyone
    },
    {
      text: 'Audit Logs',
      icon: <AuditIcon />,
      path: '/audit-logs',
      show: isAdmin, // Only admin
    },
    {
      text: 'Settings',
      icon: <SettingsIcon />,
      path: '/settings',
      show: isAdmin, // Only admin
    },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? drawerWidth : 56,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : 56,
          boxSizing: 'border-box',
          transition: 'width 0.3s',
          overflowX: 'hidden',
        },
      }}
    >
      <Toolbar>
        {open && (
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Attendantly
          </Typography>
        )}
        <ListItemButton
          onClick={onToggle}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: open ? 3 : 'auto',
              justifyContent: 'center',
            }}
          >
            {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </ListItemIcon>
        </ListItemButton>
      </Toolbar>

      <Divider />

      <List>
        {menuItems.map(
          (item) =>
            item.show && (
              <ListItem
                key={item.text}
                disablePadding
                sx={{ display: 'block' }}
              >
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={location.pathname === item.path}
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? 'initial' : 'center',
                    px: 2.5,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 3 : 'auto',
                      justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{
                      opacity: open ? 1 : 0,
                      transition: 'opacity 0.3s',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            )
        )}
      </List>

      <Box sx={{ mt: 'auto', p: 2 }}>
        <ListItemButton
          onClick={() => handleNavigation('/profile')}
          selected={location.pathname === '/profile'}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: open ? 3 : 'auto',
              justifyContent: 'center',
            }}
          >
            <ProfileIcon />
          </ListItemIcon>
          <ListItemText
            primary="Profile"
            sx={{
              opacity: open ? 1 : 0,
              transition: 'opacity 0.3s',
            }}
          />
        </ListItemButton>
      </Box>
    </Drawer>
  );
};

export default AppSidebar;
