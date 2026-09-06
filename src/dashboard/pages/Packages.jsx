/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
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
  Chip,
  CircularProgress,
  MenuItem,
  Avatar,
  LinearProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Inventory as PackageIcon,
  Hotel as HotelIcon,
  DirectionsBus as TransportIcon,
  NightShelter as NightIcon,
  Image as ImageIcon,
  Edit as EditIcon,
  FlightTakeoff as TripIcon,
  CalendarMonth as CalendarIcon,
} from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";

const BASE_URL = "http://umrahbooking.runasp.net";

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [trips, setTrips] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pkgRes, tripRes, hotelRes, transRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/Dashboard/DashbordPackages/GetPackages`, {
          headers,
        }),
        axios.get(`${BASE_URL}/api/Dashboard/DashbordTrips/GetTrips`, {
          headers,
        }),
        axios.get(`${BASE_URL}/api/Dashboard/DashbordHotels/GetHotels`, {
          headers,
        }),
        axios.get(
          `${BASE_URL}/api/Dashboard/DashbordTransportServices/GetTransportServices`,
          { headers }
        ),
      ]);

      setPackages(Array.isArray(pkgRes.data) ? pkgRes.data : []);
      setTrips(Array.isArray(tripRes.data) ? tripRes.data : []);
      setHotels(Array.isArray(hotelRes.data) ? hotelRes.data : []);
      setTransports(Array.isArray(transRes.data) ? transRes.data : []);
    } catch (error) {
      Swal.fire("خطأ", "فشل في مزامنة البيانات", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getTripOccupancy = (tripId) => {
    const associatedTrip = trips.find((t) => String(t.id) === String(tripId));
    if (!associatedTrip)
      return { percentage: 0, reserved: 0, max: 0, color: "success" };

    const max = associatedTrip.maxCapacity || associatedTrip.maxCount || 50;
    const reserved =
      associatedTrip.reservedSeats || associatedTrip.reservedCount || 0;

    const percentage = Math.round((reserved / max) * 100);

    let color = "success";
    if (percentage >= 100) color = "error";
    else if (percentage >= 75) color = "warning";

    return {
      percentage: percentage > 100 ? 100 : percentage,
      reserved,
      max,
      color,
    };
  };

  // دالة لجلب معلومات الرحلة المرتبطة بالباقة
  const getTripDetails = (tripId) => {
    const matchedTrip = trips.find((t) => String(t.id) === String(tripId));
    if (!matchedTrip) return { name: "غير محدد", startDate: null, endDate: null };

    const name = matchedTrip.title || matchedTrip.name || matchedTrip.destination || `رحلة #${tripId}`;
    const startDate = matchedTrip.startDate || matchedTrip.departureDate || null;
    const endDate = matchedTrip.endDate || matchedTrip.returnDate || null;

    return { name, startDate, endDate };
  };

  // دالة لتنسيق التاريخ
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  // دالة المطابقة باستخدام transportServiceId الصحيح
  const getTransportDetails = (pkg) => {
    const transportId = pkg.transportServiceId || pkg.transportId;

    const matchedTransport = transports.find(
      (tr) => String(tr.id) === String(transportId)
    );

    const type = matchedTransport?.type || pkg.transportType || "غير محدد";
    const dep = matchedTransport?.departureCity || matchedTransport?.from || "";
    const arr = matchedTransport?.arrivalCity || matchedTransport?.to || "";

    if (dep && arr) {
      return `${type} (من ${dep} إلى ${arr})`;
    }
    return type;
  };

  const validationSchema = Yup.object({
    name: Yup.string().required("اسم الباقة مطلوب").min(3, "الاسم قصير جداً").matches(/^[\u0600-\u06FF\s]+$/, "يجب إدخال اسم الباقة باللغة العربية فقط"),
    extraServices: Yup.string()
      .required("يرجى وصف الخدمات الإضافية")
      .matches(/^[\u0600-\u06FF\s]+$/, "يجب إدخال الوصف باللغة العربية فقط"),
    extraServicesPrice: Yup.number()
      .min(0, "السعر لا يمكن أن يكون سالباً")
      .required("سعر الخدمات مطلوب"),
    imageUrl: Yup.string()
      .url("رابط الصورة غير صحيح")
      .required("الصورة مطلوبة"),
    tripId: Yup.string().required("يجب اختيار رحلة"),
    hotelId: Yup.string().required("يجب اختيار فندق"),
    transportServiceId: Yup.string().required("يجب اختيار خدمة نقل"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      extraServices: "",
      extraServicesPrice: 0,
      imageUrl: "",
      tripId: "",
      hotelId: "",
      transportServiceId: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (editMode) {
          const updateData = { ...values, id: selectedId };
          await axios.put(
            `${BASE_URL}/api/Dashboard/DashbordPackages/UpdatePackage`,
            updateData,
            { headers }
          );
          Swal.fire({
            icon: "success",
            title: "تم التعديل",
            text: "تم تحديث البيانات بنجاح",
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          await axios.post(
            `${BASE_URL}/api/Dashboard/DashbordPackages/CreatePackage`,
            values,
            { headers }
          );
          Swal.fire({
            icon: "success",
            title: "تمت الإضافة",
            text: "تم إنشاء الباقة بنجاح",
            timer: 1500,
            showConfirmButton: false,
          });
        }
        fetchData();
        handleCloseDialog();
      } catch (error) {
       
        if (error.response) {
           handleCloseDialog();
    const responseData = error.response.data;
    let errorMessage = "حدث خطأ غير متوقع، يرجى المحاولة لاحقاً";

    // 1. فحص حقل title (الموجود في حالتك هذه ProblemDetails)
    if (responseData?.title) {
      errorMessage = responseData.title;
    } 
    // 2. فحص مصفوفة الأخطاء لو كانت موجودة (Validation Errors)
    else if (responseData?.errors) {
      const firstErrorKey = Object.keys(responseData.errors)[0];
      if (firstErrorKey && responseData.errors[firstErrorKey].length > 0) {
        errorMessage = responseData.errors[firstErrorKey][0];
      }
    } 
    // 3. فحص حقل message النصي العادي
    else if (responseData?.message) {
      errorMessage = responseData.message;
    } 
    // 4. إذا كان الرد عبارة عن نص عادي فقط
    else if (typeof responseData === "string") {
      errorMessage = responseData;
    }

    // عرض التنبيه للمستخدم مع الرسالة القادمة من السيرفر ("الباقة موجودة بالفعل")
    Swal.fire({
      title: "تنبيه",
      text: errorMessage,
      icon: "warning",
      confirmButtonText: "موافق"
    });
  } else {
    // خطأ في الاتصال بالشبكة
    Swal.fire({
      title: "خطأ في الشبكة",
      text: "تعذر الاتصال بالسيرفر، تأكد من اتصالك بالإنترنت",
      icon: "error",
      confirmButtonText: "موافق"
    });
  }
}
       finally {
        setSubmitting(false);
      }
    },
  });

  const handleOpenEdit = (pkg) => {
    setEditMode(true);
    setSelectedId(pkg.id);
    formik.setValues({
      name: pkg.name || "",
      extraServices: pkg.extraServices || "",
      extraServicesPrice: pkg.extraServicesPrice || 0,
      imageUrl: pkg.imageUrl || "",
      tripId: pkg.tripId || "",
      hotelId: pkg.hotelId || "",
      transportServiceId: pkg.transportServiceId || pkg.transportId || "",
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditMode(false);
    setSelectedId(null);
    formik.resetForm();
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم حذف الباقة نهائياً!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      confirmButtonColor: "#d33",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(
          `${BASE_URL}/api/Dashboard/DashbordPackages/DeletePackage/${id}`,
          { headers }
        );
        setPackages(packages.filter((p) => p.id !== id));
        Swal.fire("حُذف!", "تم حذف الباقة بنجاح", "success");
      } catch (error) {
        Swal.fire("خطأ", "تعذر حذف الباقة حالياً", error);
      }
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        backgroundColor: "background.default",
        minHeight: "100vh",
        direction: "rtl",
      }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <PackageIcon sx={{ fontSize: 40, color: "primary.main" }} />
          <Box>
            <Typography variant='h4' fontWeight='bold'>
              إدارة الباقات
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              عرض وتصميم عروض العمرة بالتفصيل
            </Typography>
          </Box>
        </Box>
        <Button
          variant='contained'
          startIcon={<AddIcon />}
          onClick={() => {
            setEditMode(false);
            setOpenDialog(true);
          }}
          sx={{ borderRadius: 2, px: 3, py: 1.2, fontWeight: "bold" }}>
          إضافة باقة جديدة
        </Button>
      </Box>

      {/* Table Card */}
      <Card
        sx={{
          borderRadius: 4,
          boxShadow: "0 10px 30px rgba(0,0,0,0.03)",
          border: "none",
          backgroundColor: "background.paper",
        }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 3 }}>
            <TextField
              fullWidth
              placeholder='البحث باسم الباقة...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon color='action' sx={{ ml: 1, mr: 1 }} />
                ),
                sx: { borderRadius: 3 },
              }}
            />
          </Box>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead sx={{ backgroundColor: "action.hover" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>الصورة</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>اسم الباقة</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>الرحلة</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>تاريخ الرحلة</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      الخدمات الإضافية
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>الفندق</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>نوع النقل</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      السعر الكلي
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      عدد الليالي
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", width: "180px" }}>
                      امتلاء الرحلة
                    </TableCell>
                    <TableCell align='center' sx={{ fontWeight: "bold" }}>
                      الإجراءات
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {packages
                    .filter((p) =>
                      p.name?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((pkg) => {
                      const occupancy = getTripOccupancy(pkg.tripId);
                      const tripInfo = getTripDetails(pkg.tripId);

                      return (
                        <TableRow key={pkg.id} hover>
                          <TableCell>
                            <Avatar
                              src={pkg.imageUrl}
                              variant='rounded'
                              sx={{
                                width: 60,
                                height: 60,
                                borderRadius: 2,
                                border: "1px solid #eee",
                              }}>
                              <ImageIcon />
                            </Avatar>
                          </TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>
                            {pkg.name}
                          </TableCell>

                          {/* عمود اسم الرحلة */}
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}>
                              <TripIcon fontSize='small' color='primary' />
                              <Typography variant='body2' fontWeight='medium'>
                                {tripInfo.name}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* عمود تواريخ الرحلة */}
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}>
                              <CalendarIcon
                                fontSize='small'
                                sx={{ color: "text.secondary" }}
                              />
                              <Box>
                                <Typography
                                  variant='caption'
                                  display='block'
                                  color='text.secondary'>
                                  من: {formatDate(pkg.startDate || tripInfo.startDate)}
                                </Typography>
                                <Typography
                                  variant='caption'
                                  display='block'
                                  color='text.secondary'>
                                  إلى: {formatDate(pkg.endDate || tripInfo.endDate)}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          <TableCell sx={{ maxWidth: 200 }}>
                            <Typography
                              variant='body2'
                              sx={{ color: "text.secondary" }}>
                              {pkg.extraServices || "لا يوجد"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}>
                              <HotelIcon fontSize='small' color='primary' />
                              <Typography variant='body2'>
                                {pkg.hotelName || "غير محدد"}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}>
                              <TransportIcon
                                fontSize='small'
                                sx={{ color: "#ffa726" }}
                              />
                              <Typography variant='body2'>
                                {getTransportDetails(pkg)}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                color: "success.main",
                                fontWeight: "bold",
                              }}>
                              ${pkg.totalPrice}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={
                                <NightIcon
                                  sx={{ fontSize: "14px !important" }}
                                />
                              }
                              label={`${pkg.numberOfNights} ليالي`}
                              size='small'
                              sx={{
                                fontWeight: "bold",
                                bgcolor: "action.selected",
                                color: "text.primary",
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 0.5,
                              }}>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}>
                                <Typography
                                  variant='caption'
                                  color='text.secondary'
                                  fontWeight='600'>
                                  {occupancy.reserved} / {occupancy.max} مقعد
                                </Typography>
                                <Typography
                                  variant='caption'
                                  color={`${occupancy.color}.main`}
                                  fontWeight='bold'>
                                  {occupancy.percentage}%
                                </Typography>
                              </Box>
                              <LinearProgress
                                variant='determinate'
                                value={occupancy.percentage}
                                color={occupancy.color}
                                sx={{
                                  height: 6,
                                  borderRadius: 3,
                                  bgcolor: "action.disabledBackground",
                                }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell align='center'>
                            <Box
                              sx={{
                                display: "flex",
                                gap: 1,
                                justifyContent: "center",
                              }}>
                              <IconButton
                                color='primary'
                                onClick={() => handleOpenEdit(pkg)}
                                sx={{ backgroundColor: "action.hover" }}>
                                <EditIcon fontSize='small' />
                              </IconButton>
                              <IconButton
                                color='error'
                                onClick={() => handleDelete(pkg.id)}
                                sx={{ backgroundColor: "action.hover" }}>
                                <DeleteIcon fontSize='small' />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Dialog Form */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: { borderRadius: 4, backgroundImage: "none" },
        }}>
        <form onSubmit={formik.handleSubmit}>
          <DialogTitle sx={{ fontWeight: "bold", px: 4, pt: 3 }}>
            {editMode ? "تعديل الباقة" : "إضافة باقة جديدة"}
          </DialogTitle>
          <DialogContent dividers sx={{ px: 4, py: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name='name'
                  label='اسم الباقة'
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.name && !!formik.errors.name}
                  helperText={formik.touched.name && formik.errors.name}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  name='imageUrl'
                  label='رابط الصورة'
                  value={formik.values.imageUrl}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.imageUrl && !!formik.errors.imageUrl}
                  helperText={formik.touched.imageUrl && formik.errors.imageUrl}
                />
              </Grid>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  name='extraServices'
                  label='الخدمات الإضافية'
                  value={formik.values.extraServices}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.extraServices &&
                    !!formik.errors.extraServices
                  }
                  helperText={
                    formik.touched.extraServices && formik.errors.extraServices
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  type='number'
                  name='extraServicesPrice'
                  label='سعر الخدمات ($)'
                  value={formik.values.extraServicesPrice}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.extraServicesPrice &&
                    !!formik.errors.extraServicesPrice
                  }
                  helperText={
                    formik.touched.extraServicesPrice &&
                    formik.errors.extraServicesPrice
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  name='tripId'
                  label='الرحلة'
                  value={formik.values.tripId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.tripId && !!formik.errors.tripId}
                  helperText={formik.touched.tripId && formik.errors.tripId}>
                  {trips.map((t) => (
                    <MenuItem key={t.id} value={t.id}>
                      {t.title || t.destination || "رحلة غير مسمية"}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  name='hotelId'
                  label='الفندق'
                  value={formik.values.hotelId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.hotelId && !!formik.errors.hotelId}
                  helperText={formik.touched.hotelId && formik.errors.hotelId}>
                  {hotels.map((h) => (
                    <MenuItem key={h.id} value={h.id}>
                      {h.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  name='transportServiceId'
                  label='النقل'
                  value={formik.values.transportServiceId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.transportServiceId &&
                    !!formik.errors.transportServiceId
                  }
                  helperText={
                    formik.touched.transportServiceId &&
                    formik.errors.transportServiceId
                  }>
                  {transports.map((tr) => {
                    const departure = tr.departureCity || tr.from || "";
                    const arrival = tr.arrivalCity || tr.to || "";
                    const details =
                      departure && arrival
                        ? `(من ${departure} إلى ${arrival})`
                        : "";

                    return (
                      <MenuItem key={tr.id} value={tr.id}>
                        {`${tr.type} ${details}`}
                      </MenuItem>
                    );
                  })}
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 4 }}>
            <Button onClick={handleCloseDialog} color='inherit'>
              إلغاء
            </Button>
            <Button
              type='submit'
              variant='contained'
              disabled={formik.isSubmitting}>
              {formik.isSubmitting ? (
                <CircularProgress size={24} />
              ) : editMode ? (
                "حفظ التغييرات"
              ) : (
                "تأكيد الإضافة"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Packages;