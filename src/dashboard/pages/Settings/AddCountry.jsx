import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Button,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Box,
  Alert
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";

// استيراد Formik و Yup
import { useFormik } from "formik";
import * as Yup from "yup";

const AddCountry = ({ onCountryAdded }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);

  // --- إعداد Yup للتحقق من المدخلات ---
  const validationSchema = Yup.object({
    name: Yup.string()
      .matches(/^[\u0600-\u06FF\s]+$/, "يجب إدخال اسم الدولة باللغة العربية فقط")
      .required("اسم الدولة مطلوب"),
    code: Yup.string()
      .matches(/^[a-zA-Z\s]+$/, "يجب إدخال الكود باللغة الإنجليزية فقط")
      .max(3, "الكود لا يجب أن يتجاوز 3 أحرف")
      .required("كود الدولة مطلوب"),
  });

  // --- إعداد Formik ---
  const formik = useFormik({
    initialValues: {
      name: "",
      code: ""
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      await handleSave(values);
    },
  });

  const handleOpen = () => {
    setOpen(true);
    setError(null);
    formik.resetForm();
  };

  const handleClose = () => {
    setOpen(false);
    formik.resetForm();
  };

  const handleSave = async (values) => {
    // تنبيه التحميل
    Swal.fire({
      title: 'جاري الحفظ',
      html: 'يتم الآن تسجيل البيانات في النظام...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      setError(null);
      const token = localStorage.getItem("token");
      await axios.post(
        "http://umrahbooking.runasp.net/api/Dashboard/DashbordCountries/CreateCounty",
        values,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // تنبيه النجاح
      Swal.fire({
        icon: 'success',
        title: 'تمت الإضافة بنجاح',
        text: `تم تسجيل ${values.name} في قائمة الدول.`,
        confirmButtonColor: '#2e7d32',
        confirmButtonText: 'حسناً',
        timer: 2500,
      });

      handleClose();
      if (onCountryAdded) onCountryAdded();
      
    } catch (err) {
      // إغلاق نافذة الإضافة مباشرة لفتح تنبيه SweetAlert بوضوح
      handleClose();

      const status = err.response?.status;
      const resData = err.response?.data;

      // استخراج رسالة الخطأ من السيرفر
      let errorMessage = "حدث خطأ أثناء إضافة الدولة";

      if (typeof resData === "string") {
        errorMessage = resData;
      } else if (resData?.title) {
        // التقاط عنوان الخطأ مثل "البلد موجود بالفعل"
        errorMessage = resData.title;
      } else if (resData?.message) {
        errorMessage = resData.message;
      } else if (resData?.errors) {
        const serverErrors = resData.errors;
        errorMessage = serverErrors["Code.Length"]?.[0] || "تأكد من صحة البيانات المدخلة";
      }

      setError(errorMessage);

      // تأخير بسيط لضمان اختفاء الـ Dialog قبل إظهار SweetAlert2
      setTimeout(() => {
        if (status === 409) {
          Swal.fire({
            icon: 'error',
            title: 'تنبيه تكرار البيانات',
            text: errorMessage, // سيعرض: "البلد موجود بالفعل"
            confirmButtonColor: '#d32f2f',
            confirmButtonText: 'حسناً',
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'فشلت العملية',
            text: errorMessage,
            confirmButtonColor: '#d32f2f',
            confirmButtonText: 'إغلاق',
          });
        }
      }, 150);
    }
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Button
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        onClick={handleOpen}
        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
      >
        إضافة دولة جديدة
      </Button>

      <Dialog 
        open={open} 
        onClose={handleClose} 
        disableEnforceFocus 
        disableRestoreFocus
        fullWidth 
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold', bgcolor: '#f5f5f5' }}>
          إضافة دولة جديدة
        </DialogTitle>
        
        <form onSubmit={formik.handleSubmit}>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
              {error && <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>{error}</Alert>}

              <TextField
                fullWidth
                label="اسم الدولة (بالعربي)"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />

              <TextField
                fullWidth
                label="كود الدولة (English Code)"
                name="code"
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={(formik.touched.code && formik.errors.code) || "مثال: SA, EG, UAE"}
                inputProps={{ maxLength: 3, style: { textTransform: 'uppercase' } }}
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 3, justifyContent: 'space-between' }}>
            <Button 
              onClick={handleClose} 
              color="inherit" 
              variant="text"
              sx={{ fontWeight: 'bold' }}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="success"
              disabled={!formik.isValid || !formik.dirty}
              sx={{ px: 4, borderRadius: 2, fontWeight: 'bold' }}
            >
              حفظ البيانات
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default AddCountry;