/** @format */

import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Grid,
  Divider,
  CircularProgress,
  Card,
  CardContent,
  Stack,
  Chip
} from "@mui/material";
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Public as PublicIcon,
  LocationCity as CityIcon,
  Badge as BadgeIcon,
  AssignmentInd as CategoryIcon,
  Cake as CakeIcon,
  Wc as GenderIcon,
  Fingerprint as IdIcon
} from "@mui/icons-material";
import axios from "axios";

const AdminProfile = () => {
  // حالة تخزين بيانات الـ Admin القادمة من الـ API
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token"); 
  const API_URL = "http://umrahbooking.runasp.net/api/Dashboard/DashboardProfile/GetProfile";

  // جلب بيانات الملف الشخصي عند تحميل الصفحة
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAdminData(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || "فشل في تحميل بيانات المسؤول");
        setLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    } else {
      
      setLoading(false);
    }
  }, [token]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={50} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4, maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
        <Typography color="error" variant="h6">{error}</Typography>
      </Box>
    );
  }

  // دالة مساعدة لعرض النصوص بشكل منسق في حال كانت فارغة أو Null
  const renderValue = (value) => value ? value : "غير محدد";

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, margin: "0 auto" }}>
      
      {/* 1. الهيدر العصري (Cover & Avatar Layout) */}
      <Paper 
        elevation={0} 
        sx={{ 
          position: 'relative', 
          height: 160, 
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
          borderRadius: '20px',
          mb: 10,
          boxShadow: '0 10px 30px rgba(30, 60, 114, 0.15)'
        }}
      >
        <Box 
          sx={{ 
            position: 'absolute', 
            bottom: -60, 
            right: { xs: '50%', md: 50 }, 
            transform: { xs: 'translateX(50%)', md: 'none' },
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            gap: 3,
            textAlign: { xs: 'center', md: 'right' }
          }}
        >
          <Avatar
            sx={{ 
              width: 130, 
              height: 130, 
              bgcolor: "primary.main", 
              fontSize: "3.5rem", 
              border: "6px solid white",
              boxShadow: "0px 10px 25px rgba(0,0,0,0.15)",
              fontWeight: 'bold'
            }}
          >
            {adminData?.firstName?.charAt(0).toUpperCase()}
          </Avatar>
          
          <Box sx={{ mb: { xs: 2, md: 0 }, mt: { xs: 0, md: 6 } }}>
            <Typography variant="h4" sx={{ fontWeight: "800", color: { xs: 'text.primary', md: 'white' }, textShadow: { md: '0 2px 4px rgba(0,0,0,0.2)' } }}>
              {`${adminData?.firstName || ''} ${adminData?.lastName || ''}`}
            </Typography>
            <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', md: 'flex-start' }} sx={{ mt: 0.5 }}>
              <Chip 
                label="مسؤول النظام" 
                size="small" 
                sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 'bold' }} 
              />
              <Chip 
                label={adminData?.userCategory || "Admin @ Platform"} 
                size="small" 
                variant="outlined"
                sx={{ color: { xs: 'text.secondary', md: 'white' }, borderColor: { xs: 'divider', md: 'rgba(255,255,255,0.5)' } }} 
              />
            </Stack>
          </Box>
        </Box>
      </Paper>

      {/* 2. شبكة عرض البيانات (Data Display Grid) */}
      <Grid container spacing={4}>
        
        {/* الكرت الأول: المعلومات الشخصية الأساسية */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 4, height: '100%', transition: '0.3s', '&:hover': { boxShadow: 6 } }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon /> البيانات الشخصية الأساسية
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">الاسم الأول</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.firstName)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">الاسم الأخير</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.lastName)}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <PhoneIcon fontSize="inherit" /> رقم الهاتف
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5, direction: 'ltr', textAlign: 'right' }}>
                    {renderValue(adminData?.phone)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <GenderIcon fontSize="inherit" /> الجنس
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.gender)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CakeIcon fontSize="inherit" /> تاريخ الميلاد
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.dateOfBirth)}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* الكرت الثاني: التوثيق والموقع الجغرافي */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ borderRadius: 4, height: '100%', transition: '0.3s', '&:hover': { boxShadow: 6 } }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                <PublicIcon /> بيانات التوثيق والإقامة
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <BadgeIcon fontSize="inherit" /> رقم جواز السفر
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.passportNumber)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">تاريخ انتهاء الجواز</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.passportExpiryDate)}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">الجنسية الأصيلة</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                    {adminData?.nationality ? <Chip label={adminData.nationality} color="secondary" size="small" variant="outlined" /> : "غير محدد"}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <PublicIcon fontSize="inherit" /> الدولة
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.countryName)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CityIcon fontSize="inherit" /> المدينة
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{renderValue(adminData?.cityName)}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        

      </Grid>
    </Box>
  );
};

export default AdminProfile;