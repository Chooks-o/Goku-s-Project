import React from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from '../components/AdminDashboard';
import EmployeeDashboard from '../components/EmployeeDashboard';

const Index = () => {
  const { user, isAdmin, isTeacher } = useAuth();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.name}!
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        {isAdmin
          ? 'Administrator Dashboard'
          : isTeacher
          ? 'Teacher Dashboard'
          : 'Staff Dashboard'}
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        {isAdmin || isTeacher ? <AdminDashboard /> : <EmployeeDashboard />}
      </Paper>
    </Box>
  );
};

export default Index;
