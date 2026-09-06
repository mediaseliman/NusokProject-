/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
import "./Hotels.css";
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, Rating, Avatar, Chip,
  MenuItem, CircularProgress, Tooltip
} from "@mui/material";
import { 
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, 
  Search as SearchIcon, LocationOn as LocationIcon,
  Link as LinkIcon, Hotel as HotelIcon
} from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";

const BASE_URL = "http://umrahbooking.runasp.net";

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hotelsRes, citiesRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/Dashboard/DashbordHotels/GetHotels`, { headers }),
        axios.get(`${BASE_URL}/api/Dashboard/DashbordCities/GetCities`, { headers })
      ]);
      setHotels(Array.isArray(hotelsRes.data) ? hotelsRes.data : []);
      setCities(Array.isArray(citiesRes.data) ? citiesRes.data : []);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Yup Validation Schema ---
  // تم تحسين التعبير النمطي للغة العربية ليسمح بالمسافات والأرقام والرموز الشائعة
  const arabicRegex = /^[\u0600-\u06FF0-9\s!.,\-()]+$/;

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required("اسم الفندق مطلوب")
      .min(3, 'الاسم يجب أن يكون 3 حروف على الأقل')
      .matches(arabicRegex, 'يجب إدخال الاسم باللغة العربية فقط'),
    cityId: Yup.string().when([], {
      is: () => !editingItem,
      then: (schema) => schema.required("يجب اختيار المدينة"),
      otherwise: (schema) => schema.notRequired()
    }),
    address: Yup.string()
      .required("الموقع مطلوب")
      .matches(arabicRegex, 'يجب إدخال الموقع باللغة العربية فقط'),
    distanceToHaram: Yup.number()
      .typeError("يجب أن يكون رقماً")
      .min(0, "لا يمكن أن يكون البعد سالباً")
      .required("البعد عن الحرم مطلوب"),
    rating: Yup.number()
      .typeError("يجب أن يكون رقماً")
      .min(0, "الحد الأدنى 0")
      .max(5, "الحد الأقصى 5")
      .required("التقييم مطلوب"),
    price: Yup.number()
      .typeError("يجب أن يكون رقماً")
      .min(0, "السعر يجب أن يكون موجباً")
      .required("السعر مطلوب"),
    image: Yup.string()
      .url("يجب إدخال رابط URL صحيح")
      .required("رابط الصورة مطلوب"),
    description: Yup.string()
      .required("الوصف مطلوب")
      .matches(arabicRegex, 'يجب إدخال الوصف باللغة العربية فقط'),
  });

  const handleOpenDialog = (item = null) => {
    setEditingItem(item);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
  };

  const handleSave = async (values, actions) => {
    try {
      if (editingItem) {
        const updatePayload = {
          hotelId: editingItem.id,
          name: values.name,
          description: values.description || "لا يوجد وصف",
          location: values.address, 
          imageUrl: values.image, 
          distanceFromHaram: Number(values.distanceToHaram),
          starsRating: Number(values.rating),
          pricePerNight: Number(values.price)
        };
        await axios.put(`${BASE_URL}/api/Dashboard/DashbordHotels/UpdateHotel/${editingItem.id}`, updatePayload, { headers });
        Swal.fire("تم!", "تم تحديث بيانات الفندق بنجاح", "success");
      } else {
        const createPayload = {
          name: values.name,
          description: values.description || "لا يوجد وصف",
          location: values.address, 
          image: values.image, 
          cityId: values.cityId,
          distanceFromHaram: Number(values.distanceToHaram),
          starsRating: Number(values.rating),
          pricePerNight: Number(values.price)
        };
        await axios.post(`${BASE_URL}/api/Dashboard/DashbordHotels/CreateHotel`, createPayload, { headers });
        Swal.fire("تم!", "تم إضافة الفندق بنجاح", "success");
      }
      
      fetchData(); 
      handleCloseDialog();
    } catch (error) {
      console.log("تفاصيل خطأ السيرفر:", error.response?.data);
      console.log(error.response.data.errors);
      if (error.response && error.response.status === 400) {
         handleCloseDialog();
        const responseData = error.response.data;
        let errorMessage = "فشل في حفظ البيانات، تأكد من صحة المدخلات";

        if (responseData?.errors) {
          if (responseData.errors["Hotel.AlreadyExists"]) {
            errorMessage = responseData.errors["Hotel.AlreadyExists"][0];
          } else {
            const firstErrorKey = Object.keys(responseData.errors)[0];
            if (firstErrorKey && responseData.errors[firstErrorKey].length > 0) {
              errorMessage = responseData.errors[firstErrorKey][0];
            }
          }
        } else if (typeof responseData === "string") {
          errorMessage = responseData;
        }

        Swal.fire({
          title: "تنبيه",
          text: errorMessage,
          icon: "warning",
          confirmButtonText: "موافق"
        });
      } else {
        Swal.fire({
          title: "خطأ",
          text: "حدث خطأ غير متوقع في السيرفر",
          icon: "error",
          confirmButtonText: "موافق"
        });
      }
    } finally {
      actions.setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "هل أنت متأكد؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء"
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`${BASE_URL}/api/Dashboard/DashbordHotels/DeleteHotel/${id}`, { headers });
        setHotels(hotels.filter(h => h.id !== id));
        Swal.fire("حُذف!", "تم حذف الفندق بنجاح", "success");
      } catch (error) {
        const errorMessage = error.response?.status === 409 
          ? "لا يمكن حذف الفندق لوجود بيانات مرتبطة به (مثل حجوزات)" 
          : "فشل عملية الحذف";
        
        Swal.fire("خطأ", errorMessage, "error");
      }
    }
  };

  const filteredHotels = hotels.filter(h =>
    h.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    h.cityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.id?.toString().includes(searchTerm)
  );

  const initialValues = {
    name: editingItem?.name || "",
    cityId: editingItem?.cityId || "",
    address: editingItem?.location || "",
    distanceToHaram: editingItem?.distanceFromHaram ?? 0,
    rating: editingItem?.starsRating ?? 0,
    price: editingItem?.pricePerNight ?? 0,
    image: editingItem?.imageUrl || editingItem?.image || "",
    description: editingItem?.description || ""
  };

  return (
    <Box className="hotels-container" sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <HotelIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>إدارة الفنادق</Typography>
            <Typography variant="body2" color="textSecondary">عرض وإدارة تفاصيل الفنادق كاملة</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ px: 4 }}>
          إضافة فندق جديد
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TextField
            fullWidth
            placeholder="ابحث بالاسم، المدينة، أو معرف الفندق (ID)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ color: 'gray', mr: 1 }} /> }}
            sx={{ mb: 3 }}
          />
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
          ) : (
            <TableContainer>
              <Table className="hotels-table" size="small">
                <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>الصورة</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>اسم الفندق</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>الوصف</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>الدولة / المدينة</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>الموقع</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>البعد (م)</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>التقييم</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>السعر</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredHotels.map((hotel) => (
                    <TableRow key={hotel.id} hover>
                      <TableCell>
                        <Avatar 
                          src={hotel.imageUrl || hotel.image} 
                          variant="rounded" 
                          sx={{ width: 50, height: 50, border: '1px solid #ddd' }}
                        >
                          {!(hotel.imageUrl || hotel.image) && <LocationIcon />}
                        </Avatar>
                      </TableCell>
                      <TableCell><Typography fontWeight={600} variant="body2">{hotel.name}</Typography></TableCell>
                      <TableCell>
                        <Tooltip title={hotel.description}>
                          <Typography variant="caption" color="textSecondary" sx={{ 
                            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden', maxWidth: 150 
                          }}>{hotel.description}</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{hotel.countryName}</Typography>
                        <Typography variant="caption" color="primary">{hotel.cityName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <LocationIcon sx={{ fontSize: 14, color: 'gray' }} />
                          <Typography variant="caption">{hotel.location}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell><Chip label={`${hotel.distanceFromHaram}`} size="small" variant="outlined" /></TableCell>
                      <TableCell><Rating value={hotel.starsRating || 0} readOnly size="small" precision={0.5} /></TableCell>
                      <TableCell><Typography fontWeight="bold" color="success.main" variant="body2">${hotel.pricePerNight}</Typography></TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton size="small" color="primary" onClick={() => handleOpenDialog(hotel)}><EditIcon fontSize="small" /></IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDelete(hotel.id)}><DeleteIcon fontSize="small" /></IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {editingItem ? "تعديل بيانات الفندق" : "إضافة فندق جديد"}
        </DialogTitle>
        
        <Formik 
          initialValues={initialValues} 
          validationSchema={validationSchema} 
          onSubmit={handleSave} 
          enableReinitialize
        >
          {({ errors, touched, isSubmitting, values }) => (
            <Form>
              <DialogContent dividers>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Field 
                      name="image" 
                      as={TextField}
                      fullWidth 
                      label="رابط الصورة" 
                      size="small"
                      error={touched.image && Boolean(errors.image)} 
                      helperText={touched.image && errors.image} 
                      InputProps={{ startAdornment: <LinkIcon sx={{ color: 'gray', mr: 1 }} /> }}
                    />
                    {values.image && (
                      <Box mt={1} sx={{ display: 'flex', justifyContent: 'center' }}>
                        <img src={values.image} alt="Preview" style={{ width: '120px', height: '70px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #ddd' }} />
                      </Box>
                    )}
                  </Grid>

                  <Grid item xs={12} sm={editingItem ? 12 : 6}>
                    <Field 
                      name="name" 
                      as={TextField}
                      fullWidth label="الاسم" size="small" 
                      error={touched.name && Boolean(errors.name)} 
                      helperText={touched.name && errors.name} 
                    />
                  </Grid>

                  {!editingItem && (
                    <Grid item xs={12} sm={6}>
                      <Field 
                        name="cityId" 
                        as={TextField}
                        select fullWidth label="المدينة" size="small" 
                        error={touched.cityId && Boolean(errors.cityId)} 
                        helperText={touched.cityId && errors.cityId}
                      >
                        {cities.map((city) => (
                          <MenuItem key={city.id} value={city.id}>{city.name}</MenuItem>
                        ))}
                      </Field>
                    </Grid>
                  )}

                  <Grid item xs={12} sm={6}>
                    <Field 
                      name="address" 
                      as={TextField}
                      fullWidth label="الموقع" size="small" 
                      error={touched.address && Boolean(errors.address)} 
                      helperText={touched.address && errors.address} 
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Field 
                      name="distanceToHaram" 
                      as={TextField}
                      fullWidth label="البعد عن الحرم" type="number" size="small" 
                      error={touched.distanceToHaram && Boolean(errors.distanceToHaram)} 
                      helperText={touched.distanceToHaram && errors.distanceToHaram} 
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field 
                      name="price" 
                      as={TextField}
                      fullWidth label="السعر/ليلة" type="number" size="small" 
                      error={touched.price && Boolean(errors.price)} 
                      helperText={touched.price && errors.price} 
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field 
                      name="rating" 
                      as={TextField}
                      fullWidth label="النجوم (0-5)" type="number" size="small" 
                      error={touched.rating && Boolean(errors.rating)} 
                      helperText={touched.rating && errors.rating} 
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Field 
                      name="description" 
                      as={TextField}
                      fullWidth label="الوصف" size="small" multiline rows={1} 
                      error={touched.description && Boolean(errors.description)} 
                      helperText={touched.description && errors.description}
                    />
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 2 }}>
                <Button onClick={handleCloseDialog} color="inherit">إلغاء</Button>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? <CircularProgress size={24} color="inherit" /> : "حفظ البيانات"}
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