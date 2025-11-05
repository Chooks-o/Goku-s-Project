import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { authService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ProfilePicture from '../components/ProfilePicture';

const Profile = () => {
  const theme = useTheme();
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pictureUpdated, setPictureUpdated] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    position: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        department: user.department || '',
        position: user.position || '',
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Update Profile button clicked');
    console.log('Form data being sent:', formData);

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      console.log('Sending update request...');
      const result = await authService.updateProfile(formData);
      console.log('Update response:', result);

      if (updateUser && result.data) {
        updateUser(result.data);
        console.log('User context updated');
      } else if (updateUser) {
        updateUser(formData);
        console.log('User context updated with form data');
      }

      setSuccess('Profile updated successfully');
    } catch (err) {
      console.error('Update failed:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePictureChange = () => {
    setPictureUpdated((prev) => prev + 1);
    setSuccess('Profile picture updated successfully!');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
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
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        My Profile
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Information Card */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Box sx={{ mb: 3 }}>
                <ProfilePicture
                  userId={user.id}
                  userName={user.name}
                  size="xlarge"
                  editable={true}
                  isCurrentUser={true}
                  onPictureChange={handlePictureChange}
                  key={pictureUpdated}
                />
              </Box>

              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                {user.name}
              </Typography>

              <Typography
                variant="body2"
                color="textSecondary"
                gutterBottom
                sx={{
                  textTransform: 'capitalize',
                  fontWeight: 500,
                }}
              >
                {user.role}
              </Typography>

              <Box sx={{ mt: 3, textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <BadgeIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Employee ID
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {user.employee_id}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Email
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {user.email}
                    </Typography>
                  </Box>
                </Box>

                {user.department && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BusinessIcon color="action" sx={{ mr: 2 }} />
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Department
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {user.department}
                      </Typography>
                    </Box>
                  </Box>
                )}

                {user.position && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <WorkIcon color="action" sx={{ mr: 2 }} />
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Position
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {user.position}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 3 }} />

              <Typography variant="body2" color="textSecondary">
                Member since {new Date(user.created_at).toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Edit Profile Form */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 3,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Edit Profile Information
            </Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    margin="normal"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    margin="normal"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Department"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    margin="normal"
                    select
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  >
                    <option value="">Select Department</option>
                    <option value="Bio-Medical Engineering">
                      Bio-Medical Engineering
                    </option>
                    <option value="Biology/Biotechnology">
                      Biology/Biotechnology
                    </option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Dentistry">Dentistry</option>
                    <option value="Human Anatomy">Human Anatomy</option>
                    <option value="Human Nutrition & Dietetics">
                      Human Nutrition & Dietetics
                    </option>
                    <option value="Industrial Chemistry">
                      Industrial Chemistry
                    </option>
                    <option value="Industrial Mathematics & Statistics">
                      Industrial Mathematics & Statistics
                    </option>
                    <option value="Industrial Physics">
                      Industrial Physics
                    </option>
                    <option value="Medical Laboratory Science">
                      Medical Laboratory Science
                    </option>
                    <option value="Medicine & Surgery">
                      Medicine & Surgery
                    </option>
                    <option value="Microbiology & Parasitology">
                      Microbiology & Parasitology
                    </option>
                    <option value="Nursing Science">Nursing Science</option>
                    <option value="Optometry">Optometry</option>
                    <option value="Pharmaceutical Science">
                      Pharmaceutical Science
                    </option>
                    <option value="Physiotherapy">Physiotherapy</option>
                    <option value="Public Health">Public Health</option>
                    <option value="Radiography & Radiation Science">
                      Radiography & Radiation Science
                    </option>
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Position"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    margin="normal"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  disabled={loading}
                  sx={{ borderRadius: 2 }}
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </Button>

                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleLogout}
                  sx={{ borderRadius: 2 }}
                >
                  Logout
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
