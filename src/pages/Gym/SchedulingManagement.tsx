import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar, Plus, Clock, MapPin, Users, Save, Edit, Trash2,
  CheckCircle, XCircle, Loader2
} from "lucide-react";
import {
  useGetAllClassesQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useGetClassStatisticsQuery,
} from "@/services/classesApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";
import { useGetAllTrainersQuery } from "@/services/trainersApi";
import { useGetAllHallsQuery } from "@/services/hallsApi";
import { useBranch } from "@/contexts/BranchContext";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const SchedulingManagement = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [filterType, setFilterType] = useState<string>("all"); // "all", "today", "week", "month"
  // Days of the week in Arabic
  const weekDays = [
    { id: 0, name: "السبت", nameEn: "Saturday" },
    { id: 1, name: "الأحد", nameEn: "Sunday" },
    { id: 2, name: "الإثنين", nameEn: "Monday" },
    { id: 3, name: "الثلاثاء", nameEn: "Tuesday" },
    { id: 4, name: "الأربعاء", nameEn: "Wednesday" },
    { id: 5, name: "الخميس", nameEn: "Thursday" },
    { id: 6, name: "الجمعة", nameEn: "Friday" },
  ];

  const [formData, setFormData] = useState({
    className: "",
    description: "",
    trainerId: "",
    branchId: "",
    selectedDays: [] as number[], // Array of day IDs (0-6)
    dayTimes: {} as { [key: number]: { startTime: string; endTime: string; hallId: string } }, // Times and hall for each day
    maxCapacity: "10",
    price: "0",
    notes: ""
  });
  const { toast } = useToast();

  // Calculate date range based on filter type
  const getDateRange = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (filterType) {
      case "today":
        return {
          startDate: format(today, "yyyy-MM-dd"),
          endDate: format(today, "yyyy-MM-dd")
        };
      case "week":
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1); // Monday
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6); // Sunday
        return {
          startDate: format(weekStart, "yyyy-MM-dd"),
          endDate: format(weekEnd, "yyyy-MM-dd")
        };
      case "month":
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return {
          startDate: format(monthStart, "yyyy-MM-dd"),
          endDate: format(monthEnd, "yyyy-MM-dd")
        };
      default: // "all"
        return {
          startDate: undefined,
          endDate: undefined
        };
    }
  };

  const dateRange = getDateRange();

  // جلب البيانات من API
  const { data: classesData, isLoading: classesLoading, refetch: refetchClasses } = useGetAllClassesQuery({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });
  const classes = Array.isArray(classesData?.data?.classes) ? classesData.data.classes : [];

  const { selectedBranch } = useBranch();
  const { data: branchesData, isLoading: branchesLoading } = useGetAllBranchesQuery(undefined as any);
  const branches = Array.isArray(branchesData?.data) ? branchesData.data : [];

  const { data: trainersData, isLoading: trainersLoading } = useGetAllTrainersQuery({});
  const trainers = Array.isArray(trainersData?.data) ? trainersData.data : [];

  const { data: hallsData, isLoading: hallsLoading } = useGetAllHallsQuery({
    branchId: selectedBranch?.id,
  });
  const halls = useMemo(() => {
    if (!hallsData) return [];
    if (Array.isArray(hallsData)) return hallsData;
    if (hallsData.data && Array.isArray(hallsData.data)) return hallsData.data;
    return [];
  }, [hallsData]);

  const { data: statisticsData } = useGetClassStatisticsQuery({});
  const statistics = statisticsData?.data?.statistics || {
    totalClasses: 0,
    scheduledClasses: 0,
    completedClasses: 0,
    cancelledClasses: 0,
    totalEnrollments: 0,
    totalAttendances: 0,
    attendanceRate: 0,
  };

  // Mutations
  const [createClass, { isLoading: isCreating }] = useCreateClassMutation();
  const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();
  const [deleteClass, { isLoading: isDeleting }] = useDeleteClassMutation();

  // تحويل بيانات GymClass إلى تنسيق العرض
  const convertClassToSchedule = (classItem: any) => {
    const enrollments = classItem.enrollments || [];
    const participants = enrollments.length;
    const maxParticipants = classItem.maxCapacity || 0;
    const enrollmentPercentage = maxParticipants > 0 ? (participants / maxParticipants) * 100 : 0;

    let status = "متاح";
    if (classItem.status === "completed") status = "مكتمل";
    else if (classItem.status === "cancelled") status = "ملغي";
    else if (classItem.status === "ongoing") status = "جاري";
    else if (enrollmentPercentage >= 100) status = "ممتلئ";
    else if (enrollmentPercentage >= 80) status = "شبه ممتلئ";
    else if (participants > 0) status = "محجوز";

    // حساب المدة من startTime و endTime
    const startTime = classItem.startTime || "00:00";
    const endTime = classItem.endTime || "00:00";
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    const duration = `${diffMinutes} دقيقة`;

    return {
      id: classItem.id,
      type: "حصة تدريبية",
      title: classItem.className,
      trainer: classItem.trainer?.name || "غير محدد",
      trainerId: classItem.trainerId,
      date: classItem.classDate,
      time: startTime.substring(0, 5),
      duration,
      participants,
      maxParticipants,
      location: classItem.branch?.arabicName || classItem.branch?.englishName || "غير محدد",
      branchId: classItem.branchId,
      status,
      description: classItem.description,
      notes: classItem.notes,
      price: classItem.price,
      originalClass: classItem,
    };
  };

  const schedules = useMemo(() => {
    return classes.map(convertClassToSchedule);
  }, [classes]);

  // حساب الإحصائيات
  const filteredSchedules = useMemo(() => {
    if (filterType === "all") {
      return schedules;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (filterType === "today") {
      const todayStr = format(today, "yyyy-MM-dd");
      return schedules.filter((s: any) => s.date === todayStr);
    }
    
    if (filterType === "week") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay() + 1);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return schedules.filter((s: any) => {
        const scheduleDate = new Date(s.date);
        return scheduleDate >= weekStart && scheduleDate <= weekEnd;
      });
    }
    
    if (filterType === "month") {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return schedules.filter((s: any) => {
        const scheduleDate = new Date(s.date);
        return scheduleDate >= monthStart && scheduleDate <= monthEnd;
      });
    }
    
    return schedules;
  }, [schedules, filterType]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = format(today, "yyyy-MM-dd");
    const todaySchedules = schedules.filter((s: any) => s.date === todayStr);
    
    const todayClasses = todaySchedules.length;
    const activeBookings = schedules.filter((s: any) => s.status === "محجوز" || s.status === "شبه ممتلئ" || s.status === "ممتلئ").length;
    const availableRooms = branches.length; // يمكن تحسينها لاحقاً
    const occupancyRate = schedules.length > 0
      ? Math.round((schedules.filter((s: any) => (s as any).participants > 0).length / schedules.length) * 100)
      : 0;

    return {
      todayClasses,
      activeBookings,
      availableRooms,
      occupancyRate,
    };
  }, [schedules, branches]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      "متاح": "bg-green-500",
      "شبه ممتلئ": "bg-yellow-500",
      "محجوز": "bg-blue-500",
      "ممتلئ": "bg-red-500",
      "مكتمل": "bg-gray-500",
      "ملغي": "bg-red-600",
      "جاري": "bg-purple-500",
    };
    return <Badge className={colors[status] || "bg-gray-500"}>{status}</Badge>;
  };

  const handleAdd = () => {
    setFormData({
      className: "",
      description: "",
      trainerId: "",
      branchId: "",
      selectedDays: [],
      dayTimes: {},
      maxCapacity: "10",
      price: "0",
      notes: ""
    });
    setIsAddDialogOpen(true);
  };

  // Helper function to get day of week from date
  const getDayOfWeekFromDate = (dateString: string): number => {
    const date = new Date(dateString);
    const day = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
    // Convert to our system: 0 = Saturday, 1 = Sunday, etc.
    return (day + 1) % 7;
  };

  // Separate form data for editing (uses same structure as add form)
    const [editFormData, setEditFormData] = useState({
    className: "",
    description: "",
    trainerId: "",
    branchId: "",
    selectedDays: [] as number[],
    dayTimes: {} as { [key: number]: { startTime: string; endTime: string; hallId: string } },
    maxCapacity: "10",
    price: "0",
    notes: "",
    originalDate: "" // حفظ التاريخ الأصلي
  });

  const handleEdit = (schedule: any) => {
    setSelectedSchedule(schedule);
    const classItem = schedule.originalClass;
    
    // Convert date to day of week
    const dayOfWeek = classItem.classDate ? getDayOfWeekFromDate(classItem.classDate) : -1;
    const selectedDays = dayOfWeek >= 0 ? [dayOfWeek] : [];
    const dayTimes: { [key: number]: { startTime: string; endTime: string; hallId: string } } = {};
    
    if (dayOfWeek >= 0) {
      dayTimes[dayOfWeek] = {
        startTime: classItem.startTime?.substring(0, 5) || "",
        endTime: classItem.endTime?.substring(0, 5) || "",
        hallId: classItem.hallId?.toString() || "none"
      };
    }
    
    setEditFormData({
      className: classItem.className || "",
      description: classItem.description || "",
      trainerId: classItem.trainerId?.toString() || "",
      branchId: classItem.branchId?.toString() || "",
      selectedDays: selectedDays,
      dayTimes: dayTimes,
      maxCapacity: classItem.maxCapacity?.toString() || "10",
      price: classItem.price?.toString() || "0",
      notes: classItem.notes || "",
      originalDate: classItem.classDate || "" // حفظ التاريخ الأصلي
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (schedule: any) => {
    setSelectedSchedule(schedule);
    setIsDeleteDialogOpen(true);
  };

  // Helper function to get next occurrence of a day of week
  const getNextDateForDay = (dayOfWeek: number): string => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    // Convert to our system: 0 = Saturday, 1 = Sunday, etc.
    const ourCurrentDay = (currentDay + 1) % 7;
    let daysUntil = dayOfWeek - ourCurrentDay;
    if (daysUntil <= 0) {
      daysUntil += 7; // Next week
    }
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + daysUntil);
    return nextDate.toISOString().split('T')[0];
  };

  const handleSaveAdd = async () => {
    if (!formData.className || !formData.trainerId || !formData.branchId || formData.selectedDays.length === 0) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة واختيار يوم واحد على الأقل",
        variant: "destructive"
      });
      return;
    }

    // Validate that all selected days have times
    const missingTimes = formData.selectedDays.filter(day => {
      const dayTime = formData.dayTimes[day];
      return !dayTime || !dayTime.startTime || !dayTime.endTime;
    });

    if (missingTimes.length > 0) {
      const dayNames = missingTimes.map(day => weekDays[day].name).join(", ");
      toast({
        title: "خطأ",
        description: `يرجى إدخال وقت البدء والانتهاء للأيام التالية: ${dayNames}`,
        variant: "destructive"
      });
      return;
    }

    try {
      // Create a class for each selected day
      const createPromises = formData.selectedDays.map(async (day) => {
        const dayTime = formData.dayTimes[day];
        const classDate = getNextDateForDay(day);
        
        return createClass({
          className: formData.className,
          description: formData.description || null,
          trainerId: parseInt(formData.trainerId),
          branchId: parseInt(formData.branchId),
          hallId: dayTime.hallId && dayTime.hallId !== "none" ? parseInt(dayTime.hallId) : null,
          classDate: classDate,
          startTime: dayTime.startTime,
          endTime: dayTime.endTime,
          maxCapacity: parseInt(formData.maxCapacity) || 10,
          price: parseFloat(formData.price) || 0,
          notes: formData.notes || null,
        }).unwrap();
      });

      await Promise.all(createPromises);

      setIsAddDialogOpen(false);
      // Reset form
      setFormData({
        className: "",
        description: "",
        trainerId: "",
        branchId: "",
        selectedDays: [],
        dayTimes: {},
        maxCapacity: "10",
        price: "0",
        notes: ""
      });
      
      toast({
        title: "نجح",
        description: `تم إضافة ${formData.selectedDays.length} حصة بنجاح`
      });
      refetchClasses();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء إضافة الحصص",
        variant: "destructive"
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editFormData.className || !editFormData.trainerId || !editFormData.branchId || editFormData.selectedDays.length === 0) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة واختيار يوم واحد على الأقل",
        variant: "destructive"
      });
      return;
    }

    // Validate that all selected days have times
    const missingTimes = editFormData.selectedDays.filter(day => {
      const dayTime = editFormData.dayTimes[day];
      return !dayTime || !dayTime.startTime || !dayTime.endTime;
    });

    if (missingTimes.length > 0) {
      const dayNames = missingTimes.map(day => weekDays[day].name).join(", ");
      toast({
        title: "خطأ",
        description: `يرجى إدخال وقت البدء والانتهاء للأيام التالية: ${dayNames}`,
        variant: "destructive"
      });
      return;
    }

    try {
      // Get the first selected day (for single class edit)
      const firstDay = editFormData.selectedDays[0];
      const dayTime = editFormData.dayTimes[firstDay];
      
      // Calculate new date based on selected day
      // If the selected day matches the original day, keep the original date
      // Otherwise, calculate the date for the new day based on the original date
      let classDate: string;
      
      if (editFormData.originalDate) {
        const originalDayOfWeek = getDayOfWeekFromDate(editFormData.originalDate);
        
        if (originalDayOfWeek === firstDay) {
          // Same day, keep original date
          classDate = editFormData.originalDate;
        } else {
          // Different day, calculate date based on original date
          const originalDate = new Date(editFormData.originalDate);
          let daysDifference = firstDay - originalDayOfWeek;
          
          // Handle negative differences (e.g., Sunday to Saturday)
          if (daysDifference < 0) {
            daysDifference += 7;
          }
          
          // If the calculated date is in the past, move to next week
          const newDate = new Date(originalDate);
          newDate.setDate(originalDate.getDate() + daysDifference);
          
          // If the new date is before today, add 7 more days
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          if (newDate < today) {
            newDate.setDate(newDate.getDate() + 7);
          }
          
          classDate = format(newDate, "yyyy-MM-dd");
        }
      } else {
        // No original date, calculate next occurrence
        classDate = getNextDateForDay(firstDay);
      }
      
      await updateClass({
        id: selectedSchedule.id,
        data: {
          className: editFormData.className,
          description: editFormData.description || null,
          trainerId: parseInt(editFormData.trainerId),
          branchId: parseInt(editFormData.branchId),
          hallId: dayTime.hallId && dayTime.hallId !== "none" ? parseInt(dayTime.hallId) : null,
          classDate: classDate,
          startTime: dayTime.startTime,
          endTime: dayTime.endTime,
          maxCapacity: parseInt(editFormData.maxCapacity) || 10,
          price: parseFloat(editFormData.price) || 0,
          notes: editFormData.notes || null,
        }
      }).unwrap();

      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
      toast({
        title: "نجح",
        description: "تم تحديث الحصة بنجاح"
      });
      refetchClasses();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء تحديث الحصة",
        variant: "destructive"
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteClass(selectedSchedule.id).unwrap();
      setIsDeleteDialogOpen(false);
      setSelectedSchedule(null);
      toast({
        title: "نجح",
        description: "تم حذف الحصة بنجاح"
      });
      refetchClasses();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء حذف الحصة",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50/30 to-amber-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* العنوان */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">الجدولة والبيع</h1>
            <p className="text-gray-600 mt-1">إدارة الجدولة والبيع</p>
          </div>
          <div className="flex gap-3">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="اختر الفلتر" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">عرض الكل</SelectItem>
                <SelectItem value="today">اليوم</SelectItem>
                <SelectItem value="week">هذا الأسبوع</SelectItem>
                <SelectItem value="month">هذا الشهر</SelectItem>
              </SelectContent>
            </Select>
            <Button className="bg-orange-600 hover:bg-orange-700" onClick={handleAdd}>
              <Plus className="w-5 h-5 ml-2" />
              حجز جديد
            </Button>
          </div>
        </div>

        {/* إحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الحصص اليوم</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{stats.todayClasses}</div>
              <p className="text-sm text-gray-500 mt-1">حصص مجدولة</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الحجوزات النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.activeBookings}</div>
              <p className="text-sm text-gray-500 mt-1">حجز نشط</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الفروع المتاحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.availableRooms}</div>
              <p className="text-sm text-gray-500 mt-1">فرع متاح</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">معدل الإشغال</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{stats.occupancyRate}%</div>
              <p className="text-sm text-gray-500 mt-1">نسبة الإشغال</p>
            </CardContent>
          </Card>
        </div>

        {/* قائمة الجدولة */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {filterType === "all" ? "جميع الحصص" : 
               filterType === "today" ? `جدول اليوم - ${format(new Date(), "PPP", { locale: ar })}` :
               filterType === "week" ? "جدول هذا الأسبوع" :
               "جدول هذا الشهر"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {classesLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
              </div>
            ) : filteredSchedules.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>لا توجد حصص مجدولة {filterType === "all" ? "" : "للفترة المحددة"}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSchedules.map((schedule: any) => (
                  <Card key={schedule.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{schedule.title}</h3>
                            <Badge variant="outline">{schedule.type}</Badge>
                            {getStatusBadge(schedule.status)}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>{schedule.time} - {schedule.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              <span>{schedule.participants}/{schedule.maxParticipants}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              <span>{schedule.trainer}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{schedule.location}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(schedule)} title="تعديل">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(schedule)} title="حذف">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog إضافة حجز جديد */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة حصة جديدة</DialogTitle>
              <DialogDescription>
                أدخل بيانات الحصة الجديدة
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="className">اسم الحصة *</Label>
                <Input
                  id="className"
                  value={formData.className}
                  onChange={(e) => setFormData({...formData, className: e.target.value})}
                  placeholder="اسم الحصة"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="وصف الحصة"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trainerId">المدرب *</Label>
                  {trainersLoading ? (
                    <div className="text-sm text-gray-500">جاري التحميل...</div>
                  ) : (
                    <Select value={formData.trainerId} onValueChange={(value) => setFormData({...formData, trainerId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المدرب" />
                      </SelectTrigger>
                      <SelectContent>
                        {trainers.map((trainer: any) => (
                          <SelectItem key={trainer.id} value={trainer.id.toString()}>
                            {trainer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branchId">الفرع *</Label>
                  {branchesLoading ? (
                    <div className="text-sm text-gray-500">جاري التحميل...</div>
                  ) : (
                    <Select value={formData.branchId} onValueChange={(value) => setFormData({...formData, branchId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الفرع" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((branch: any) => (
                          <SelectItem key={branch.id} value={branch.id.toString()}>
                            {branch.arabicName || branch.englishName || branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <Label>أيام الأسبوع *</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {weekDays.map((day) => (
                    <div key={day.id} className="flex items-center space-x-2 space-x-reverse border rounded-lg p-3">
                      <Checkbox
                        id={`day-${day.id}`}
                        checked={formData.selectedDays.includes(day.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({
                              ...formData,
                              selectedDays: [...formData.selectedDays, day.id],
                              dayTimes: {
                                ...formData.dayTimes,
                                [day.id]: formData.dayTimes[day.id] || { startTime: "", endTime: "", hallId: "none" }
                              }
                            });
                          } else {
                            setFormData({
                              ...formData,
                              selectedDays: formData.selectedDays.filter(d => d !== day.id),
                              dayTimes: {
                                ...formData.dayTimes,
                                [day.id]: undefined as any
                              }
                            });
                          }
                        }}
                      />
                      <Label htmlFor={`day-${day.id}`} className="cursor-pointer flex-1">
                        {day.name}
                      </Label>
                    </div>
                  ))}
                </div>
                
                {/* Show time inputs for selected days */}
                {formData.selectedDays.length > 0 && (
                  <div className="space-y-3 mt-4 border-t pt-4">
                    <Label>أوقات الحصص لكل يوم *</Label>
                    {formData.selectedDays.map((dayId) => {
                      const day = weekDays[dayId];
                      const dayTime = formData.dayTimes[dayId] || { startTime: "", endTime: "", hallId: "none" };
                      return (
                        <div key={dayId} className="space-y-3 bg-gray-50 p-3 rounded-lg">
                          <div className="font-medium mb-2">{day.name}</div>
                          <div className="grid grid-cols-3 gap-4 items-end">
                            <div className="space-y-1">
                              <Label htmlFor={`start-${dayId}`} className="text-xs">وقت البدء</Label>
                              <Input
                                id={`start-${dayId}`}
                                type="time"
                                value={dayTime.startTime}
                                onChange={(e) => setFormData({
                                  ...formData,
                                  dayTimes: {
                                    ...formData.dayTimes,
                                    [dayId]: { ...dayTime, startTime: e.target.value }
                                  }
                                })}
                                required
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`end-${dayId}`} className="text-xs">وقت الانتهاء</Label>
                              <Input
                                id={`end-${dayId}`}
                                type="time"
                                value={dayTime.endTime}
                                onChange={(e) => setFormData({
                                  ...formData,
                                  dayTimes: {
                                    ...formData.dayTimes,
                                    [dayId]: { ...dayTime, endTime: e.target.value }
                                  }
                                })}
                                required
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`hall-${dayId}`} className="text-xs">القاعة</Label>
                              <Select 
                                value={dayTime.hallId || "none"} 
                                onValueChange={(value) => setFormData({
                                  ...formData,
                                  dayTimes: {
                                    ...formData.dayTimes,
                                    [dayId]: { ...dayTime, hallId: value }
                                  }
                                })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="اختر القاعة" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">لا يوجد</SelectItem>
                                  {halls.map((hall: any) => (
                                    <SelectItem key={hall.id} value={hall.id.toString()}>
                                      {hall.name} - {hall.hallNumber}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxCapacity">الحد الأقصى للمشاركين *</Label>
                  <Input
                    id="maxCapacity"
                    type="number"
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({...formData, maxCapacity: e.target.value})}
                    placeholder="10"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">السعر</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isCreating}>
                إلغاء
              </Button>
              <Button onClick={handleSaveAdd} className="bg-orange-600 hover:bg-orange-700" disabled={isCreating}>
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 ml-2" />
                    حفظ
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog تعديل حجز */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل الحصة</DialogTitle>
              <DialogDescription>
                قم بتعديل بيانات الحصة
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-className">اسم الحصة *</Label>
                <Input
                  id="edit-className"
                  value={editFormData.className}
                  onChange={(e) => setEditFormData({...editFormData, className: e.target.value})}
                  placeholder="اسم الحصة"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">الوصف</Label>
                <Textarea
                  id="edit-description"
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                  placeholder="وصف الحصة"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-trainerId">المدرب *</Label>
                  <Select value={editFormData.trainerId} onValueChange={(value) => setEditFormData({...editFormData, trainerId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المدرب" />
                    </SelectTrigger>
                    <SelectContent>
                      {trainers.map((trainer: any) => (
                        <SelectItem key={trainer.id} value={trainer.id.toString()}>
                          {trainer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-branchId">الفرع *</Label>
                  <Select value={editFormData.branchId} onValueChange={(value) => setEditFormData({...editFormData, branchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفرع" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch: any) => (
                        <SelectItem key={branch.id} value={branch.id.toString()}>
                          {branch.arabicName || branch.englishName || branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <Label>أيام الأسبوع *</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {weekDays.map((day) => (
                    <div key={day.id} className="flex items-center space-x-2 space-x-reverse border rounded-lg p-3">
                      <Checkbox
                        id={`edit-day-${day.id}`}
                        checked={editFormData.selectedDays.includes(day.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setEditFormData({
                              ...editFormData,
                              selectedDays: [...editFormData.selectedDays, day.id],
                              dayTimes: {
                                ...editFormData.dayTimes,
                                [day.id]: editFormData.dayTimes[day.id] || { startTime: "", endTime: "", hallId: "none" }
                              }
                            });
                          } else {
                            setEditFormData({
                              ...editFormData,
                              selectedDays: editFormData.selectedDays.filter(d => d !== day.id),
                              dayTimes: {
                                ...editFormData.dayTimes,
                                [day.id]: undefined as any
                              }
                            });
                          }
                        }}
                      />
                      <Label htmlFor={`edit-day-${day.id}`} className="cursor-pointer flex-1">
                        {day.name}
                      </Label>
                    </div>
                  ))}
                </div>
                
                {/* Show time inputs for selected days */}
                {editFormData.selectedDays.length > 0 && (
                  <div className="space-y-3 mt-4 border-t pt-4">
                    <Label>أوقات الحصص لكل يوم *</Label>
                    {editFormData.selectedDays.map((dayId) => {
                      const day = weekDays[dayId];
                      const dayTime = editFormData.dayTimes[dayId] || { startTime: "", endTime: "", hallId: "none" };
                      return (
                        <div key={dayId} className="space-y-3 bg-gray-50 p-3 rounded-lg">
                          <div className="font-medium mb-2">{day.name}</div>
                          <div className="grid grid-cols-3 gap-4 items-end">
                            <div className="space-y-1">
                              <Label htmlFor={`edit-start-${dayId}`} className="text-xs">وقت البدء</Label>
                              <Input
                                id={`edit-start-${dayId}`}
                                type="time"
                                value={dayTime.startTime}
                                onChange={(e) => setEditFormData({
                                  ...editFormData,
                                  dayTimes: {
                                    ...editFormData.dayTimes,
                                    [dayId]: { ...dayTime, startTime: e.target.value }
                                  }
                                })}
                                required
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`edit-end-${dayId}`} className="text-xs">وقت الانتهاء</Label>
                              <Input
                                id={`edit-end-${dayId}`}
                                type="time"
                                value={dayTime.endTime}
                                onChange={(e) => setEditFormData({
                                  ...editFormData,
                                  dayTimes: {
                                    ...editFormData.dayTimes,
                                    [dayId]: { ...dayTime, endTime: e.target.value }
                                  }
                                })}
                                required
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`edit-hall-${dayId}`} className="text-xs">القاعة</Label>
                              <Select 
                                value={dayTime.hallId || "none"} 
                                onValueChange={(value) => setEditFormData({
                                  ...editFormData,
                                  dayTimes: {
                                    ...editFormData.dayTimes,
                                    [dayId]: { ...dayTime, hallId: value }
                                  }
                                })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="اختر القاعة" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">لا يوجد</SelectItem>
                                  {halls.map((hall: any) => (
                                    <SelectItem key={hall.id} value={hall.id.toString()}>
                                      {hall.name} - {hall.hallNumber}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-maxCapacity">الحد الأقصى للمشاركين *</Label>
                  <Input
                    id="edit-maxCapacity"
                    type="number"
                    value={editFormData.maxCapacity}
                    onChange={(e) => setEditFormData({...editFormData, maxCapacity: e.target.value})}
                    placeholder="10"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-price">السعر</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    value={editFormData.price}
                    onChange={(e) => setEditFormData({...editFormData, price: e.target.value})}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-notes">ملاحظات</Label>
                <Textarea
                  id="edit-notes"
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({...editFormData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isUpdating}>
                إلغاء
              </Button>
              <Button onClick={handleSaveEdit} className="bg-orange-600 hover:bg-orange-700" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 ml-2" />
                    حفظ التغييرات
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog تأكيد الحذف */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تأكيد الحذف</DialogTitle>
              <DialogDescription>
                هل أنت متأكد من حذف الحصة "{selectedSchedule?.title}"؟ هذا الإجراء لا يمكن التراجع عنه.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isDeleting}>
                إلغاء
              </Button>
              <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الحذف...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 ml-2" />
                    حذف
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
};

export default SchedulingManagement;
