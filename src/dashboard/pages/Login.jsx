/** @format */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik"; 
import * as Yup from "yup";
import axios from "axios"; 
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { Visibility, VisibilityOff, Login as LoginIcon } from "@mui/icons-material";
import Swal from "sweetalert2";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("عنوان بريد إلكتروني غير صالح")
    .required("البريد الإلكتروني مطلوب"),
  password: Yup.string()
    .min(6, "كلمة المرور يجب أن تكون ٦ أحرف على الأقل")
    .required("كلمة المرور مطلوبة"),
});

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

 
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: LoginSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setError("");
      try {
        const API_URL = "http://umrahbooking.runasp.net/api/Auth/login";
        const response = await axios.post(
          API_URL,
          {
            email: values.email,
            password: values.password,
          },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

        if (response.data && response.data.token) {
          localStorage.setItem("id",response.data.id);
          localStorage.setItem("token", response.data.token);
          Swal.fire("تم تسجيل الدخول اهلا بك ");
          navigate("/dashboard", { replace: true });
        } else {
          setError("فشل تسجيل الدخول: لم يتم استلام رمز التحقق");
        }
      } catch (err) {
        if (err.response) {
          setError(err.response.data.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة");
        } else if (err.request) {
          setError("لا يمكن الوصول للسيرفر، تأكد من اتصال الإنترنت");
        } else {
          setError("حدث خطأ غير متوقع، حاول مرة أخرى");
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 4,
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        <CardContent sx={{ padding: 4 }}>
          {/* Header */}
          <Box sx={{ textAlign: "center", marginBottom: 3 }}>
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: 3,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                boxShadow: "0 8px 20px rgba(102, 126, 234, 0.4)",
              }}
            >
              <LoginIcon sx={{ fontSize: 36, color: "white" }} />
            </Box>
            <Typography variant="h4" fontWeight={700}>
              تسجيل دخول المسؤول
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              سجل الدخول للوصول إلى لوحة التحكم
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ marginBottom: 2 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={formik.handleSubmit}>
            {/* Email Field */}
            <TextField
              fullWidth
              id="email"
              name="email"
              label="البريد الإلكتروني"
              type="email"
              placeholder="admin@umrah.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              sx={{ marginBottom: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </InputAdornment>
                ),
              }}
            />

            {/* Password Field */}
            <TextField
              fullWidth
              id="password"
              name="password"
              label="كلمة المرور"
              type={showPassword ? "text" : "password"}
              placeholder="أدخل كلمة المرور"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              sx={{ marginBottom: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Submit Button */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={formik.isSubmitting}
              sx={{
                padding: "14px",
                fontSize: "1rem",
                fontWeight: 700,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                boxShadow: "0 8px 20px rgba(102, 126, 234, 0.4)",
                "&:hover": {
                  boxShadow: "0 12px 28px rgba(102, 126, 234, 0.5)",
                  transform: "translateY(-2px)",
                },
                "&:disabled": {
                  opacity: 0.7,
                  transform: "none",
                },
              }}
            >
              {formik.isSubmitting ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "تسجيل الدخول"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;