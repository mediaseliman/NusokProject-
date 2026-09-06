/** @format */
import { useState, useEffect, useCallback } from "react";
import {
  IconButton,
  Badge,
  Menu,
  Typography,
  Box,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Tooltip
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  Notifications as NotificationsIcon,
  NotificationsActive as ActiveIcon,
  Drafts as ReadIcon
} from "@mui/icons-material";
import axios from "axios";
import Swal from "sweetalert2";

const NotificationBell = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);

  const BASE_URL = "http://umrahbooking.runasp.net/api/Notifications";

  // دالة تحويل الحالة إلى مقروء والتوجيه لسطر الحجز
  const handleMarkAsRead = async (notificationItem) => {
    // 1. تحديث الحالة محلياً
    setNotifications((prevNotifications) =>
      prevNotifications.map((item) =>
        item.id === notificationItem.id ? { ...item, isRead: true } : item
      )
    );

    // 2. تحديث الحالة عبر الـ API
    if (!notificationItem.isRead && notificationItem.id) {
      try {
        const token = localStorage.getItem("token");
        await axios.put(
          `${BASE_URL}/MarkAsRead/${notificationItem.id}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.error("خطأ في تحديث حالة الإشعار:", error);
        fetchNotifications(false);
      }
    }

    handleClose();

    // 3. تحديد ID الحجز للتوجيه
    const message = notificationItem.message || "";
    // تأكد أن السيرفر يرسل معرف الحجز باسم bookingId أو targetId أو entityId
    const bookingId =
      notificationItem.bookingId ||
      notificationItem.targetId ||
      notificationItem.entityId;

    if (message.includes("تقييم")) {
      navigate("/dashboard/reviews");
    } else {
      // التوجيه لصفحة الحجوزات وتمرير الـ ID لتظليل السطر المطلوب
      navigate("dashboard/bookings", {
      state: { singleBookingId: bookingId },
    });
    }
  };

  // إظهار تنبيه عصري بـ Swal عند وصول إشعار جديد
  const showSwalNotification = (notificationItem) => {
    Swal.fire({
      toast: true,
      position: "bottom-start",
      icon: "info",
      title: "إشعار جديد 🔔",
      text: notificationItem.message || "لديك حجز جديد",
      showConfirmButton: true,
      confirmButtonText: "عرض الحجز",
      confirmButtonColor: "#10b981",
      showCloseButton: true,
      timer: 8000,
      timerProgressBar: true,
      customClass: {
        popup: "swal2-rtl-popup"
      }
    }).then((result) => {
      if (result.isConfirmed) {
      // التوجيه لصفحة الحجوزات وتمرير singleBookingId فقط
      navigate("dashboard/bookings", {
        state: { singleBookingId: notificationItem.bookingId },
      });
    }
    });
  };

  // جلب الإشعارات
  const fetchNotifications = useCallback(async (isInitialCall = false) => {
    try {
      if (isInitialCall) setLoading(true);

      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/GetAdminNotifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let newData = [];
      if (Array.isArray(response.data)) {
        newData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        newData = response.data.data;
      }

      setNotifications((prevNotifications) => {
        if (!isInitialCall && prevNotifications.length > 0) {
          const prevIds = new Set(prevNotifications.map((item) => item.id));
          const newItems = newData.filter(
            (item) => !item.isRead && !prevIds.has(item.id)
          );

          if (newItems.length > 0) {
            showSwalNotification(newItems[0]);
          }
        }
        return newData;
      });
    } catch (error) {
      console.error("خطأ في جلب الإشعارات:", error);
    } finally {
      if (isInitialCall) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(true);

    const intervalId = setInterval(() => {
      fetchNotifications(false);
    }, 10000);

    return () => clearInterval(intervalId);
  }, [fetchNotifications]);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const open = Boolean(anchorEl);
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("ar-EG", {
      dateStyle: "short",
      timeStyle: "short"
    });
  };

  return (
    <Box>
      <Tooltip title="الإشعارات">
        <IconButton
          onClick={handleClick}
          size="large"
          sx={{
            color: "#475569",
            "&:hover": { backgroundColor: "#f1f5f9" }
          }}
        >
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon sx={{ color: "#334155" }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 4,
          style: {
            maxHeight: 420,
            width: "350px",
            direction: "rtl",
            borderRadius: "12px",
            marginTop: "10px"
          }
        }}
        transformOrigin={{ horizontal: "left", vertical: "top" }}
        anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
      >
        <Box
          sx={{
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            الإشعارات
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {unreadCount > 0 ? `${unreadCount} غير مقروء` : "الكل مقروء"}
          </Typography>
        </Box>

        <Divider />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
            <CircularProgress size={24} />
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ padding: "24px", textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              لا توجد إشعارات حالياً
            </Typography>
          </Box>
        ) : (
          <List sx={{ width: "100%", padding: 0 }}>
            {notifications.map((item) => (
              <ListItem
                key={item.id}
                button
                onClick={() => handleMarkAsRead(item)}
                sx={{
                  backgroundColor: item.isRead ? "transparent" : "#f0fdf4",
                  borderBottom: "1px solid #f1f5f9",
                  "&:hover": { backgroundColor: "#f8fafc" },
                  transition: "background-color 0.2s"
                }}
              >
                <ListItemIcon sx={{ minWidth: "36px" }}>
                  {item.isRead ? (
                    <ReadIcon style={{ color: "#94a3b8", fontSize: "20px" }} />
                  ) : (
                    <ActiveIcon style={{ color: "#10b981", fontSize: "20px" }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      variant="body2"
                      fontWeight={item.isRead ? "normal" : "bold"}
                      color={item.isRead ? "text.secondary" : "text.primary"}
                    >
                      {item.message || "إشعار جديد"}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{ marginTop: "4px" }}
                    >
                      {formatDate(item.createdAt)}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Menu>
    </Box>
  );
};

export default NotificationBell;