/** @format */

import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Grid,
  TextField,
  Button,
  Divider,
  Alert,
  IconButton,
} from "@mui/material";
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  PhotoCamera,
  Save as SaveIcon,
} from "@mui/icons-material";
import { InputAdornment } from "@mui/material";
import { 
  Visibility, 
  VisibilityOff, 
 
 

} from "@mui/icons-material";
const AdminProfile = () => {
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleUpdate = (e) => {
    e.preventDefault();
    // هنا يتم استدعاء API التحديث لاحقاً
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1000, margin: "0 auto" }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", mb: 4 }}>
        الملف الشخصي للمسؤول
      </Typography>

      <Grid container spacing={4}>
        {/* بطاقة المعلومات الشخصية */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, textAlign: "center", borderRadius: 3 }}>
            <Box sx={{ position: "relative", display: "inline-block" }}>
              <Avatar
                sx={{ width: 120, height: 120, bgcolor: "primary.main", fontSize: "3rem", mx: "auto", mb: 2 }}
              >
                م
              </Avatar>
              <IconButton
                color="primary"
                aria-label="upload picture"
                component="label"
                sx={{ position: "absolute", bottom: 15, right: 0, bgcolor: "white", "&:hover": { bgcolor: "#f5f5f5" } }}
              >
                <input hidden accept="image/*" type="file" />
                <PhotoCamera fontSize="small" />
              </IconButton>
            </Box>
            <Typography variant="h6">مسؤول النظام</Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Admin @ Nusok Platform
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="subtitle2" color="primary">الصلاحيات:</Typography>
              <Typography variant="body2">• إدارة المستخدمين</Typography>
              <Typography variant="body2">• إدارة الحجوزات والفنادق</Typography>
            </Box>
          </Paper>
        </Grid>

        {/* نموذج تعديل البيانات */}
        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                تم تحديث بيانات الملف الشخصي بنجاح!
              </Alert>
            )}
            
            <Typography variant="h6" sx={{ mb: 3, display: "flex", alignItems: "center", gap: 1 }}>
              <PersonIcon color="primary" /> تعديل البيانات الأساسية
            </Typography>

            <form onSubmit={handleUpdate}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="الاسم الكامل" defaultValue="مسؤول النظام" variant="outlined" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="البريد الإلكتروني"
                    defaultValue="admin@nusok.com"
                    InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1, color: "gray" }} /> }}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }}>تغيير كلمة المرور</Divider>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
        fullWidth
        label="كلمة المرور الجديدة"
        // 2. تغيير النوع بناءً على الحالة
        type={showPassword ? "text" : "password"} 
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockIcon sx={{ color: "text.secondary" }} />
            </InputAdornment>
          ),
          // 3. إضافة أيقونة العين في نهاية الحقل
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleClickShowPassword}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="تأكيد كلمة المرور" type="password" />
                </Grid>

                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<SaveIcon />}
                    type="submit"
                    sx={{ borderRadius: 2, px: 4 }}
                  >
                    حفظ التغييرات
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminProfile;