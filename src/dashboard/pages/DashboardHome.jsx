/** @format */
import { useState, useEffect } from "react";
import "./DashboardHome.css";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip
} from "@mui/material";
import {
  Event as BookingIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  DoneAll as CompleteIcon,
  AttachMoney as MoneyIcon,
  People as UsersIcon,
  Hotel as HotelIcon,
  Inventory as PackageIcon,
  PieChart as PieIcon,
  Dns as SystemIcon,
  TrendingUp as EfficiencyIcon,
  MenuBook as ShariaIcon, 
  VerifiedUser as VerifiedIcon 
} from "@mui/icons-material";
import axios from "axios";
import { FlightTakeoff as TripIcon } from "@mui/icons-material";

// مكون المخطط المساحي الشهري - تم تعديل المفاتيح لتطابق الـ API تماماً
const AnalyticsChart = ({ data }) => {
  return (
    <Card className="table-card" style={{ marginBottom: "24px", padding: "20px", backgroundColor: "#f8f9f8" }}>
      <Typography variant="h6" className="table-title" style={{ marginBottom: "20px" }}>
        الإحصائيات الشهرية: الحجوزات والإيرادات
      </Typography>
      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2ab979" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2ab979" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2196f3" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2196f3" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ddd" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#4b5563", fontSize: 12, fontWeight: 500 }} />
            
            {/* المحور الأيسر مخصص لعدد الحجوزات */}
            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: "#2ab979", fontSize: 12 }} />
            
            {/* المحور الأيمن مخصص لإجمالي المبالغ */}
            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "#2196f3", fontSize: 12 }} />
            
            <Tooltip contentStyle={{ borderRadius: "8px", borderColor: "#e5e7eb", direction: "rtl", textAlign: "right" }} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
            
            {/* ⚡ هنا تم تعديل الـ dataKey ليتطابق مع البيانات الممررة والمطهرة من الـ API */}
            <Area yAxisId="left" type="monotone" dataKey="bookingsCount" name="عدد الحجوزات" stroke="#2ab979" strokeWidth={3} fillOpacity={1} fill="url(#colorBookings)" />
            <Area yAxisId="right" type="monotone" dataKey="totalAmount" name="إجمالي المبالغ ($)" stroke="#2196f3" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

// مكون المخطط الدائري (لحالات الحجوزات)
const BookingsPieChart = ({ stats }) => {
  const data = [
    { name: "قيد الانتظار", value: Number(stats.pendingdBooking || 0), color: "#ff9800" },
    { name: "مؤكدة", value: Number(stats.confirmBooking || 0), color: "#2e7d32" },
    { name: "مكتملة", value: Number(stats.completedBooking || 0), color: "#0288d1" },
    { name: "ملغاة", value: Number(stats.canclledBooking || 0), color: "#d32f2f" },
  ];
  return (
    <Card className="table-card" style={{ marginBottom: "24px", padding: "20px", backgroundColor: "#f8f9f8" }}>
      <Typography variant="h6" className="table-title" style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
        <PieIcon style={{ color: "#406647" }} /> التحليل النسبي لتوزيع حالات الحجوزات
      </Typography>
      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data.filter(d => d.value > 0)} cx="50%" cy="45%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
            </Pie>
            <Tooltip formatter={(value) => [`${value} حجز`, "العدد"]} contentStyle={{ direction: "rtl", textAlign: "right", borderRadius: "8px" }} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};



const DashboardHome = () => {
  const [apiStats, setApiStats] = useState({
    confirmBooking: 0,
    canclledBooking: 0,
    completedBooking: 0,
    pendingdBooking: 0,
    totalBooking: 0,
    totalAmounts: 0,
    totalUser: 0,
    totalHotel: 0,
    totalPackage: 0,
    totalTrip: 0,
  });

  const [monthlyData, setMonthlyData] = useState([]);

  const calculateEfficiency = () => {
    if (!apiStats.totalUser || apiStats.totalUser === 0) return "0";
    const ratio = apiStats.totalBooking / apiStats.totalUser;
    return ratio.toFixed(1);
  };

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const statsRes = await axios.get(
          "http://umrahbooking.runasp.net/api/Dashboard/DashboardStatistics/GetStatistics",
          { headers }
        );
        setApiStats(statsRes.data);

        const chartRes = await axios.get(
          "http://umrahbooking.runasp.net/api/Dashboard/DashboardStatistics/GetMonthlyStats/monthly-stats",
          { headers }
        );

        // ⚡ المعالجة الدقيقة والمطابقة لـ Response الـ API المرسل من قِبلكِ
        if (chartRes.data && Array.isArray(chartRes.data)) {
          const formattedData = chartRes.data.map(item => ({
            // ربط حقل اسم الشهر الهجري للمحور الأفقي XAxis
            name: item.hijriMonthName || "غير محدد",
            
            // تحويل القيم إلى أرقام صريحة وبنفس مسميات حقول الـ API تماماً
            bookingsCount: Number(item.bookingsCount || 0),
            totalAmount: Number(item.totalAmount || 0)
          }));
          
          setMonthlyData(formattedData);
        }

      } catch (error) {
        console.error("خطأ في جلب أو معالجة البيانات للمخطط البياني:", error);
      }
    };

    fetchAllData();
  }, []);

  return (
    <Box className="dashboard-container">
      {/* Page Header */}
      <Box className="page-header">
        <Typography variant="h4" className="page-title" gutterBottom>
          نظرة عامة على لوحة التحكم
        </Typography>
        <Typography variant="body2" className="page-subtitle">
          تابع حجوزاتك وإيراداتك ومواردك لمحة سريعة
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} className="stats-grid">
        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-total"><BookingIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي الحجوزات</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.totalBooking}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar" style={{ backgroundColor: "#fff3cd", color: "#856404" }}><BookingIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">حجوزات معلقة</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.pendingdBooking}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-confirmed"><ConfirmIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">المؤكدة</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.confirmBooking}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-canceled"><CancelIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">الملغاة</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.canclledBooking}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar" style={{ backgroundColor: "#e0e7ff", color: "#4338ca" }}><TripIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي الرحلات</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.totalTrip}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-completed"><CompleteIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">المكتملة</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.completedBooking}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-revenue"><MoneyIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي الإيرادات</Typography>
                  <Typography variant="h5" className="stat-value">${apiStats.totalAmounts?.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-users"><UsersIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي المستخدمين</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.totalUser}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card" style={{ borderLeft: "4px solid #6366f1" }}>
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar" style={{ backgroundColor: "#e0f2fe", color: "#0369a1" }}>
                  <EfficiencyIcon />
                </Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label" style={{ fontWeight: "600" }}>
                    معدل فاعلية الأعضاء
                  </Typography>
                  <Typography variant="h5" className="stat-value" style={{ fontSize: "1.2rem", marginTop: "4px" }}>
                    {calculateEfficiency()} حجز / مستخدم
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-hotels"><HotelIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي الفنادق</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.totalHotel}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-content">
                <Avatar className="stat-avatar stat-avatar-packages"><PackageIcon /></Avatar>
                <Box className="stat-info-box">
                  <Typography variant="body2" className="stat-label">إجمالي الباقات</Typography>
                  <Typography variant="h5" className="stat-value">{apiStats.totalPackage}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* المخططات التحليلية */}
      <AnalyticsChart data={monthlyData} />
      <BookingsPieChart stats={apiStats} />

     
    </Box>
  );
};

export default DashboardHome;