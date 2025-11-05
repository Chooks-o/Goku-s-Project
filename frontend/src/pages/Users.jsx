import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Menu,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  TableChart as CsvIcon,
  ArrowDropDown as ArrowDropDownIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';
import { userService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  exportUsersToCSV,
  downloadUserImportTemplate,
} from '../utils/csvExport';
import ProfilePicture from '../components/ProfilePicture';

const Users = () => {
  const theme = useTheme();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [exportAnchorEl, setExportAnchorEl] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    name: '',
    email: '',
    password: '',
    role: 'staff',
    department: '',
    position: '',
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersData = await userService.getAll();
      setUsers(usersData);
    } catch (err) {
      setError('Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        employee_id: user.employee_id,
        name: user.name,
        email: user.email,
        password: '',
        role: user.role,
        department: user.department || '',
        position: user.position || '',
      });
    } else {
      setEditingUser(null);
      setFormData({
        employee_id: '',
        name: '',
        email: '',
        password: '',
        role: 'staff',
        department: '',
        position: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingUser(null);
    setFormData({
      employee_id: '',
      name: '',
      email: '',
      password: '',
      role: 'staff',
      department: '',
      position: '',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        // Update user
        await userService.update(editingUser.id, formData);
        setSuccess('User updated successfully');
      } else {
        // Create new user
        await userService.create(formData);
        setSuccess('User created successfully');
      }
      handleCloseDialog();
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.delete(userId);
        setSuccess('User deleted successfully');
        fetchUsers();
      } catch (err) {
        setError('Failed to delete user');
      }
    }
  };

  // CSV Export Functions
  const handleExportCSV = async () => {
    try {
      setExportLoading(true);
      exportUsersToCSV(users);
      setSuccess('Users exported to CSV successfully!');
    } catch (err) {
      setError('Failed to export users to CSV');
      console.error('CSV export error:', err);
    } finally {
      setExportLoading(false);
      setExportAnchorEl(null);
    }
  };

  const handleDownloadTemplate = () => {
    try {
      downloadUserImportTemplate();
      setSuccess('Import template downloaded successfully!');
    } catch (err) {
      setError('Failed to download template');
      console.error('Template download error:', err);
    } finally {
      setExportAnchorEl(null);
    }
  };

  // Export Menu Handlers
  const handleExportClick = (event) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'lecturer':
        return 'warning';
      case 'staff':
        return 'success';
      default:
        return 'default';
    }
  };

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
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
        User Management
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

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Total Users
                  </Typography>
                  <Typography variant="h4" component="div">
                    {users.length}
                  </Typography>
                </Box>
                <PersonIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Administrators
                  </Typography>
                  <Typography variant="h4" component="div" color="error.main">
                    {users.filter((u) => u.role === 'admin').length}
                  </Typography>
                </Box>
                <PersonIcon color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Lecturers
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main">
                    {users.filter((u) => u.role === 'lecturer').length}
                  </Typography>
                </Box>
                <PersonIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Staff
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {users.filter((u) => u.role === 'staff').length}
                  </Typography>
                </Box>
                <PersonIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Users Table */}
      <Paper
        sx={{
          p: 3,
          borderRadius: 3,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            All Users ({users.length})
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Export Dropdown Button */}
            <Button
              variant="outlined"
              startIcon={
                exportLoading ? <CircularProgress size={20} /> : <CsvIcon />
              }
              endIcon={<ArrowDropDownIcon />}
              onClick={handleExportClick}
              disabled={exportLoading || users.length === 0}
              sx={{ borderRadius: 2 }}
            >
              Export
            </Button>
            <Menu
              anchorEl={exportAnchorEl}
              open={Boolean(exportAnchorEl)}
              onClose={handleExportClose}
              PaperProps={{
                sx: {
                  mt: 1,
                  borderRadius: 2,
                  minWidth: 200,
                  boxShadow: theme.shadows[8],
                },
              }}
            >
              <MenuItem onClick={handleExportCSV} disabled={exportLoading}>
                <CsvIcon sx={{ mr: 1 }} />
                Export Users as CSV
              </MenuItem>
              <MenuItem onClick={handleDownloadTemplate}>
                <UploadIcon sx={{ mr: 1 }} />
                Download Import Template
              </MenuItem>
            </Menu>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              sx={{ borderRadius: 2 }}
            >
              Add New User
            </Button>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Employee</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Position</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user.id}
                  sx={{
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <ProfilePicture
                        userId={user.id}
                        userName={user.name}
                        size="small"
                        editable={false}
                      />
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {user.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          ID: {user.employee_id}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{user.email}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={
                        user.role?.charAt(0).toUpperCase() +
                          user.role?.slice(1) || 'Not set'
                      }
                      color={getRoleColor(user.role)}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.department || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.position || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton
                        color="primary"
                        onClick={() => handleOpenDialog(user)}
                        disabled={user.id === currentUser.id}
                        size="small"
                        sx={{
                          '&:hover': {
                            backgroundColor: theme.palette.primary.main + '20',
                          },
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(user.id)}
                        disabled={user.id === currentUser.id}
                        size="small"
                        sx={{
                          '&:hover': {
                            backgroundColor: theme.palette.error.main + '20',
                          },
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {users.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No users found
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Add your first user to get started with user management.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Add/Edit User Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          {editingUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Employee ID"
                  name="employee_id"
                  value={formData.employee_id}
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
                  label="Role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  select
                  required
                  margin="normal"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                >
                  <MenuItem value="admin">Administrator</MenuItem>
                  <MenuItem value="lecturer">Lecturer</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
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
              <Grid item xs={12}>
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
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={
                    editingUser
                      ? 'New Password (leave blank to keep current)'
                      : 'Password'
                  }
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!editingUser}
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
                  select
                  margin="normal"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                >
                  <MenuItem value="">Select Department</MenuItem>
                  <MenuItem value="Bio-Medical Engineering">
                    Bio-Medical Engineering
                  </MenuItem>
                  <MenuItem value="Biology/Biotechnology">
                    Biology/Biotechnology
                  </MenuItem>
                  <MenuItem value="Computer Science">Computer Science</MenuItem>
                  <MenuItem value="Dentistry">Dentistry</MenuItem>
                  <MenuItem value="Human Anatomy">Human Anatomy</MenuItem>
                  <MenuItem value="Human Nutrition & Dietetics">
                    Human Nutrition & Dietetics
                  </MenuItem>
                  <MenuItem value="Industrial Chemistry">
                    Industrial Chemistry
                  </MenuItem>
                  <MenuItem value="Industrial Mathematics & Statistics">
                    Industrial Mathematics & Statistics
                  </MenuItem>
                  <MenuItem value="Industrial Physics">
                    Industrial Physics
                  </MenuItem>
                  <MenuItem value="Medical Laboratory Science">
                    Medical Laboratory Science
                  </MenuItem>
                  <MenuItem value="Medicine & Surgery">
                    Medicine & Surgery
                  </MenuItem>
                  <MenuItem value="Microbiology & Parasitology">
                    Microbiology & Parasitology
                  </MenuItem>
                  <MenuItem value="Nursing Science">Nursing Science</MenuItem>
                  <MenuItem value="Optometry">Optometry</MenuItem>
                  <MenuItem value="Pharmaceutical Science">
                    Pharmaceutical Science
                  </MenuItem>
                  <MenuItem value="Physiotherapy">Physiotherapy</MenuItem>
                  <MenuItem value="Public Health">Public Health</MenuItem>
                  <MenuItem value="Radiography & Radiation Science">
                    Radiography & Radiation Science
                  </MenuItem>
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
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={handleCloseDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2 }}>
              {editingUser ? 'Update User' : 'Create User'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Box>
  );
};

export default Users;
