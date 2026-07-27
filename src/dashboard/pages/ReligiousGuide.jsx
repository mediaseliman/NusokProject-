/** @format */

import { useState, useEffect, useCallback } from "react";
import "./ReligiousGuide.css";
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Grid, MenuItem, FormControlLabel, Switch, CircularProgress
} from "@mui/material";
import {
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon,
  Search as SearchIcon, AutoStories as GuideIcon, Female as FemaleIcon,
  AudioFile as AudioIcon, Image as ImageIcon, CloudUpload as UploadIcon
} from "@mui/icons-material"; // تأكدي من مسار الأيقونات حسب مشروعك إما @mui/icons-material أو غيره
import { useFormik } from "formik"; 
import * as Yup from "yup";
import axios from "axios";
import Swal from "sweetalert2";

const BASE_URL = "http://umrahbooking.runasp.net/api/Dashboard/DashbordRitualContents";

// 🔴 تكوين إعدادات Cloudinary الخاصة بك هنا
const CLOUDINARY_CLOUD_NAME = "diwbsehzr"; 
const CLOUDINARY_UPLOAD_PRESET = "mediaseliman"; 

const ReligiousGuide = () => {
  const [guideItems, setGuideItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // حالات خاصة بمراقبة رفع الملفات إلى كلووديناري
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const fetchGuides = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(`${BASE_URL}/GetRitualContents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGuideItems(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.response?.status === 401) {
        Swal.fire("انتهت الجلسة", "يرجى تسجيل الدخول مرة أخرى", "error");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGuides();
  }, [fetchGuides]);

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      audioUrl: "",
      imageUrl: "",
      category: "General",
      isForWomenOnly: false,
      orderIndex: 0,
    },
    validationSchema: Yup.object({
      title: Yup.string().required("العنوان مطلوب").matches(
        /^[\u0600-\u06FF\s]+$/, 
        'يجب إدخال الاسم باللغة العربية فقط'
      ),
      description: Yup.string().required("الوصف مطلوب").matches(
        /^[\u0600-\u06FF\s]+$/, 
        'يجب إدخال الوصف باللغة العربية فقط'
      ),
      category: Yup.string().required("القسم مطلوب"),
      orderIndex: Yup.number().required("الترتيب مطلوب"),
      audioUrl: Yup.string().nullable(),
      imageUrl: Yup.string().nullable(),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      const token = localStorage.getItem("token");
      const isUpdate = Boolean(editingItem);
      const url = isUpdate 
        ? `${BASE_URL}/UpdateRitualContents/${editingItem.id}` 
        : `${BASE_URL}/CreateRitualContents`;

      const body = {
        ...values,
        orderIndex: parseInt(values.orderIndex),
        audioUrl: values.audioUrl || "string",
        imageUrl: values.imageUrl || "string",
        ...(isUpdate && { id: editingItem.id }) 
      };

      try {
        const response = isUpdate 
          ? await axios.put(url, body, { headers: { Authorization: `Bearer ${token}` } }) 
          : await axios.post(url, body, { headers: { Authorization: `Bearer ${token}` } });

        if (response.status === 200 || response.status === 201) {
          Swal.fire({
            title: isUpdate ? "تم التعديل!" : "تمت الإضافة!",
            text: "تم حفظ البيانات بنجاح",
            icon: "success",
            timer: 2000,
            showConfirmButton: false
          });
          fetchGuides();
          handleCloseDialog();
        }
      } catch (error) {
        console.error("Submission error:", error);
        Swal.fire("خطأ", "حدث خلل أثناء المعالجة", "error");
      } finally {
        setSubmitting(false);
      }
    },
  });

  // 🔹 دالة معالجة رفع الملفات (صورة أو صوت) إلى Cloudinary
  const handleFileUpload = async (event, fieldType) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const resourceType = fieldType === "audio" ? "video" : "image"; 
    
    if (fieldType === "image") setUploadingImage(true);
    if (fieldType === "audio") setUploadingAudio(true);

    try {
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
        formData
      );
      
      if (fieldType === "image") {
        formik.setFieldValue("imageUrl", res.data.secure_url);
        Swal.fire("ممتاز", "تم رفع الصورة بنجاح", "success");
      } else if (fieldType === "audio") {
        formik.setFieldValue("audioUrl", res.data.secure_url);
        Swal.fire("ممتاز", "تم رفع الملف الصوتي بنجاح", "success");
      }
    } catch (error) {
      console.error("Cloudinary Upload Error:", error);
      Swal.fire("خطأ في الرفع", "فشل تحميل الملف إلى السحابة", "error");
    } finally {
      setUploadingImage(false);
      setUploadingAudio(false);
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم حذف هذا المنسك بشكل نهائي!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذفه",
      cancelButtonText: "إلغاء"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const token = localStorage.getItem("token");
        try {
          await axios.delete(`${BASE_URL}/DeleteRitualContents/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          Swal.fire("تم الحذف!", "تم إزالة المنسك بنجاح.", "success");
          fetchGuides();
        } catch (error) {
          Swal.fire("فشل الحذف", "حدث خطأ أثناء محاولة الحذف", error);
        }
      }
    });
  };

  const handleOpenDialog = (item = null) => {
    if (item) {
      setEditingItem(item);
      formik.setValues(item);
    } else {
      setEditingItem(null);
      formik.resetForm();
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
    formik.resetForm();
  };

  const filteredItems = guideItems.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">إدارة محتوى المناسك</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>إضافة منسك</Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth size="small" placeholder="بحث بالاسم..."
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1 }} /> }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select fullWidth size="small" label="تصفية حسب القسم"
                value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="All">الكل</MenuItem>
                <MenuItem value="General">عام</MenuItem>
                <MenuItem value="Ihram">الإحرام</MenuItem>
                <MenuItem value="Tawaf">الطواف</MenuItem>
                <MenuItem value="Sai">السعي</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <TableContainer component={Card}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
        ) : (
          <Table>
            <TableHead sx={{ bgcolor: "#f5f5f5" }}>
              <TableRow>
                <TableCell>الترتيب</TableCell>
                <TableCell>العنوان</TableCell>
                <TableCell>الوصف</TableCell>
                <TableCell>القسم</TableCell>
                <TableCell>الصورة</TableCell>
                <TableCell>الصوت</TableCell>
                <TableCell>للنساء</TableCell>
                <TableCell>الإجراءات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredItems.length > 0 ? filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.orderIndex}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{item.title}</TableCell>
                  <TableCell sx={{ maxWidth: 250, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.description}
                  </TableCell>
                  <TableCell><Chip label={item.category} size="small" color="info" variant="outlined" /></TableCell>
                  
                  <TableCell>
                    {item.imageUrl && item.imageUrl !== "string" ? (
                      <Box
                        component="img"
                        src={item.imageUrl}
                        alt={item.title}
                        sx={{ width: 50, height: 50, borderRadius: 1, objectFit: "cover", border: "1px solid #ddd", display: 'block' }}
                        onError={(e) => { 
                          e.target.onerror = null; // 👈 تفكيك ومنع الحلقة اللانهائية
                          e.target.src = "https://placehold.co/50x50?text=No+Img"; // 👈 استخدام الرابط المستقر والجديد
                        }}
                      />
                    ) : ( "—" )}
                  </TableCell>

                  <TableCell>
                    {item.audioUrl && item.audioUrl !== "string" ? (
                      <audio controls style={{ height: "30px", width: "150px" }}>
                        <source src={item.audioUrl} type="audio/mpeg" />
                      </audio>
                    ) : ( "—" )}
                  </TableCell>

                  <TableCell>{item.isForWomenOnly ? <FemaleIcon color="error" /> : <Chip label="عام" size="small" />}</TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary" onClick={() => handleOpenDialog(item)}><EditIcon /></IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(item.id)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">لا يوجد بيانات لعرضها</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingItem ? "تعديل بيانات المنسك" : "إضافة منسك جديد"}</DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent dividers>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth label="العنوان" name="title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.title && Boolean(formik.errors.title)}
                  helperText={formik.touched.title && formik.errors.title}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth type="number" label="الترتيب" name="orderIndex"
                  value={formik.values.orderIndex}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.orderIndex && Boolean(formik.errors.orderIndex)}
                  helperText={formik.touched.orderIndex && formik.errors.orderIndex}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth multiline rows={3} label="الوصف التفصيلي" name="description"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.description && Boolean(formik.errors.description)}
                  helperText={formik.touched.description && formik.errors.description}
                />
              </Grid>

              {/* 🖼️ حقل رفع الصورة المعادل والمحسن */}
              <Grid item xs={12} md={6}>
                <Box sx={{ border: '1px dashed #ccc', p: 2, borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>صورة المنسك</Typography>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={uploadingImage ? <CircularProgress size={20} /> : <UploadIcon />}
                    disabled={uploadingImage}
                    fullWidth
                  >
                    {uploadingImage ? "جاري الرفع..." : "اختر صورة لرفعها"}
                    <input type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e, "image")} />
                  </Button>
                  {formik.values.imageUrl && (
                    <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      تم تجهيز رابط الصورة بنجاح!
                    </Typography>
                  )}
                </Box>
              </Grid>

              {/* 🎵 حقل رفع ملف الصوت المعادل والمحسن */}
              <Grid item xs={12} md={6}>
                <Box sx={{ border: '1px dashed #ccc', p: 2, borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>الملف الصوتي (MP3)</Typography>
                  <Button
                    variant="outlined"
                    component="label"
                    color="secondary"
                    startIcon={uploadingAudio ? <CircularProgress size={20} /> : <AudioIcon />}
                    disabled={uploadingAudio}
                    fullWidth
                  >
                    {uploadingAudio ? "جاري الرفع..." : "اختر ملف صوتي لرفعه"}
                    <input type="file" accept="audio/*" hidden onChange={(e) => handleFileUpload(e, "audio")} />
                  </Button>
                  {formik.values.audioUrl && (
                    <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      تم تجهيز رابط الصوت بنجاح!
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  select fullWidth label="القسم" name="category"
                  value={formik.values.category}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                >
                  <MenuItem value="General">عام</MenuItem>
                  <MenuItem value="Ihram">الإحرام</MenuItem>
                  <MenuItem value="Tawaf">الطواف</MenuItem>
                  <MenuItem value="Sai">السعي</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch 
                      name="isForWomenOnly" 
                      checked={formik.values.isForWomenOnly} 
                      onChange={formik.handleChange} 
                    />
                  }
                  label="محتوى مخصص للنساء فقط"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleCloseDialog} color="inherit">إلغاء</Button>
            <Button type="submit" variant="contained" disabled={formik.isSubmitting || uploadingImage || uploadingAudio}>
              {formik.isSubmitting ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ReligiousGuide;