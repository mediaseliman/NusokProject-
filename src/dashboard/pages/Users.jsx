/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
import "./Users.css";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Avatar,
  CircularProgress,
  TablePagination, // استيراد مكون الترقيم
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);

  // حالات (States) الترقيم
  const [page, setPage] = useState(0); // الصفحة الحالية (تبدأ من 0)
  const [rowsPerPage, setRowsPerPage] = useState(5); // عدد الأسطر في الصفحة الواحدة

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");

      if (!token) {
        setError("لا يوجد توكن، يرجى تسجيل الدخول.");
        setLoading(false);
        return;
      }

      const response = await axios.get("http://umrahbooking.runasp.net/api/Dashboard/DashbordUsers/GetUsers", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      setUsers(response.data);
    } catch (err) {
      console.error("Error fetching users:", err);
      if (err.response?.status === 401) {
        setError("غير مصرح لك بالوصول (401). تأكد من صحة التوكن.");
      } else {
        setError("حدث خطأ أثناء جلب البيانات من السيرفر.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // تصفية المستخدمين بناءً على البحث
  const filteredUsers = users.filter((u) =>
    `${u.firstName} ${u.lastName}`.includes(searchTerm) ||
    u.phone?.includes(searchTerm) ||
    u.userCategory?.includes(searchTerm) ||
    u.passportNumber?.includes(searchTerm) ||
    u.nationality?.includes(searchTerm)
  );

  // دالة التعامل مع تغيير الصفحة
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // دالة التعامل مع تغيير عدد الأسطر في الصفحة
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // إعادة التوجيه للصفحة الأولى عند تغيير العدد
  };

  // دالة مساعدة لتنسيق التاريخ بشكل مقروء (YYYY-MM-DD)
  const formatDate = (dateString) => {
    if (!dateString) return "لا يوجد";
    return new Date(dateString).toLocaleDateString("en-CA");
  };

  return (
    <Box className="users-container" sx={{ p: 3 }}>
      <Box className="users-header" sx={{ mb: 3 }}>
        <Box className="users-title-group">
          <Typography variant="h4" className="users-title" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            إدارة المستخدمين
          </Typography>
          <Typography variant="body2" className="users-subtitle" color="textSecondary">
         عرض بيانات المستخدمين المسجلين  </Typography>
        </Box>
      </Box>

      <Card className="users-card">
        <CardContent>
          <TextField
            fullWidth
            placeholder="ابحث بالاسم أو الهاتف أو الفئة أو الجواز..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0); // إعادة التعيين للصفحة الأولى عند البحث المباشر
            }}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: "gray", mr: 1 }} />,
            }}
          />

          {error && (
            <Typography color="error" sx={{ mb: 2, textAlign: "center" }}>
              {error}
            </Typography>
          )}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer component={Paper} className="users-table-container">
                <Table className="users-table">
                  <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableRow>
                      <TableCell className="users-table-cell-header">الاسم الأول</TableCell>
                      <TableCell className="users-table-cell-header">اسم العائلة</TableCell>
                      <TableCell className="users-table-cell-header">رقم الهاتف</TableCell>
                      <TableCell className="users-table-cell-header">الفئة</TableCell>
                      <TableCell className="users-table-cell-header">رقم الجواز</TableCell>
                      <TableCell className="users-table-cell-header">انتهاء الجواز</TableCell>
                      <TableCell className="users-table-cell-header">الجنسية</TableCell>
                      <TableCell className="users-table-cell-header">تاريخ الميلاد</TableCell>
                      <TableCell className="users-table-cell-header">الجنس</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.length > 0 ? (
                      // استخدام slice لعرض مستخدمي الصفحة الحالية فقط
                      filteredUsers
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((user) => (
                          <TableRow key={user.id} hover>
                            <TableCell>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                <Avatar sx={{ bgcolor: "#3f51b5" }}>
                                  {user.firstName?.charAt(0)}
                                </Avatar>
                                <Typography fontWeight={600}>
                                  {user.firstName}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>{user.lastName}</TableCell>
                            <TableCell>{user.phone || "لا يوجد"}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: "#1976d2", fontWeight: "bold" }}>
                                {user.userCategory || "لا يوجد"}
                              </Typography>
                            </TableCell>
                            <TableCell>{user.passportNumber || "لا يوجد"}</TableCell>
                            <TableCell>{formatDate(user.passportExpiryDate)}</TableCell>
                            <TableCell>{user.nationality || "لا يوجد"}</TableCell>
                            <TableCell>{formatDate(user.dateOfBirth)}</TableCell>
                            <TableCell>{user.gender || "لا يوجد"}</TableCell>
                          </TableRow>
                        ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                          لا توجد بيانات متاحة
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* أداة ترقيم الصفحات أسفل الجدول */}
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]} // الخيارات المتاحة للمستخدم
                component="div"
                count={filteredUsers.length} // إجمالي عدد العناصر المفلترة
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="عدد الأسطر في الصفحة:" // نص عربي مخصص
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} من ${count}`} // تنسيق العرض بالعربي
                sx={{ direction: "rtl" }} // لدعم العرض من اليمين إلى اليسار بشكل صحيح
              />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Users;