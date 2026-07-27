/** @format */
import { useState, useEffect } from "react";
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
import {
  Notifications as NotificationsIcon,
  NotificationsActive as ActiveIcon,
  Drafts as ReadIcon
} from "@mui/icons-material";
import axios from "axios";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);

  // جلب الإشعارات
  const fetchNotifications = async (isInitialCall = false) => {
    try {
      if (isInitialCall) setLoading(true);

      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://umrahbooking.runasp.net/api/Notifications/GetAdminNotifications",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (Array.isArray(response.data)) {
        setNotifications(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.error("خطأ في جلب الإشعارات:", error);
    } finally {
      if (isInitialCall) setLoading(false);
    }
  };

  // التبديل إلى "مقروء" عند الضغط على إشعار معين
  const handleMarkAsRead = async (notificationItem) => {
    // 1. القيد المحلي لتسريع الاستجابة بصرياً للمستخدم (Optimistic UI Update)
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationItem.id ? { ...item, isRead: true } : item
      )
    );

    // 2. إرسال الطلب إلى الـ API إذا لم يكن مقروءاً بالفعل
    if (!notificationItem.isRead && notificationItem.id) {
      try {
        const token = localStorage.getItem("token");
        await axios.post(
          `http://umrahbooking.runasp.net/api/Notifications/MarkAsRead/${notificationItem.id}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
      } catch (error) {
        console.error("خطأ في تحديث حالة الإشعار:", error);
        // إعادة الجلب لضمان مطابقة البيانات مع السيرفر في حال حدث خطأ
        fetchNotifications(false);
      }
    }

    handleClose();
  };

  useEffect(() => {
    fetchNotifications(true);

    // Polling كل 5 ثوانٍ
    const intervalId = setInterval(() => {
      fetchNotifications(false);
    }, 5000);

    return () => clearInterval(intervalId);
  }, []);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  
  // حساب عدد الإشعارات غير المقروءة فقط للشارة (Badge)
  const unreadCount = notifications.filter((item) => !item.isRead).length;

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
            {notifications.map((item, index) => (
              <ListItem
                key={item.id || index}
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
                      {item.title || item.message || "إشعار جديد"}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      {item.details || item.body || item.createdDate || ""}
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