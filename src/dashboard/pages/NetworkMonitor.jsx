/** @format */

import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Slider,
  LinearProgress,
  Badge,
  Alert,
} from "@mui/material";
import {
  Dns as ServerIcon,
  Router as RouterIcon,
} from "@mui/icons-material";

const NetworkMonitor = () => {
  const [trafficLoad, setTrafficLoad] = useState(40); 
  const [server1Up, setServer1Up] = useState(true);
  const [server2Up, setServer2Up] = useState(true);
  const [server3Up, setServer3Up] = useState(true);

  const [metrics, setMetrics] = useState({
    s1Cpu: 0,
    s2Cpu: 0,
    s3Cpu: 0,
    packetDrop: 0,
    activeConnections: 0,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const activeServersCount = [server1Up, server2Up, server3Up].filter(Boolean).length;
      
      if (activeServersCount === 0) {
        setMetrics({
          s1Cpu: 0,
          s2Cpu: 0,
          s3Cpu: 0,
          packetDrop: trafficLoad > 0 ? 100 : 0,
          activeConnections: 0,
        });
        return;
      }

      const sharePerServer = trafficLoad / activeServersCount;
      const jitter = () => Math.floor(Math.random() * 8) - 4;
      const potentialOverload = sharePerServer > 30 ? (sharePerServer - 30) * 3 : 0;

      // تم تصحيح الأسطر أدناه لاستخدام Math.floor ليعمل الكود بشكل صحيح
      setMetrics({
        s1Cpu: server1Up ? Math.min(Math.max(Math.floor(sharePerServer * 2.5 + jitter()), 0), 100) : 0,
        s2Cpu: server2Up ? Math.min(Math.max(Math.floor(sharePerServer * 2.5 + jitter()), 0), 100) : 0,
        s3Cpu: server3Up ? Math.min(Math.max(Math.floor(sharePerServer * 2.5 + jitter()), 0), 100) : 0,
        packetDrop: Math.min(Math.floor(potentialOverload), 100),
        activeConnections: Math.floor(trafficLoad * 15 + (Math.random() * 20)),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [trafficLoad, server1Up, server2Up, server3Up]);

  return (
    <Box sx={{ p: 3, direction: "rtl", bgcolor: "#f1f5f9", minHeight: "100vh" }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", color: "#0f172a" }}>
          شاشة مراقبة البنية التحتية وموازنة الأحمال (Load Balancer Engine)
        </Typography>
        <Typography variant="body2" color="textSecondary">
          محاكاة حية للطبقة السابعة (Layer 7 Routing) وآلية توزيع الحشود الرقمية أثناء ذروة موسم العمرة
        </Typography>
      </Box>

      <Card sx={{ mb: 4, borderLeft: "6px solid #3b82f6" }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
            🎛️ وحدة التحكم في الشبكة (مخصصة للجنة التحكيم)
          </Typography>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="body2" gutterBottom fontWeight="bold">
                محاكاة حجم طلبات حجز الباقات (Traffic Volume): {trafficLoad * 40} Req/sec
              </Typography>
              <Slider
                value={trafficLoad}
                onChange={(e, val) => setTrafficLoad(val)}
                min={0}
                max={100}
                color={trafficLoad > 75 ? "error" : "primary"}
              />
            </Grid>
            <Grid item xs={12} md={6} sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
              <Button 
                variant={server1Up ? "contained" : "outlined"} 
                color={server1Up ? "success" : "error"}
                onClick={() => setServer1Up(!server1Up)}
              >
                سيرفر مكة {server1Up ? "ON" : "OFF"}
              </Button>
              <Button 
                variant={server2Up ? "contained" : "outlined"} 
                color={server2Up ? "success" : "error"}
                onClick={() => setServer2Up(!server2Up)}
              >
                سيرفر المدينة {server2Up ? "ON" : "OFF"}
              </Button>
              <Button 
                variant={server3Up ? "contained" : "outlined"} 
                color={server3Up ? "success" : "error"}
                onClick={() => setServer3Up(!server3Up)}
              >
                سيرفر النسخ الاحتياطي {server3Up ? "ON" : "OFF"}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {metrics.packetDrop > 10 && (
        <Alert severity="warning" sx={{ mb: 4, borderRadius: 2 }}>
          شبه اختناق في الشبكة! معدل إسقاط الحزم وصل إلى <strong>{metrics.packetDrop}%</strong> بسبب خروج بعض السيرفرات عن الخدمة أو ارتفاع الطلبات الزائد.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Card sx={{ textAlign: "center", p: 3, bgcolor: "#1e293b", color: "#fff" }}>
            <Box sx={{ mb: 2 }}>
              <RouterIcon sx={{ fontSize: 60, color: "#38bdf8" }} />
            </Box>
            <Typography variant="h6" fontWeight="bold">Nginx Load Balancer</Typography>
            <Typography variant="caption" color="textSecondary" display="block" sx={{ color: "#94a3b8" }}>
              الطبقة السابعة (Reverse Proxy)
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2">الروابط النشطة: {metrics.activeConnections}</Typography>
              <Typography variant="body2" color={metrics.packetDrop > 0 ? "error" : "lightgreen"}>
                فقدان الحزم (Packet Drop): {metrics.packetDrop}%
              </Typography>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card sx={{ opacity: server1Up ? 1 : 0.6, borderLeft: server1Up ? "6px solid #10b981" : "6px solid #ef4444" }}>
                <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <ServerIcon color={server1Up ? "success" : "error"} sx={{ fontSize: 40 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">App-Server-Mecca (Zone-A)</Typography>
                      <Typography variant="caption" color="textSecondary">IP: 10.0.1.4 (Private Mesh)</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ width: "40%", px: 2 }}>
                    <Typography variant="caption" display="block">استهلاك المعالج CPU: {metrics.s1Cpu}%</Typography>
                    <LinearProgress variant="determinate" value={metrics.s1Cpu} color={metrics.s1Cpu > 80 ? "error" : "success"} />
                  </Box>
                  <Badge badgeContent={server1Up ? "نشط" : "عطل فني"} color={server1Up ? "success" : "error"} />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card sx={{ opacity: server2Up ? 1 : 0.6, borderLeft: server2Up ? "6px solid #10b981" : "6px solid #ef4444" }}>
                <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <ServerIcon color={server2Up ? "success" : "error"} sx={{ fontSize: 40 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">App-Server-Medina (Zone-B)</Typography>
                      <Typography variant="caption" color="textSecondary">IP: 10.0.1.5 (Private Mesh)</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ width: "40%", px: 2 }}>
                    <Typography variant="caption" display="block">استهلاك المعالج CPU: {metrics.s2Cpu}%</Typography>
                    <LinearProgress variant="determinate" value={metrics.s2Cpu} color={metrics.s2Cpu > 80 ? "error" : "success"} />
                  </Box>
                  <Badge badgeContent={server2Up ? "نشط" : "عطل فني"} color={server2Up ? "success" : "error"} />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card sx={{ opacity: server3Up ? 1 : 0.6, borderLeft: server3Up ? "6px solid #10b981" : "6px solid #ef4444" }}>
                <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <ServerIcon color={server3Up ? "success" : "error"} sx={{ fontSize: 40 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">App-Server-Backup (Zone-C)</Typography>
                      <Typography variant="caption" color="textSecondary">IP: 10.0.2.1 (DR-Site)</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ width: "40%", px: 2 }}>
                    <Typography variant="caption" display="block">استهلاك المعالج CPU: {metrics.s3Cpu}%</Typography>
                    <LinearProgress variant="determinate" value={metrics.s3Cpu} color={metrics.s3Cpu > 80 ? "error" : "success"} />
                  </Box>
                  <Badge badgeContent={server3Up ? "احتياطي" : "عطل فني"} color={server3Up ? "info" : "error"} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NetworkMonitor;