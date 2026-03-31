/** @format */

import { useState } from "react";
import "./Hotels.css";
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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Rating,
  Avatar,
  Chip
} from "@mui/material";
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Search as SearchIcon, 
  LocationOn as LocationIcon,
  CloudUpload as UploadIcon 
} from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

const Hotels = () => {
  const [hotels, setHotels] = useState([
    { 
      id: 1, 
      name: "فندق جراند", 
      country: "السعودية", 
      city: "مكة المكرمة", 
      address: "حي أجياد", // يتم استخدامه كـ "الموقع"
      distanceToHaram: "500 متر", 
      rating: 4.5, 
      price: 200, 
      image: null 
    }
  ]);

  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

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
      setHotels(hotels.map(h => h.id === editingItem.id ? { ...h, ...values } : h));
    } else {
      setHotels([...hotels, { ...values, id: Date.now() }]);
    }
    actions.setSubmitting(false);
    handleCloseDialog();
  };

  const handleDelete = (id) => {
    if (window.confirm("هل أنت متأكد من حذف هذا الفندق؟")) {
      setHotels(hotels.filter(h => h.id !== id));
    }
  };

  const filteredHotels = hotels.filter(h =>
    h.name.includes(searchTerm) ||
    h.city.includes(searchTerm) ||
    h.country.includes(searchTerm)
  );

  const validationSchema = Yup.object({
    name: Yup.string().required("مطلوب"),
    country: Yup.string().required("مطلوب"),
    city: Yup.string().required("مطلوب"),
    address: Yup.string().required("مطلوب"),
    distanceToHaram: Yup.string().required("مطلوب"),
    rating: Yup.number().min(0).max(5).required("مطلوب"),
    price: Yup.number().min(0).required("مطلوب"),
  });

  const initialValues = editingItem || {
    name: "",
    country: "",
    city: "",
    address: "", // حقل الموقع في الخلفية
    distanceToHaram: "",
    rating: 0,
    price: 0,
    image: "",
  };

  return (
    <Box className="hotels-container" sx={{ p: 3 }}>
      <Box className="hotels-header" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box className="hotels-title-group">
          <Typography variant="h4" className="hotels-title" sx={{ fontWeight: 'bold' }}>إدارة الفنادق</Typography>
          <Typography variant="body2" className="hotels-subtitle" color="textSecondary">إدارة جميع الفنادق الشريكة وتفاصيلها</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ px: 4 }}>
          إضافة فندق جديد
        </Button>
      </Box>

      <Card className="hotels-card">
        <CardContent>
          <TextField
            fullWidth
            placeholder="ابحث بالاسم، المدينة، أو الدولة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ color: 'gray', mr: 1 }} /> }}
            sx={{ mb: 3 }}
          />
          <TableContainer>
            <Table className="hotels-table">
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>الصورة</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>اسم الفندق</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>الدولة</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>المدينة</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>الموقع</TableCell> {/* تم التغيير هنا */}
                  <TableCell sx={{ fontWeight: 'bold' }}>البعد عن الحرم</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>التقييم</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>السعر/ليلة</TableCell>      
                  <TableCell sx={{ fontWeight: 'bold' }}>الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHotels.map((hotel) => (
                  <TableRow key={hotel.id} hover>
                    <TableCell>
                      <Avatar src={hotel.image} variant="rounded" sx={{ width: 50, height: 50 }}>
                        {!hotel.image && <LocationIcon />}
                      </Avatar>
                    </TableCell>
                    
                    <TableCell>
                      <Typography fontWeight={600}>{hotel.name}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{hotel.country}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{hotel.city}</Typography>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <LocationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="caption" color="textSecondary">{hotel.address}</Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip 
                        label={hotel.distanceToHaram} 
                        size="small" 
                        variant="outlined"  
                        icon={<LocationIcon fontSize="small" />} 
                        color="secondary" 
                        sx={{ pr: '2px' }} 
                      />
                    </TableCell>

                    <TableCell>
                      <Rating value={hotel.rating} precision={0.1} readOnly size="small" />
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight="bold" color="primary.main">${hotel.price}</Typography>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: 'flex' }}>
                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(hotel)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(hotel.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>{editingItem ? "تعديل بيانات الفندق" : "إضافة فندق جديد"}</DialogTitle>
        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSave}>
          {({ errors, touched, isSubmitting, setFieldValue, values }) => (
            <Form>
              <DialogContent dividers>
                <Grid container spacing={3}>
                  <Grid item xs={12} sx={{ textAlign: 'center', mb: 2 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="hotel-image-upload"
                      type="file"
                      onChange={(event) => {
                        const file = event.currentTarget.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setFieldValue("image", reader.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <label htmlFor="hotel-image-upload">
                      <Button variant="outlined" component="span" startIcon={<UploadIcon />}>
                        {values.image ? "تغيير صورة الفندق" : "رفع صورة الفندق"}
                      </Button>
                    </label>
                    {values.image && (
                      <Box mt={2}>
                        <img src={values.image} alt="Preview" style={{ width: 120, height: 120, borderRadius: 8, objectFit: 'cover', border: '1px solid #ddd' }} />
                      </Box>
                    )}
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field name="name">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="اسم الفندق" error={touched.name && Boolean(errors.name)} helperText={touched.name && errors.name} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field name="distanceToHaram">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="البعد عن الحرم" placeholder="مثلاً: 500 متر" error={touched.distanceToHaram && Boolean(errors.distanceToHaram)} helperText={touched.distanceToHaram && errors.distanceToHaram} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field name="country">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="البلد" error={touched.country && Boolean(errors.country)} helperText={touched.country && errors.country} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field name="city">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="المدينة" error={touched.city && Boolean(errors.city)} helperText={touched.city && errors.city} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field name="address">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="الموقع" error={touched.address && Boolean(errors.address)} helperText={touched.address && errors.address} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field name="price">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="السعر لليلة ($)" type="number" error={touched.price && Boolean(errors.price)} helperText={touched.price && errors.price} />
                      )}
                    </Field>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field name="rating">
                      {({ field }) => (
                        <TextField {...field} fullWidth label="التقييم (0-5)" type="number" inputProps={{ min: 0, max: 5, step: 0.1 }} error={touched.rating && Boolean(errors.rating)} helperText={touched.rating && errors.rating} />
                      )}
                    </Field>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button onClick={handleCloseDialog} color="inherit">إلغاء</Button>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? "جاري الحفظ..." : "حفظ البيانات"}
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </Box>
  );
};

export default Hotels;