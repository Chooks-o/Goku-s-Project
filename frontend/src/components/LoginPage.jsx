import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Lock as LockIcon,
  ArrowBack as ArrowBackIcon, // Add this import
  Home as HomeIcon, // Add this import
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('Login form submitted');

    try {
      const result = await login(email, password);
      console.log('Login function returned:', result);

      if (result.success) {
        console.log('Login successful, checking localStorage...');
        const token = localStorage.getItem('token');
        console.log('Token in localStorage after login:', token);

        // Force a re-render and navigation
        setTimeout(() => {
          console.log('Navigating to /dashboard');
          navigate('/dashboard', { replace: true });
        }, 100);
      } else {
        console.log('Login failed:', result.message);
        setError(result.message);
      }
    } catch (err) {
      console.error('Unexpected login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Add this function to navigate back to homepage
  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Add Back to Homepage Button at the top */}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBackToHome}
          sx={{
            mb: 3,
            alignSelf: 'flex-start',
            color: 'primary.main',
            '&:hover': {
              backgroundColor: 'action.hover',
            },
          }}
        >
          Back to Homepage
        </Button>

        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <LockIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
            <Typography component="h1" variant="h4" gutterBottom>
              Staff Attendance System
            </Typography>
            <Typography component="h2" variant="h5" gutterBottom>
              Sign In
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
              size="large"
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </Box>

          {/* Alternative: You can also add a secondary button below the form
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button
              startIcon={<HomeIcon />}
              onClick={handleBackToHome}
              variant="outlined"
              sx={{
                color: 'text.secondary',
                borderColor: 'text.secondary',
                '&:hover': {
                  borderColor: 'primary.main',
                  color: 'primary.main',
                },
              }}
            >
              Return to Homepage
            </Button>
          </Box> */}

          <Box
            sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              <strong>Demo Credentials:</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Admin: admin@school.com / admin123
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Lecturer: lecturer@school.com / lecturer123
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Staff: staff@school.com / staff123
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;
