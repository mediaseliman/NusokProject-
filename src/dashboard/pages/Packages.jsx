/** @format */

import { useState } from "react";
import "./Packages.css";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  OutlinedInput,
  Paper,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  PhotoCamera as PhotoCameraIcon,
  Image as ImageIcon,
} from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

const Packages = () => {
  const [packages, setPackages] = useState([
    {
      id: 1,
      name: "اقتصادية",
      duration: "3 أيام",
      price: 400,
      hotelName: "فندق المدينة",
      transportType: "land",
      extraServices: ["فطور"],
      imageUrl: "",
      description: "باقة أساسية للمسافرين بميزانية محدودة",
      status: "active",
    },
  ]);

  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const extraServicesOptions = ["فطور", "مرشد ديني"];

  const handleOpenDialog = (item = null) => {
    setEditingItem(item);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
  };

  const handleSave = (values, actions) => {
    if (editingItem) {
      setPackages(
        packages.map((p) => (p.id === editingItem.id ? { ...p, ...values } : p))
      );
    } else {
      setPackages([...packages, { ...values, id: Date.now() }]);
    }
    actions.setSubmitting(false);
    handleCloseDialog();
  };

  const handleDelete = (id) => {
    if (window.confirm("هل أنت متأكد من حذف هذه الباقة؟")) {
      setPackages(packages.filter((p) => p.id !== id));
    }
  };

  // دالة لتحويل ملف الصورة إلى Base64 لعرضه
  const handleImageChange = (event, setFieldValue) => {
    const file = event.currentTarget.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFieldValue("imageUrl", reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getStatusChip = (status) => {
    const config = {
      active: { color: "#a7f3d0", text: "#0a6b62", label: "نشط" },
      inactive: { color: "#e8ebf5", text: "#718096", label: "غير نشط" },
    };
    const c = config[status] || config.active;
    return <Chip label={c.label} size="small" sx={{ backgroundColor: c.color, color: c.text }} />;
  };

  const filteredPackages = packages.filter(
    (p) => p.name.includes(searchTerm) || p.hotelName.includes(searchTerm)
  );

  const validationSchema = Yup.object({
    name: Yup.string().required("مطلوب"),
    duration: Yup.string().required("مطلوب"),
    price: Yup.number().min(0).required("مطلوب"),
    hotelName: Yup.string().required("مطلوب"),
    transportType: Yup.string().required("مطلوب"),
    description: Yup.string().required("مطلوب"),
    status: Yup.string().required("مطلوب"),
  });

  const initialValues = editingItem || {
    name: "",
    duration: "",
    price: 0,
    hotelName: "",
    transportType: "land",
    extraServices: [],
    imageUrl: "",
    description: "",
    status: "active",
  };

  return (
    <Box className="packages-container" sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">إدارة الباقات</Typography>
          <Typography variant="body2" color="textSecondary">إدارة شاملة لجميع تفاصيل وعروض السفر</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          إضافة باقة جديدة
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TextField
            fullWidth
            placeholder="ابحث باسم الباقة أو الفندق..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} /> }}
            sx={{ mb: 3 }}
          />
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell>الصورة</TableCell>
                  <TableCell>اسم الباقة</TableCell>
                  <TableCell>الفندق</TableCell>
                  <TableCell>المدة</TableCell>
                  <TableCell>السعر</TableCell>
                  <TableCell>النقل</TableCell>
                  <TableCell>الخدمات</TableCell>
                  <TableCell>الوصف</TableCell>
                  <TableCell>الحالة</TableCell>
                  <TableCell>الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPackages.map((pkg) => (
                  <TableRow key={pkg.id} hover>
                    <TableCell>
                      {pkg.imageUrl ? (
                        <img src={pkg.imageUrl} alt={pkg.name} style={{ width: 50, height: 50, borderRadius: 4, objectFit: 'cover' }} />
                      ) : (
                        <ImageIcon color="disabled" />
                      )}
                    </TableCell>
                    <TableCell><strong>{pkg.name}</strong></TableCell>
                    <TableCell>{pkg.hotelName}</TableCell>
                    <TableCell>{pkg.duration}</TableCell>
                    <TableCell sx={{ color: 'primary.main', fontWeight: 'bold' }}>${pkg.price}</TableCell>
                    <TableCell>{pkg.transportType === 'land' ? 'بري' : 'جوي'}</TableCell>
                    <TableCell>
                      {pkg.extraServices?.map((s) => (
                        <Chip key={s} label={s} size="small" sx={{ m: 0.2, fontSize: '10px' }} />
                      ))}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 150 }}>
                       <Typography variant="caption" noWrap display="block">{pkg.description}</Typography>
                    </TableCell>
                    <TableCell>{getStatusChip(pkg.status)}</TableCell>
                    <TableCell>
                      <IconButton color="primary" size="small" onClick={() => handleOpenDialog(pkg)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton color="error" size="small" onClick={() => handleDelete(pkg.id)}><DeleteIcon fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingItem ? "تعديل الباقة" : "إضافة باقة جديدة"}</DialogTitle>
        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSave}>
          {({ errors, touched, isSubmitting, values, setFieldValue }) => (
            <Form>
              <DialogContent dividers>
                <Grid container spacing={3}>
                  {/* رفع الصورة */}
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Box sx={{ mb: 2 }}>
                      {values.imageUrl ? (
                         <img src={values.imageUrl} alt="preview" style={{ width: 120, height: 120, borderRadius: 8, objectFit: 'cover', border: '1px solid #ddd' }} />
                      ) : (
                        <Box sx={{ width: 120, height: 120, borderRadius: 8, bgcolor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                          <ImageIcon sx={{ fontSize: 50, color: '#ccc' }} />
                        </Box>
                      )}
                    </Box>
                    <Button variant="outlined" component="label" startIcon={<PhotoCameraIcon />}>
                      تحميل صورة الباقة
                      <input type="file" hidden accept="image/*" onChange={(e) => handleImageChange(e, setFieldValue)} />
                    </Button>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field name="name" as={TextField} fullWidth label="اسم الباقة" error={touched.name && !!errors.name} helperText={touched.name && errors.name} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field name="hotelName" as={TextField} fullWidth label="اسم الفندق" error={touched.hotelName && !!errors.hotelName} helperText={touched.hotelName && errors.hotelName} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Field name="duration" as={TextField} fullWidth label="المدة" placeholder="مثلاً: 5 أيام" error={touched.duration && !!errors.duration} helperText={touched.duration && errors.duration} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Field name="price" type="number" as={TextField} fullWidth label="السعر ($)" error={touched.price && !!errors.price} helperText={touched.price && errors.price} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <InputLabel>نوع النقل</InputLabel>
                      <Field name="transportType" as={Select} label="نوع النقل">
                        <MenuItem value="land">بري</MenuItem>
                        <MenuItem value="air">جوي</MenuItem>
                      </Field>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>الخدمات الإضافية</InputLabel>
                      <Select
                        multiple
                        value={values.extraServices}
                        onChange={(e) => setFieldValue("extraServices", e.target.value)}
                        input={<OutlinedInput label="الخدمات الإضافية" />}
                        renderValue={(selected) => (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {selected.map((value) => <Chip key={value} label={value} size="small" />)}
                          </Box>
                        )}
                      >
                        {extraServicesOptions.map((option) => (
                          <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>الحالة</InputLabel>
                      <Field name="status" as={Select} label="الحالة">
                        <MenuItem value="active">نشط</MenuItem>
                        <MenuItem value="inactive">غير نشط</MenuItem>
                      </Field>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Field name="description" multiline rows={3} as={TextField} fullWidth label="وصف الباقة" error={touched.description && !!errors.description} helperText={touched.description && errors.description} />
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 2 }}>
                <Button onClick={handleCloseDialog} color="inherit">إلغاء</Button>
                <Button type="submit" variant="contained" disabled={isSubmitting}>حفظ البيانات</Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </Box>
  );
};

export default Packages;