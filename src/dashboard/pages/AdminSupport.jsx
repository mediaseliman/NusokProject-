/** @format */

import React, { useState } from "react";
import {
  Box, Typography, Accordion, AccordionSummary, AccordionDetails,
  TextField, InputAdornment, Card, CardContent, Grid, Divider
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon,
  HelpOutline as HelpIcon,
  MenuBook as DocIcon,
  AdminPanelSettings as ShieldIcon
} from "@mui/icons-material";

const AdminSupport = () => {
  const [searchTerm, setSearchTerm] = useState("");

  // مصفوفة البيانات الثابتة (الأسئلة والدليل الفني)
  const supportData = [
    {
      category: "إدارة الحجوزات",
      icon: <HelpIcon color="primary" />,
      items: [
        {
          q: "كيف أقوم بتأكيد حجز معلق (Pending)؟",
          a: "من خلال شاشة 'إدارة الحجوزات'، ابحث عن الحجز الذي يحمل شارة 'قيد الانتظار'، ثم اضغط على زر التفعيل الأخضر (أيقونة الصح). سيطلب منك النظام التأكيد عبر نافذة منبثقة، اضغط 'نعم، استمر' ليتم تحديث الحالة فوراً وتغيير الشارة إلى 'مؤكد'."
        },
        {
          q: "لماذا يرفض النظام إلغاء بعض الحجوزات؟",
          a: "طبقاً لسياسة النظام الصارمة المعززة برمجياً، لا يمكن إلغاء أي حجز إذا كانت حالته 'مكتمل' (Completed)، أو إذا كانت حالة الدفع الخاصة به 'مدفوع' (Paid). في حال رغبتك بالإلغاء، يجب مراجعة الشؤون المالية لعكس عملية الدفع أولاً."
        }
      ]
    },
    {
      category: "دليل إدارة الحجوزات والـ Excel",
      icon: <DocIcon color="secondary" />,
      items: [
        {
          q: "كيف يمكنني استخراج تقرير الحجوزات بصيغة Excel؟",
          a: "في أعلى شاشة الحجوزات، ستجد زراً مخصصاً يسمى 'تصدير لقائمة Excel'. عند الضغط عليه، يقوم النظام تلقائياً بتجميع البيانات المعروضة أمك وتحويلها إلى ملف منظم يدعم اللغة العربية (RTL) وتحميله مباشرة إلى جهازك الشخصي."
        },
        {
          q: "هل يمكنني تصفية البيانات قبل تصديرها إلى Excel؟",
          a: "نعم، زر التصدير ذكي جداً؛ إذا قمت بكتابة اسم معتمر معين في حقل البحث، فإن ملف الـ Excel الذي سيتم تحميله سيحتوي فقط على القائمة المفلترة التي تظهر أمامك على الشاشة وليس كل قاعدة البيانات."
        }
      ]
    },
    {
      category: "الأمان والصلاحيات",
      icon: <ShieldIcon color="error" />,
      items: [
        {
          q: "ماذا أفعل إذا انتهت صلاحية الجلسة (Token Expired)؟",
          a: "يقوم النظام بحمايتك عبر تشفير الـ Token وحفظه في الـ LocalStorage. في حال انتهت صلاحية الجلسة، سيقوم النظام تلقائياً بتحويلك إلى صفحة تسجيل الدخول لحماية البيانات من المتطفلين."
        }
      ]
    }
  ];

  // دالة البحث الذكية لفلترة الأسئلة بناءً على ما يكتبه الأدمن
  const filteredData = supportData.map(category => {
    const filteredItems = category.items.filter(
      item => item.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
              item.a.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return { ...category, items: filteredItems };
  }).filter(category => category.items.length > 0);

  return (
    <Box sx={{ p: 1 }}>
      {/* الهيدر الرئيسي للمكون */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1, color: "text.primary" }}>
          الدعم الفني ودليل الاستخدام
        </Typography>
        <Typography variant="body2" color="text.secondary">
          دليل إرشادي شامل لمساعدة مسؤولي النظام على إدارة طلبات المعتمرين بسلاسة
        </Typography>
      </Box>

      {/* حقل البحث السريع في الأسئلة */}
      <TextField
        fullWidth
        placeholder="ابحث عن سؤال أو مشكلة معينة..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 4, bgcolor: "background.paper", borderRadius: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        }}
      />

      {/* عرض الأقسام والأسئلة */}
      {filteredData.length === 0 ? (
        <Card sx={{ textAlignment: "center", p: 3, borderRadius: 3 }}>
          <CardContent>
            <Typography variant="body1" color="text.secondary">
              لم نجد أي نتائج تطابق بحثك. حاول كتابة كلمات أخرى.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredData.map((section, sIndex) => (
            <Grid item xs={12} key={sIndex}>
              {/* عنوان القسم الداخلي */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2, mt: 1 }}>
                {section.icon}
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "text.primary" }}>
                  {section.category}
                </Typography>
              </Box>
              
              <Divider sx={{ mb: 2 }} />

              {/* الأسئلة التابعة للقسم على شكل Accordion */}
              {section.items.map((item, iIndex) => (
                <Accordion 
                  key={iIndex} 
                  sx={{ 
                    mb: 1.5, 
                    borderRadius: "12px !important", 
                    boxShadow: 1,
                    '&:before': { display: 'none' }, // إخفاء الخط الافتراضي من MUI
                    bgcolor: "background.paper"
                  }}
                >
                  <AccordionSummary 
                    expandIcon={<ExpandMoreIcon color="primary" />}
                    sx={{ px: 3, py: 0.5 }}
                  >
                    <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
                      {item.q}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                      {item.a}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default AdminSupport;