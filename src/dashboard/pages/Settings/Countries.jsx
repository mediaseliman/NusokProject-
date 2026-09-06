import { useState, useEffect } from "react";
import axios from "axios";
import {
  Box, Typography, Card, CardContent, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, CircularProgress,
  IconButton, Tooltip, Chip, Dialog, DialogTitle, DialogContent,
  TextField, DialogActions, Button
} from "@mui/material";
import {
  Public as CountryIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from "@mui/icons-material";
import AddCountry from "./AddCountry";
import Swal from "sweetalert2";

// استيراد Formik و Yup
import { useFormik } from "formik";
import * as Yup from "yup";

const Countries = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openEdit, setOpenEdit] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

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
      id: "",
      name: "",
      code: ""
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      handleUpdate(values);
    },
  });

  const fetchCountries = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://umrahbooking.runasp.net/api/Dashboard/DashbordCountries/GetCountries",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCountries(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("خطأ في جلب الدول:", error);
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const handleOpenEdit = (country) => {
    formik.setValues({
      id: country.id,
      name: country.name,
      code: country.code
    });
    setOpenEdit(true);
  };

  const handleUpdate = async (values) => {
    try {
      setEditLoading(true);
      const token = localStorage.getItem("token");
      const updateData = {
        countryId: values.id,
        name: values.name,
        code: values.code
      };

      await axios.put(
        `http://umrahbooking.runasp.net/api/Dashboard/DashbordCountries/UpdateCounty/${values.id}`,
        updateData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOpenEdit(false);
      fetchCountries();

      setTimeout(() => {
        Swal.fire({
          icon: "success",
          title: "تم التحديث",
          text: "تم تعديل بيانات الدولة بنجاح",
          timer: 1500,
          showConfirmButton: false
        });
      }, 150);
    } catch (error) {
      setOpenEdit(false);

      const status = error.response?.status;
      const resData = error.response?.data;
      const serverMessage = resData?.title || resData?.message || "فشل في تحديث البيانات";

      setTimeout(() => {
        if (status === 409) {
          Swal.fire({
            icon: "error",
            title: "تنبيه تكرار البيانات",
            text: serverMessage,
            confirmButtonText: "حسناً"
          });
        } else {
          Swal.fire("خطأ", serverMessage, "error");
        }
      }, 150);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن تتمكن من التراجع عن هذا الإجراء!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذفها!",
      cancelButtonText: "إلغاء",
      reverseButtons: true
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(`http://umrahbooking.runasp.net/api/Dashboard/DashbordCountries/DeleteCounty/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          Swal.fire({
            title: "تم الحذف!",
            text: "تم حذف الدولة بنجاح.",
            icon: "success",
            timer: 2000,
            showConfirmButton: false
          });
          fetchCountries();
        } catch (error) {
          const resData = error.response?.data;
          const serverMessage = resData?.title || resData?.message || "لا يمكن حذف الدولة لأنها تحتوي على مدن مرتبطة بها. قم بحذف المدن أولاً.";
          
          Swal.fire({
            title: "فشل الحذف!",
            text: serverMessage,
            icon: "error"
          });
        }
      }
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* الرأس */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CountryIcon color="primary" sx={{ fontSize: 35 }} />
          <Box>
            <Typography variant="h4" fontWeight="bold">إدارة الدول</Typography>
            <Typography variant="body2" color="textSecondary">تحكم في قائمة الدول والمدن التابعة لها</Typography>
          </Box>
        </Box>
        <AddCountry onCountryAdded={fetchCountries} />
      </Box>

      {/* الجدول */}
      <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box display="flex" justifyContent="center" p={10}><CircularProgress /></Box>
          ) : (
            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
              <Table>
                <TableHead sx={{ backgroundColor: "#fbfbfb" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>اسم الدولة</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>الكود التابع</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>عدد المدن</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {countries.map((country, index) => (
                    <TableRow key={country.id} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{country.name}</TableCell>
                      <TableCell>
                        <Chip label={country.code} size="small" variant="outlined" color="primary" />
                      </TableCell>
                      <TableCell>{country.cities?.length || 0} مدن</TableCell>
                      <TableCell align="center">
                        <Tooltip title="تعديل">
                          <IconButton color="info" size="small" onClick={() => handleOpenEdit(country)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <IconButton color="error" size="small" onClick={() => handleDelete(country.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* --- نافذة التعديل (Edit Dialog) باستخدام Formik --- */}
      <Dialog 
        open={openEdit} 
        onClose={() => setOpenEdit(false)} 
        fullWidth 
        maxWidth="xs"
        disableEnforceFocus 
        disableRestoreFocus
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>تعديل بيانات الدولة</DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent dividers>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="اسم الدولة"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
              <TextField
                fullWidth
                id="code"
                name="code"
                label="كود الدولة"
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={formik.touched.code && formik.errors.code}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenEdit(false)} color="inherit">إلغاء</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={editLoading}
            >
              {editLoading ? <CircularProgress size={24} /> : "حفظ التعديلات"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Countries;