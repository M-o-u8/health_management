import React, { useState } from 'react';
import { useLocation, Link as RouterLink } from 'react-router-dom';
import { styled, useTheme } from '@mui/material/styles';
import {
  Drawer,
  List,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Typography,
  Box,
  Avatar,
  Tooltip,
  alpha,
  Assessment as AssessmentIcon,
  HelpOutline as QuestionMarkCircleIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  Person as UserIcon,
  LocalPharmacy as PillIcon,
  BarChart as ChartBarIcon,
  Settings as CogIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  MedicalServices as MedicalServicesIcon,
  LocalHospital as LocalHospitalIcon,
  Receipt as ReceiptIcon,
  CalendarMonth as CalendarIcon,
} from '@mui/icons-material';

const drawerWidth = 260;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const StyledDrawer = styled(Drawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  })
);

const Sidebar = ({ drawerWidth, mobileOpen, handleDrawerToggle, isMobile }) => {
  const theme = useTheme();
  const location = useLocation();
  const [openSubMenu, setOpenSubMenu] = useState({});

  const menuItems = [
    { 
      text: 'Dashboard', 
      icon: <DashboardIcon />, 
      path: '/',
      exact: true
    },
    { 
      text: 'Patients', 
      icon: <PeopleIcon />, 
      path: '/patients',
      subItems: [
        { text: 'All Patients', path: '/patients' },
        { text: 'Add New', path: '/patients/new' },
      ]
    },
    { 
      text: 'Appointments', 
      icon: <CalendarIcon />, 
      path: '/appointments'
    },
    { 
      text: 'Doctors', 
      icon: <MedicalServicesIcon />, 
      path: '/doctors'
    },
    { 
      text: 'Pharmacy', 
      icon: <LocalPharmacyIcon />, 
      path: '/pharmacy'
    },
    { 
      text: 'Billing', 
      icon: <ReceiptIcon />, 
      path: '/billing'
    },
    { 
      text: 'Reports', 
      icon: <AssessmentIcon />, 
      path: '/reports'
    },
    { 
      text: 'Settings', 
      icon: <SettingsIcon />, 
      path: '/settings'
    },
  ];

  const handleClick = (text) => {
    setOpenSubMenu(prev => ({
      ...prev,
      [text]: !prev[text]
    }));
  };

  const isActive = (path, exact = false) => {
    return exact 
      ? location.pathname === path
      : location.pathname.startsWith(path);
  };

  const drawerContent = (
    <>
      <DrawerHeader>
        <Box 
          component={RouterLink} 
          to="/"
          sx={{
            display: 'flex',
            alignItems: 'center',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <LocalHospitalIcon color="primary" sx={{ fontSize: 32, mr: 1 }} />
          <Typography 
            variant="h6" 
            noWrap 
            component="div"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #1976d2 30%, #21CBF3 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            HealthSphere
          </Typography>
        </Box>
        <IconButton onClick={handleDrawerToggle}>
          {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </DrawerHeader>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <ListItem 
              disablePadding 
              sx={{ 
                display: 'block',
                backgroundColor: isActive(item.path, item.exact) ? 
                  alpha(theme.palette.primary.main, 0.08) : 'transparent',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              <ListItemButton
                component={RouterLink}
                to={item.path}
                onClick={() => item.subItems && handleClick(item.text)}
                sx={{
                  minHeight: 48,
                  justifyContent: 'initial',
                  px: 2.5,
                  '&.Mui-selected': {
                    backgroundColor: 'transparent',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: 3,
                    justifyContent: 'center',
                    color: isActive(item.path, item.exact) ? 
                      theme.palette.primary.main : 'inherit',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    fontWeight: isActive(item.path, item.exact) ? 600 : 400,
                    color: isActive(item.path, item.exact) ? 
                      theme.palette.primary.main : 'inherit',
                  }}
                />
                {item.subItems && (
                  openSubMenu[item.text] ? <ExpandLessIcon /> : <ExpandMoreIcon />
                )}
              </ListItemButton>
              
              {item.subItems && (
                <Collapse in={openSubMenu[item.text]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.subItems.map((subItem) => (
                      <ListItemButton
                        key={subItem.text}
                        component={RouterLink}
                        to={subItem.path}
                        sx={{
                          pl: 9,
                          py: 1,
                          '&.Mui-selected': {
                            backgroundColor: 'transparent',
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.05),
                            },
                          },
                        }}
                      >
                        <ListItemText 
                          primary={subItem.text}
                          primaryTypographyProps={{
                            variant: 'body2',
                            color: isActive(subItem.path, true) ? 
                              theme.palette.primary.main : 'inherit',
                            fontWeight: isActive(subItem.path, true) ? 600 : 400,
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              )}
            </ListItem>
          </React.Fragment>
        ))}
      </List>
      
      <Box sx={{ mt: 'auto', p: 2, borderTop: '1px solid rgba(0, 0, 0, 0.12)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar 
            src="/static/images/avatar/1.jpg"
            sx={{ width: 40, height: 40, mr: 1.5 }}
          >
            AU
          </Avatar>
          <Box>
            <Typography variant="subtitle2" noWrap>
              Admin User
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              Administrator
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );

  return (
    <Box
      component="nav"
      sx={{ 
        width: { md: drawerWidth }, 
        flexShrink: { md: 0 },
      }}
      aria-label="mailbox folders"
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
          },
        }}
      >
        {drawerContent}
      </Drawer>
      
      {/* Desktop drawer */}
      <StyledDrawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box',
            width: drawerWidth,
          },
        }}
        open={!isMobile}
      >
        {drawerContent}
      </StyledDrawer>
    </Box>
  );
};

export default Sidebar;
