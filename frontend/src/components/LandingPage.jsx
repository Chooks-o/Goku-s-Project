import React from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  alpha,
} from '@mui/material';
import {
  AccessTime as TimeIcon,
  Security as SecurityIcon,
  BarChart as ChartIcon,
  Groups as GroupsIcon,
  Notifications as BellIcon,
  Login as LoginIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const features = [
    {
      icon: <TimeIcon sx={{ fontSize: 40 }} />,
      title: 'Easy Attendance Tracking',
      description:
        'Staff can clock in and out easily using verified locations and secure authentication.',
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 40 }} />,
      title: 'Designed for Schools & Universities',
      description:
        'Built to handle large faculties, departments, and multiple campuses seamlessly.',
    },
    {
      icon: <ChartIcon sx={{ fontSize: 40 }} />,
      title: 'Powerful Analytics',
      description:
        'Generate instant attendance summaries, performance stats, and exportable reports.',
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 40 }} />,
      title: 'Data Security',
      description:
        'Encrypted data storage and role-based access to keep all staff information safe.',
    },
    {
      icon: <BellIcon sx={{ fontSize: 40 }} />,
      title: 'Instant Notifications',
      description:
        'Get automatic alerts for lateness, absenteeism, or schedule changes in real time.',
    },
  ];

  const handleLogin = () => navigate('/login');

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* NAVIGATION BAR */}
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: '#002147', // deep university blue
          boxShadow: 'none',
          py: 1,
        }}
      >
        <Toolbar>
          <Typography
            variant="h5"
            sx={{
              flexGrow: 1,
              fontWeight: 'bold',
              letterSpacing: 1,
              color: 'white',
            }}
          >
            Attendantly
          </Typography>
          <Button
            variant="contained"
            onClick={handleLogin}
            startIcon={<LoginIcon />}
            sx={{
              backgroundColor: '#FFD700',
              color: '#002147',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#FFC107',
              },
            }}
          >
            Staff Login
          </Button>
        </Toolbar>
      </AppBar>

      {/* HERO SECTION */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #002147 0%, #0A2E63 100%)',
          color: 'white',
          py: isMobile ? 10 : 16,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant={isMobile ? 'h3' : 'h2'}
                sx={{ fontWeight: 'bold', mb: 3, lineHeight: 1.2 }}
              >
                Smarter Attendance
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    color: '#FFD700',
                  }}
                >
                  for Educational Institutions
                </Box>
              </Typography>
              <Typography
                variant="h6"
                sx={{ mb: 4, opacity: 0.9, maxWidth: 550 }}
              >
                Attendantly helps schools and universities simplify attendance
                management, automate staff tracking, and gain insights with
                accuracy and speed.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleLogin}
                  startIcon={<LoginIcon />}
                  sx={{
                    backgroundColor: '#FFD700',
                    color: '#002147',
                    fontWeight: 'bold',
                    px: 4,
                    '&:hover': {
                      backgroundColor: '#FFC107',
                    },
                  }}
                >
                  Get Started
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    borderColor: '#FFD700',
                    color: '#FFD700',
                    px: 4,
                    '&:hover': {
                      backgroundColor: alpha('#FFD700', 0.1),
                      borderColor: '#FFD700',
                    },
                  }}
                >
                  Learn More
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} sx={{ textAlign: 'center' }}>
              <Box
                component="img"
                src="https://cdn-icons-png.flaticon.com/512/10090/10090277.png"
                alt="Attendance Illustration"
                sx={{
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: 3,
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* FEATURES SECTION */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography
          variant="h3"
          textAlign="center"
          sx={{ fontWeight: 'bold', mb: 2 }}
        >
          Key Features
        </Typography>
        <Typography
          variant="h6"
          color="textSecondary"
          textAlign="center"
          sx={{ mb: 8, maxWidth: 600, mx: 'auto' }}
        >
          Everything your institution needs to manage attendance effectively
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                elevation={3}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  transition: '0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                  },
                }}
              >
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <Box
                    sx={{
                      color: theme.palette.primary.main,
                      mb: 2,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA SECTION */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #FFD700 0%, #FFC107 100%)',
          py: 10,
          color: '#002147',
        }}
      >
        <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
            Ready to modernize your school’s attendance?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4 }}>
            Start managing attendance digitally and make every record count.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={handleLogin}
            sx={{
              backgroundColor: '#002147',
              color: 'white',
              fontWeight: 'bold',
              px: 5,
              py: 1.5,
              '&:hover': {
                backgroundColor: '#0A2E63',
              },
            }}
          >
            Get Started Now
          </Button>
        </Container>
      </Box>

      {/* FOOTER */}
      <Box sx={{ backgroundColor: '#002147', color: 'white', py: 6 }}>
        <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 'bold' }}>
            Attendantly
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            © {new Date().getFullYear()} Attendantly. Designed for schools and
            universities to simplify attendance.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
