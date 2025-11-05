import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from './AdminDashboard';
import UserDashboard from './UserDashboard';

const Dashboard = () => {
  const { isAdmin } = useAuth();

  console.log(
    'Dashboard - Showing:',
    isAdmin ? 'AdminDashboard' : 'UserDashboard'
  );

  // Only show AdminDashboard for actual admin users
  // Show UserDashboard for everyone else (staff AND lecturers)
  return isAdmin ? <AdminDashboard /> : <UserDashboard />;
};

export default Dashboard;
