import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box, useTheme } from '@mui/material'; // Add useTheme import
import AppSidebar from './AppSidebar';
import Navigation from './Navigation';
import QuickActions from './QuickActions';

// Import pages
import Dashboard from './Dashboard';
import Activity from '../pages/Activity';
import AuditLogs from '../pages/AuditLogs';
import GeofenceHQ from '../pages/GeofenceHQ';
import GeofenceZones from '../pages/GeofenceZones';
import LeaveRequests from '../pages/LeaveRequests';
import Notifications from '../pages/Notifications';
import Profile from '../pages/Profile';
import Settings from '../pages/Settings';
import Users from '../pages/Users';
import NotFound from '../pages/NotFound';

const Applayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const theme = useTheme(); // Get current theme

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
      }}
    >
      <AppSidebar open={sidebarOpen} onToggle={toggleSidebar} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navigation onToggleSidebar={toggleSidebar} />

        <Box
          component="main"
          sx={{
            flex: 1,
            p: 3,
            backgroundColor: theme.palette.background.default,
            transition: 'background-color 0.3s ease',
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/geofence-hq" element={<GeofenceHQ />} />
            <Route path="/geofence-zones" element={<GeofenceZones />} />
            <Route path="/leave-requests" element={<LeaveRequests />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/users" element={<Users />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Box>
      </Box>
      <QuickActions />
    </Box>
  );
};

export default Applayout;
