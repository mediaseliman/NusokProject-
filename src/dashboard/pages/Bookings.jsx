/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
import "./Bookings.css";
import {
  Box, Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, TextField, CircularProgress, Tooltip, Button, Stack
} from "@mui/material";
import {
  Search as SearchIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  DoneAll as CompleteIcon,
  Payments as PaidIcon,
  Download as DownloadIcon,
  ListAlt as AllIcon
} from "@mui/icons-material";
import Swal from "sweetalert2";
import * as XLSX from "xlsx"; 

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  // حالة برمجية لمتابعة التصفية السريعة النشطة حالياً (الافتراضي: الكل)
  const [activeFilter, setActiveFilter] = useState("All");
  
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://umrahbooking.runasp.net/api/Dashboard/DashbordBookings/GetBookings",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("خطأ أثناء الجلب:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);
 

  const handleAction = async (id, actionType) => {
    const token = localStorage.getItem("token");
    const booking = bookings.find(b => b.id === id);
    
    if (!booking) {
      return Swal.fire("خطأ", "لم يتم العثور على بيانات الحجز.", "error");
    }

    if (actionType === 'confirm' && booking.status !== 'Pending') {
      return Swal.fire("إجراء غير ممكن", "يمكن فقط تأكيد الحجوزات التي في حالة 'قيد الانتظار'.", "info");
    }

    if (actionType === 'cancel') {
      if (booking.status === 'Completed') {
        return Swal.fire("إجراء غير ممكن", "لا يمكن إلغاء حجز قد اكتمل بالفعل.", "warning");
      }
      if (booking.paymentStatus === 'Paid') {
        return Swal.fire("فشل الإلغاء", "لا يمكن إلغاء حجز مدفوع. يجب استرداد المبلغ أولاً أو مراجعة الإدارة.", "error");
      }
    }

    if (actionType === 'markPaid') {
      if (booking.status === 'Pending') {
        return Swal.fire("تنبيه", "يجب تأكيد الحجز أولاً قبل تحويله إلى حالة 'مدفوع'.", "warning");
      }
      if (booking.status === 'Cancelled') {
        return Swal.fire("فشل الدفع", "لا يمكن الدفع لحجز ملغى.", "error");
      }
      if (booking.paymentStatus === 'Paid') {
        return Swal.fire("تنبيه", "هذا الحجز مدفوع بالفعل.", "info");
      }
    }

    const endpoints = {
      confirm: `http://umrahbooking.runasp.net/api/Dashboard/DashbordBookings/ConfirmBooking/${id}/confirm`,
      cancel: `http://umrahbooking.runasp.net/api/Dashboard/DashbordBookings/CancelBooking/${id}/Cancel`,
      markPaid: `http://umrahbooking.runasp.net/api/Dashboard/DashbordBookings/PaidBookings/${id}/MarkAsPaid`,
      complete: `http://umrahbooking.runasp.net/api/Dashboard/DashbordBookings/CompleteBooking/${id}/complete`,
    };

    const labels = {
      confirm: "تأكيد الحجز",
      cancel: "إلغاء الحجز",
      markPaid: "تحويل حالة الدفع لمدفوع",
      complete: "إكمال الحجز",
    };

    const result = await Swal.fire({
      title: `هل أنت متأكد؟`,
      text: `سيتم ${labels[actionType]} الآن.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، استمر",
      cancelButtonText: "تراجع",
      confirmButtonColor: actionType === 'cancel' ? '#d33' : '#3085d6'
    });

    if (result.isConfirmed) {
      try {
        await axios.put(endpoints[actionType], {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Swal.fire("تم بنجاح", `تمت عملية ${labels[actionType]} بنجاح`, "success");
        fetchBookings();
      } catch (error) {
        const errorDetail = error.response?.data?.message ||"فشلت العملية، تأكد من حالة الدفع ";
        Swal.fire("فشل الإجراء", errorDetail, "error");
      }
    }
  };

  const getStatusChip = (status) => {
    const config = {
      Pending: { color: "#fff3cd", text: "#856404", label: "قيد الانتظار" },
      Confirmed: { color: "#d1e7dd", text: "#0f5132", label: "مؤكد" },
      Cancelled: { color: "#f8d7da", text: "#842029", label: "ملغى" },
      Completed: { color: "#cfe2ff", text: "#084298", label: "مكتمل" },
    };
    const c = config[status] || config.Pending;
    return <Chip label={c.label} size="small" sx={{ backgroundColor: c.color, color: c.text }} />;
  };

  const getCountByStatus = (status) => {
    if (status === "All") return bookings.length;
    return bookings.filter(b => b.status === status).length;
  };

  // الفلترة الذكية المزدوجة (تجمع بين البحث المكتوب والكبسة السريعة المختارة)
  // تم توسيع البحث ليشمل رقم الهاتف، الجنسية، اسم الدولة، ورقم الجواز
  const filteredBookings = bookings.filter(b => {
  
    const fullName = `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.toLowerCase();
    const type = (b.bookingType || '').toLowerCase();
    const nationality = (b.user?.nationality || '').toLowerCase();
    const phone = (b.user?.phone || '').toLowerCase();
    const passport = (b.user?.passportNumber || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    
    const matchesSearch = 
      fullName.includes(search) || 
      type.includes(search) || 
      nationality.includes(search) ||
      phone.includes(search) ||
      passport.includes(search);

    const matchesFilter = activeFilter === "All" || b.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const handleExportExcel = () => {
    if (filteredBookings.length === 0) {
      return Swal.fire("تنبيه", "لا توجد بيانات متاحة للتصدير حالياً.", "info");
    }

    const dataToExcel = filteredBookings.map((booking) => {
      const statusLabels = { Pending: "قيد الانتظار", Confirmed: "مؤكد", Cancelled: "ملغى", Completed: "مكتمل" };
      
      return {
        "رقم الحجز": booking.id,
        "اسم العميل": `${booking.user?.firstName || ""} ${booking.user?.lastName || ""}`,
        "الجنسية": booking.user?.nationality || "غير محدد",
        "جواز السفر": booking.user?.passportNumber || "غير محدد",
        "تاريخ انتهاء الجواز": booking.user?.passportExpiryDate ? new Date(booking.user.passportExpiryDate).toLocaleDateString('ar-EG') : "غير محدد",
        "الدولة": booking.user?.city?.country?.name || "غير محدد",
        "المدينة": booking.user?.city?.name || "غير محدد",
        "رقم الهاتف": booking.user?.phone || "",
        "نوع الحجز": booking.bookingType === "Package" ? "برنامج (Package)" : booking.bookingType,
        "تاريخ الحجز": new Date(booking.bookingDate).toLocaleDateString('ar-EG'),
        "أفراد العائلة": booking.familyMembers || 0,
        "المبلغ الإجمالي": `${booking.totalAmount.toLocaleString()} دولار`,
        "حالة الدفع": booking.paymentStatus === "Paid" ? "مدفوع" : "غير مدفوع",
        "حالة الحجز": statusLabels[booking.status] || booking.status
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "الحجوزات الفعالة");

    worksheet["!dir"] = "rtl";

    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `تقرير_الحجوزات_${today}.xlsx`);
    
    Swal.fire("تم التصدير", "تم توليد ملف Excel وبدء التحميل تلقائياً.", "success");
  };

  return (
    <Box className="bookings-container">
      <Box className="bookings-header" sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box className="bookings-title-group">
          <Typography variant="h4" className="bookings-title">إدارة الحجوزات</Typography>
          <Typography variant="body2" className="bookings-subtitle">عرض الحجوزات المباشرة من النظام</Typography>
        </Box>

        {!loading && (
          <Button
            variant="contained"
            color="success"
            startIcon={<DownloadIcon />}
            onClick={handleExportExcel}
            sx={{
              borderRadius: 2,
              fontWeight: "bold",
              px: 3,
              py: 1,
              boxShadow: "0 4px 12px rgba(46, 125, 50, 0.2)",
              background: "linear-gradient(45deg, #2e7d32 0%, #388e3c 100%)",
              '&:hover': { background: "linear-gradient(45deg, #1b5e20 0%, #2e7d32 100%)" }
            }}
          >
            تصدير لقائمة Excel
          </Button>
        )}
      </Box>

      <Card className="bookings-card">
        <CardContent>
          <TextField
            fullWidth
            placeholder="ابحث باسم العميل، نوع الحجز، الجنسية، رقم الهاتف أو جواز السفر..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon className="bookings-search-icon" /> }}
            sx={{ mb: 3 }}
          />

          {/* قسم الكبسات السريعة للفلترة اللحظية (Quick Filter Badges) */}
          {!loading && (
            <Stack 
              direction="row" 
              spacing={1} 
              sx={{ mb: 3, overflowX: 'auto', pb: 1, direction: 'rtl' }}
            >
              <Chip
                icon={<AllIcon />}
                label={`كل الحجوزات (${getCountByStatus("All")})`}
                clickable
                variant={activeFilter === "All" ? "filled" : "outlined"}
                color="primary"
                onClick={() => setActiveFilter("All")}
                sx={{ fontWeight: 'bold', p: 0.5 ,  }}
              />
              <Chip
                label={`قيد الانتظار (${getCountByStatus("Pending")})`}
                clickable
                variant={activeFilter === "Pending" ? "filled" : "outlined"}
                sx={{ 
                  fontWeight: 'bold', 
                  p: 0.5,
                  backgroundColor: activeFilter === "Pending" ? "#ff9800" : "transparent",
                  color: activeFilter === "Pending" ? "#fff" : "#856404",
                  borderColor: "#ff9800",
                  '&:hover': { backgroundColor: "#fb8c00", color: "#fff" }
                }}
                onClick={() => setActiveFilter("Pending")}
              />
              <Chip
                label={`المؤكدة (${getCountByStatus("Confirmed")})`}
                clickable
                variant={activeFilter === "Confirmed" ? "filled" : "outlined"}
                sx={{ 
                  fontWeight: 'bold', 
                  p: 0.5,
                  backgroundColor: activeFilter === "Confirmed" ? "#2e7d32" : "transparent",
                  color: activeFilter === "Confirmed" ? "#fff" : "#0f5132",
                  borderColor: "#2e7d32",
                  '&:hover': { backgroundColor: "#1b5e20", color: "#fff" }
                }}
                onClick={() => setActiveFilter("Confirmed")}
              />
              <Chip
                label={`المكتملة (${getCountByStatus("Completed")})`}
                clickable
                variant={activeFilter === "Completed" ? "filled" : "outlined"}
                sx={{ 
                  fontWeight: 'bold', 
                  p: 0.5,
                  backgroundColor: activeFilter === "Completed" ? "#0288d1" : "transparent",
                  color: activeFilter === "Completed" ? "#fff" : "#084298",
                  borderColor: "#0288d1",
                  '&:hover': { backgroundColor: "#01579b", color: "#fff" }
                }}
                onClick={() => setActiveFilter("Completed")}
              />
              <Chip
                label={`الملغاة (${getCountByStatus("Cancelled")})`}
                clickable
                variant={activeFilter === "Cancelled" ? "filled" : "outlined"}
                sx={{ 
                  fontWeight: 'bold', 
                  p: 0.5,
                  backgroundColor: activeFilter === "Cancelled" ? "#d32f2f" : "transparent",
                  color: activeFilter === "Cancelled" ? "#fff" : "#842029",
                  borderColor: "#d32f2f",
                  '&:hover': { backgroundColor: "#c62828", color: "#fff" }
                }}
                onClick={() => setActiveFilter("Cancelled")}
              />
            </Stack>
          )}

          {loading ? (
            <Box display="flex" justifyContent="center" p={5}><CircularProgress /></Box>
          ) : (
            <TableContainer>
              <Table className="bookings-table">
                <TableHead>
                  <TableRow>
                   
                    <TableCell>العميل</TableCell>
                    <TableCell>الجنسية وبيانات الجواز</TableCell>
                   
                    <TableCell>رقم الهاتف</TableCell>
                    <TableCell>نوع الحجز</TableCell>
                    <TableCell>تاريخ الحجز</TableCell>
                    <TableCell>المرافقين</TableCell>
                    <TableCell>المبلغ الإجمالي</TableCell>
                    <TableCell>حالة الدفع</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell>الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredBookings.map((booking) => (    
                    
                    <TableRow key={booking.id} hover id={`booking-row-${booking.id}`} // تمييز السطر بالـ id الخاص بالحجز
         
 >
                      

                      {/* العميل */}
                      <TableCell>
                        <Typography fontWeight={600}>
                          {booking.user?.firstName} {booking.user?.lastName}
                        </Typography>
                      </TableCell>

                      {/* الجنسية ورقم الجواز مع تاريخ الانتهاء */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {booking.user?.nationality || "غير محدد"}
                        </Typography>
                        {booking.user?.passportNumber && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            جواز: {booking.user.passportNumber} (ينتهي: {booking.user.passportExpiryDate ? new Date(booking.user.passportExpiryDate).toLocaleDateString('ar-EG') : 'غير محدد'})
                          </Typography>
                        )}
                      </TableCell>

                      
                      
                      {/* رقم الهاتف */}
                      <TableCell>{booking.user?.phone}</TableCell>

                      {/* نوع الحجز */}
                      <TableCell>
                        <Chip 
                          label={booking.bookingType} 
                          variant="outlined" 
                          size="small" 
                          color={booking.bookingType === "Package" ? "primary" : "secondary"}
                        />
                      </TableCell>

                      {/* تاريخ الحجز */}
                      <TableCell>
                        {new Date(booking.bookingDate).toLocaleDateString('ar-EG')}
                      </TableCell>

                      {/* أفراد العائلة */}
                      <TableCell>{booking.familyMembers}</TableCell>

                      {/* المبلغ الإجمالي */}
                      <TableCell>{booking.totalAmount.toLocaleString()} دولار</TableCell>

                      {/* حالة الدفع */}
                      <TableCell>
                        <Typography variant="body2" sx={{ color: booking.paymentStatus === "Paid" ? "#2e7d32" : "#d32f2f", fontWeight: 'bold' }}>
                          {booking.paymentStatus === "Paid" ? "مدفوع" : "غير مدفوع"}
                        </Typography>
                      </TableCell>

                      {/* حالة الحجز */}
                      <TableCell>{getStatusChip(booking.status)}</TableCell>

                      {/* الإجراءات */}
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          
                          {/* تأكيد الحجز */}
                          {booking.status === "Pending" && (
                            <Tooltip title="تأكيد الحجز">
                              <IconButton size="small" sx={{ color: '#2e7d32' }} onClick={() => handleAction(booking.id, 'confirm')}>
                                <ConfirmIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                          {/* إكمال الحجز */}
                          {booking.status === "Confirmed" && (
                            <Tooltip title="إكمال الحجز">
                              <IconButton size="small" color="primary" onClick={() => handleAction(booking.id, 'complete')}>
                                <CompleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                          {/* زر الدفع */}
                          {booking.paymentStatus === "Unpaid" && booking.status !== "Cancelled" && (
                            <Tooltip title="تحويل لمدفوع">
                              <IconButton size="small" sx={{ color: '#ff9800' }} onClick={() => handleAction(booking.id, 'markPaid')}>
                                <PaidIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                          {/* إلغاء الحجز */}
                          {booking.status !== "Cancelled" && booking.status !== "Completed" && (
                            <Tooltip title="إلغاء الحجز">
                              <IconButton size="small" color="error" onClick={() => handleAction(booking.id, 'cancel')}>
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredBookings.length === 0 && (
                <Box sx={{ textAlign: 'center', p: 5 }}>
                  <Typography color="text.secondary">لا توجد حجوزات تطابق خيارات الفلترة المحددة</Typography>
                </Box>
              )}
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Bookings;