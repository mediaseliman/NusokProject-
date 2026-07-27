/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
import {
  Box, Card, CardContent, Typography, Button, Grid, MenuItem, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, Alert, AlertTitle, Chip, Divider, Paper, Stack
} from "@mui/material";
import {
  WarningAmber as WarningIcon,
  CheckCircleOutline as SuccessIcon,
  Hotel as HotelIcon,
  TrendingUp as TrendingIcon,
  SwapHoriz as SwapIcon,
  HelpOutline as InfoIcon
} from "@mui/icons-material";
import Swal from "sweetalert2";

const BASE_URL = "http://umrahbooking.runasp.net";

const Resolution = () => {
  // البيانات القادمة من الـ APIs
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // حالات إدارة الأزمة (Crisis State)
  const [selectedAffectedHotelId, setSelectedAffectedHotelId] = useState("");
  const [affectedPackages, setAffectedPackages] = useState([]);
  const [recommendedHotels, setRecommendedHotels] = useState([]);
  const [selectedReplacementHotelId, setSelectedReplacementHotelId] = useState("");
  const [isResolving, setIsResolving] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // 1. جلب البيانات من الـ APIs الخاصة بكِ
  const fetchData = async () => {
    try {
      setLoading(true);
      const [pkgRes, hotelRes, cityRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/Dashboard/DashbordPackages/GetPackages`, { headers }),
        axios.get(`${BASE_URL}/api/Dashboard/DashbordHotels/GetHotels`, { headers }),
        axios.get(`${BASE_URL}/api/Dashboard/DashbordCities/GetCities`, { headers })
      ]);

      setPackages(Array.isArray(pkgRes.data) ? pkgRes.data : []);
      setHotels(Array.isArray(hotelRes.data) ? hotelRes.data : []);
      setCities(Array.isArray(cityRes.data) ? cityRes.data : []);
    } catch (error) {
      console.error("Error fetching data:", error);
      Swal.fire("خطأ في جلب البيانات", "تأكد من الاتصال بالسيرفر وصلاحية التوكين", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. تتبع اختيار الفندق المتأثر وحساب الأضرار واقتراح البدائل فوراً (الذكاء في الفرونت اند)
  useEffect(() => {
    if (!selectedAffectedHotelId) {
      setAffectedPackages([]);
      setRecommendedHotels([]);
      setSelectedReplacementHotelId("");
      return;
    }

    // أ) العثور على الفندق المتعثر لمعرفة تفاصيله (مثل المدينة والاسم)
    const affectedHotel = hotels.find(h => h.id === selectedAffectedHotelId);
    if (!affectedHotel) return;

    // ب) البحث عن الباقات المرتبطة بهذا الفندق (مقارنة بالاسم حسب الـ API الخاص بكِ)
    const matchedPackages = packages.filter(
      pkg => pkg.hotelName?.trim().toLowerCase() === affectedHotel.name?.trim().toLowerCase()
    );
    setAffectedPackages(matchedPackages);

    // ج) محرك التوصيات البديلة: البحث عن فنادق في نفس المدينة، ليست الفندق المتعطل نفسه، وبتقييم متقارب
    const alternatives = hotels.filter(h => 
      h.id !== affectedHotel.id && 
      (h.cityId === affectedHotel.cityId || h.cityName === affectedHotel.cityName)
    ).sort((a, b) => {
      // ترتيب المقترحات لتبدأ بالأقرب في تصنيف النجوم والسعر
      const starDiffA = Math.abs(a.starsRating - affectedHotel.starsRating);
      const starDiffB = Math.abs(b.starsRating - affectedHotel.starsRating);
      return starDiffA - starDiffB;
    });

    setRecommendedHotels(alternatives);
    
    // تحديد أول فندق مقترح كخيار افتراضي للتبديل
    if (alternatives.length > 0) {
      setSelectedReplacementHotelId(alternatives[0].id);
    } else {
      setSelectedReplacementHotelId("");
    }
  }, [selectedAffectedHotelId, hotels, packages]);

  // 3. تنفيذ عملية التبديل الشاملة للباقات المتضررة
  const handleApplyResolution = async () => {
    if (!selectedAffectedHotelId || !selectedReplacementHotelId || affectedPackages.length === 0) {
      return;
    }

    const replacementHotel = hotels.find(h => h.id === selectedReplacementHotelId);
    const affectedHotel = hotels.find(h => h.id === selectedAffectedHotelId);

    const confirmResult = await Swal.fire({
      title: "تأكيد خطة الإنقاذ والتبديل",
      text: `سيتم تحديث عدد (${affectedPackages.length}) باقات متأثرة لتنتقل من فندق "${affectedHotel.name}" إلى الفندق البديل "${replacementHotel.name}". هل تريد المتابعة؟`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، قم بالتبديل الآن",
      cancelButtonText: "تراجع",
      confirmButtonColor: "#2e7d32"
    });

    if (!confirmResult.isConfirmed) return;

    try {
      setIsResolving(true);

      // نقوم بتحديث الباقات المتضررة واحدة تلو الأخرى عبر الـ API الخاص بالتعديل الخاص بكِ
      // ملاحظة: قمنا باستخدام هيكلية الـ PUT المعتادة لتحديث الفندق في الباقة
      const updatePromises = affectedPackages.map(pkg => {
        const updatedPackageData = {
          packageId: pkg.id,
          name: pkg.name,
          extraServices: pkg.extraServices,
          extraServicesPrice: pkg.extraServicesPrice || 0,
          imageUrl: pkg.imageUrl,
          tripId: pkg.tripId, 
          hotelId: replacementHotel.id, // الفندق الجديد البديل
          transportId: pkg.transportId,
        };

        return axios.put(
          `${BASE_URL}/api/Dashboard/DashbordPackages/UpdatePackage`, 
          updatedPackageData, 
          { headers }
        );
      });

      await Promise.all(updatePromises);

      await Swal.fire({
        icon: "success",
        title: "تمت معالجة الأزمة بنجاح!",
        text: `تم نقل كافة الحجوزات والباقات للفندق البديل: ${replacementHotel.name}`,
        confirmButtonText: "رائع"
      });

      // إعادة تصفير الاختيارات وجلب البيانات المحدثة من السيرفر لضمان المزامنة
      setSelectedAffectedHotelId("");
      fetchData();

    } catch (error) {
      console.error("Error resolving crisis:", error);
      Swal.fire("فشل تنفيذ التعديل", "حدث خطأ أثناء محاولة تعديل بعض الباقات في السيرفر", "error");
    } finally {
      setIsResolving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, direction: 'rtl', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* عنوان الصفحة الرئيسي */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <WarningIcon sx={{ fontSize: 42, color: '#f57c00' }} />
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            مساعد إدارة الأزمات والبدائل الذكية
          </Typography>
          <Typography variant="body2" color="text.secondary">
            لوحة ذكية لإنقاذ الرحلات وباقات العمرة عند حدوث طوارئ أو إلغاء حجوزات الفنادق فجأة
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        
        {/* القسم الأيمن: محاكاة وتحديد الأزمة */}
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <HotelIcon color="primary" /> خطوة 1: حدد الفندق المتعطل
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                اختر الفندق الذي أبلغ عن صيانة مفاجئة أو عدم قدرة على استقبال المعتمرين لمحاكاة المشكلة وحلها.
              </Typography>

              <TextField
                select
                fullWidth
                label="الفندق المتعثر حالياً"
                value={selectedAffectedHotelId}
                onChange={(e) => setSelectedAffectedHotelId(e.target.value)}
                helperText="اختر الفندق الذي حدثت به المشكلة الطارئة"
              >
                {hotels.map(h => (
                  <MenuItem key={h.id} value={h.id}>
                    {h.name} - {h.cityName || h.countryName} ({h.starsRating} نجوم)
                  </MenuItem>
                ))}
              </TextField>

              {selectedAffectedHotelId && (
                <Box sx={{ mt: 4 }}>
                  <Divider sx={{ my: 2 }} />
                  
                  {/* تقرير تحليل الأضرار التلقائي */}
                  <Typography variant="subtitle1" fontWeight="bold" color="error.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <WarningIcon fontSize="small" /> تقرير الأثر المالي والتشغيلي المباشر:
                  </Typography>

                  {affectedPackages.length > 0 ? (
                    <Stack spacing={2} sx={{ mt: 2 }}>
                      <Alert severity="error" icon={<WarningIcon />} sx={{ borderRadius: 2 }}>
                        <AlertTitle fontWeight="bold">الباقات المتضررة: {affectedPackages.length} باقات</AlertTitle>
                        هناك معتمرين مسجلين على هذه الباقات وسيفقدون غرفهم في حال عدم توفير بديل فوراً.
                      </Alert>

                      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#fff5f5' }}>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">إجمالي الخسارة المتوقعة</Typography>
                            <Typography variant="h6" fontWeight="bold" color="error.dark">
                              ${affectedPackages.reduce((sum, p) => sum + (p.totalPrice || 0), 0).toLocaleString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">متوسط الليالي المتأثرة</Typography>
                            <Typography variant="h6" fontWeight="bold" color="text.primary">
                              {Math.round(affectedPackages.reduce((sum, p) => sum + (p.numberOfNights || 0), 0) / affectedPackages.length)} ليالي
                            </Typography>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Stack>
                  ) : (
                    <Alert severity="success" icon={<SuccessIcon />} sx={{ borderRadius: 2, mt: 2 }}>
                      <AlertTitle fontWeight="bold">النظام آمن!</AlertTitle>
                      لا توجد باقات نشطة مرتبطة بهذا الفندق حالياً. لا يوجد خطر تشغيلي.
                    </Alert>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* القسم الأيسر: محرك اقتراح البدائل وتطبيق التعديل الشامل */}
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingIcon color="success" /> خطوة 2: محرك التوصيات والبدائل الذكية
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                يقوم النظام بالبحث التلقائي عن فنادق بديلة مكافئة تقع في نفس المدينة ولها تقييم نجوم متقارب لضمان رضا المعتمر.
              </Typography>

              {!selectedAffectedHotelId ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, color: 'text.secondary', gap: 1 }}>
                  <InfoIcon sx={{ fontSize: 48, color: 'action.active' }} />
                  <Typography variant="body1">الرجاء اختيار الفندق المتأثر أولاً لعرض التوصيات والبدائل</Typography>
                </Box>
              ) : affectedPackages.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, color: 'success.main', gap: 1 }}>
                  <SuccessIcon sx={{ fontSize: 48 }} />
                  <Typography variant="body1" fontWeight="bold">لا توجد باقات متضررة تحتاج لمعالجة حالياً</Typography>
                </Box>
              ) : recommendedHotels.length === 0 ? (
                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                  لم يتم العثور على فنادق بديلة مسجلة في نفس المدينة حالياً. يرجى إضافة فندق جديد أولاً في نفس المدينة لإتمام عملية الإنقاذ.
                </Alert>
              ) : (
                <Stack spacing={3}>
                  <TextField
                    select
                    fullWidth
                    label="الفندق البديل المقترح"
                    value={selectedReplacementHotelId}
                    onChange={(e) => setSelectedReplacementHotelId(e.target.value)}
                    helperText="تم ترتيب الفنادق تلقائياً بالأقرب لتصنيف الفندق الأساسي"
                  >
                    {recommendedHotels.map(h => (
                      <MenuItem key={h.id} value={h.id}>
                        {h.name} - {h.cityName} ({h.starsRating} نجوم) - ${h.pricePerNight || 0}/ليلة
                      </MenuItem>
                    ))}
                  </TextField>

                  {/* مقارنة سريعة بين الفندقين */}
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#f1f8e9' }}>
                    <Typography variant="subtitle2" fontWeight="bold" color="success.dark" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SwapIcon fontSize="small" /> موازنة الترقية التشغيلية والأسعار:
                    </Typography>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                      <Grid item xs={6} sx={{ borderLeft: '1px solid #ddd' }}>
                        <Typography variant="caption" color="text.secondary">الفندق المتعثر الحالي:</Typography>
                        <Typography variant="body1" fontWeight="bold" color="error.main">
                          {hotels.find(h => h.id === selectedAffectedHotelId)?.name}
                        </Typography>
                        <Typography variant="caption" display="block">
                          النجوم: {hotels.find(h => h.id === selectedAffectedHotelId)?.starsRating} ★ | السعر: ${hotels.find(h => h.id === selectedAffectedHotelId)?.pricePerNight}/ليلة
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ pr: 2 }}>
                        <Typography variant="caption" color="text.secondary">الفندق البديل المقترح:</Typography>
                        <Typography variant="body1" fontWeight="bold" color="success.main">
                          {hotels.find(h => h.id === selectedReplacementHotelId)?.name}
                        </Typography>
                        <Typography variant="caption" display="block">
                          النجوم: {hotels.find(h => h.id === selectedReplacementHotelId)?.starsRating} ★ | السعر: ${hotels.find(h => h.id === selectedReplacementHotelId)?.pricePerNight}/ليلة
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>

                  {/* زر المعالجة الجماعية للباقات دفعة واحدة */}
                  <Button
                    variant="contained"
                    color="success"
                    size="large"
                    onClick={handleApplyResolution}
                    disabled={isResolving}
                    startIcon={isResolving ? <CircularProgress size={20} color="inherit" /> : <SwapIcon />}
                    sx={{ py: 1.5, borderRadius: 2, fontWeight: 'bold', fontSize: '1.1rem' }}
                  >
                    {isResolving ? "جاري ترحيل الباقات وتطبيق البدائل..." : "تطبيق البديل وإنقاذ الرحلات المتأثرة فوراً"}
                  </Button>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* القسم السفلي: قائمة الباقات المتأثرة بالأزمة حالياً لمراجعتها تفصيلياً */}
        {selectedAffectedHotelId && affectedPackages.length > 0 && (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold">
                    الباقات المتضررة التي سيتم تعديلها تلقائياً ({affectedPackages.length})
                  </Typography>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead sx={{ backgroundColor: '#fff5f5' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold', color: 'error.main' }}>اسم الباقة</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>الفندق الحالي (المتضرر)</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>الخدمات الإضافية</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>عدد الليالي</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>وسيلة النقل</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>سعر الباقة</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {affectedPackages.map((pkg) => (
                        <TableRow key={pkg.id} hover>
                          <TableCell sx={{ fontWeight: 'bold' }}>{pkg.name}</TableCell>
                          <TableCell>{pkg.hotelName}</TableCell>
                          <TableCell sx={{ color: 'text.secondary', maxWidth: 220 }}>{pkg.extraServices || "لا يوجد"}</TableCell>
                          <TableCell>
                            <Chip label={`${pkg.numberOfNights} ليلة`} size="small" />
                          </TableCell>
                          <TableCell>{pkg.transportType}</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: 'error.main' }}>${pkg.totalPrice}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

      </Grid>
    </Box>
  );
};

export default Resolution;