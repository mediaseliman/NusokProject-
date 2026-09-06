/** @format */

import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import "./DashboardLayout.css";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  ShoppingCart as CartIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Hotel as HotelIcon,
  Mosque as UmrahIcon,
  DirectionsBus as BusIcon,
  Close as CloseIcon,
  AutoStories as GuideIcon,
  Public as CountryIcon,
  Reviews as ReviewsIcon,
} from "@mui/icons-material";
import SupportIcon from "@mui/icons-material/SupportAgent";

// استدعاء مكون الإشعارات المخصص
import NotificationBell from "../pages/NotificationBell";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => setDrawerOpen(!drawerOpen);
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem("adminUser");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
    handleMenuClose();
  };

  const menuItems = [
    { text: "لوحة التحكم", icon: <DashboardIcon />, path: "/dashboard" },
    { text: "الحجوزات", icon: <CartIcon />, path: "/dashboard/bookings" },
    { text: "المستخدمين", icon: <PeopleIcon />, path: "/dashboard/users" },
    { text: "الفنادق", icon: <HotelIcon />, path: "/dashboard/hotels" },
    { text: "الباقات", icon: <AssessmentIcon />, path: "/dashboard/packages" },
    { text: "الرحلات", icon: <UmrahIcon />, path: "/dashboard/trips" },
    { text: "خدمات النقل", icon: <BusIcon />, path: "/dashboard/transport-services" },
    { text: "الدليل الشرعي", icon: <GuideIcon />, path: "/dashboard/religious-guide" },
    { text: "الدول", icon: <CountryIcon />, path: "/dashboard/countries" },
    { text: "المدن", icon: <CountryIcon />, path: "/dashboard/cities" },
    { text: "المراجعات", icon: <ReviewsIcon />, path: "/dashboard/reviews" },
    { text: "مراقبة البنية التحتية والشبكة", icon: <SettingsIcon />, path: "/dashboard/network-monitor" },
    { text: "مساعد إدارة الأزمات الذكي", icon: <SettingsIcon />, path: "/dashboard/resolution" },
    { text: "الدعم", icon: <SupportIcon />, path: "/dashboard/support" }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 20 },
    show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const drawer = (
    <Box className='sidebar-container'>
      {/* Logo Section */}
      <Box className='sidebar-header'>
        <Box className='sidebar-logo-wrapper'>
          <Box className='sidebar-logo-icon'>🕋</Box>
          <Typography variant='h4' className='sidebar-logo-text'>
            صَفَا
          </Typography>
        </Box>
        <IconButton onClick={handleDrawerToggle} className='sidebar-close-btn'>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Navigation Menu */}
      <motion.div variants={containerVariants} initial="hidden" animate="show">
        <List className='sidebar-menu'>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <motion.div variants={itemVariants} key={item.text}>
                <ListItem disablePadding className='sidebar-list-item'>
                  <ListItemButton
                    onClick={() => {
                      navigate(item.path);
                      setDrawerOpen(false);
                    }}
                    className={`sidebar-menu-item ${isActive ? "active" : ""}`}
                  >
                    <ListItemIcon className='sidebar-icon'>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{ className: "sidebar-menu-text" }}
                    />
                    {isActive && (
                      <motion.div layoutId="activeIndicator" className="active-dot" />
                    )}
                  </ListItemButton>
                </ListItem>
              </motion.div>
            );
          })}
        </List>
      </motion.div>

      {/* Sidebar Footer */}
      <Box className='sidebar-footer'>
        <Typography variant='caption' className='sidebar-footer-version'>
          منصة نُسك الرقمية v2.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box className='dashboard-wrapper'>
      {/* AppBar */}
      <AppBar position='fixed' className='appbar'>
        <Toolbar className="appbar-toolbar">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Tooltip title='القائمة'>
              <IconButton edge='start' onClick={handleDrawerToggle} className='menu-toggle-btn'>
                <MenuIcon />
              </IconButton>
            </Tooltip>
            <Typography variant='h6' className='appbar-title'>
              لوحة التحكم الإدارية
            </Typography>
          </Box>

          {/* Action Area */}
          <Box className='appbar-actions' sx={{ display: "flex", alignItems: "center" }}>
            
            {/* إضافة مكون زر الإشعارات في مكان ممتاز في الهيدر */}
            <NotificationBell />

            <Divider orientation="vertical" variant="middle" flexItem sx={{ mx: 1.5, borderColor: '#e4e8ec' }} />

            {/* User Menu */}
            <Box className='appbar-user-menu'>
              <IconButton onClick={handleMenuOpen} className='user-avatar-btn'>
                <Avatar className='user-avatar'>م</Avatar>
                <Box className="user-hidden-info">
                  <Typography className="user-nav-name">مسؤول النظام</Typography>
                  <Typography className="user-nav-role">إدمن عام</Typography>
                </Box>
              </IconButton>
            </Box>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            className='user-menu'
            PaperProps={{ className: "user-menu-paper" }}
            transformOrigin={{ horizontal: "left", vertical: "top" }}
            anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
          >
            <Box className='user-menu-header'>
              <Typography variant='subtitle2' className='user-menu-name'>
                مسؤول النظام
              </Typography>
              <Typography variant='caption' className='user-menu-email'>
                admin@nusok.com
              </Typography>
            </Box>
            <Divider />
            <MenuItem
              onClick={() => {
                handleMenuClose();
                navigate("/dashboard/profile");
              }}
              className='user-menu-item'
            >
              <ListItemIcon><PeopleIcon fontSize='small' sx={{ color: '#0f172a' }} /></ListItemIcon>
              الملف الشخصي
            </MenuItem>
            <Divider sx={{ my: '0px !important' }} />
            <MenuItem onClick={handleLogout} className='user-menu-logout'>
              <ListItemIcon>
                <LogoutIcon fontSize='small' color='error' />
              </ListItemIcon>
              تسجيل خروج
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Drawer
        anchor="right"
        variant='temporary'
        open={drawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        className='sidebar-drawer'
        PaperProps={{ className: "sidebar-drawer-paper" }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box className='main-content'>
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;