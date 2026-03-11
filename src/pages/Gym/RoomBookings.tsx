import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Building, Plus, Calendar, Clock, Users, Save, Edit, Trash2,
  Loader2, CheckCircle, XCircle, MapPin
} from "lucide-react";
import {
  useGetAllHallsQuery,
  useCreateHallMutation,
  useUpdateHallMutation,
  useDeleteHallMutation,
  useGetAllHallBookingsQuery,
  useCreateHallBookingMutation,
  useUpdateHallBookingMutation,
  useDeleteHallBookingMutation,
} from "@/services/hallsApi";
import {
  useGetAllMembersQuery,
} from "@/services/membersApi";
import { useBranch } from "@/contexts/BranchContext";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface Hall {
  id: number;
  name: string;
  hallNumber: string;
  capacity: number;
  branchId: number;
  description?: string;
  status?: string;
}

interface HallBooking {
  id: number;
  hallId: number;
  memberId?: number;
  customerName?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  numberOfPeople: number;
  status: string;
  notes?: string;
  hall?: Hall;
  member?: {
    id: number;
    name: string;
    memberCode: string;
  };
}

const RoomBookings = () => {
  const { selectedBranch } = useBranch();
  const [isAddHallDialogOpen, setIsAddHallDialogOpen] = useState(false);
  const [isEditHallDialogOpen, setIsEditHallDialogOpen] = useState(false);
  const [isDeleteHallDialogOpen, setIsDeleteHallDialogOpen] = useState(false);
  const [isAddBookingDialogOpen, setIsAddBookingDialogOpen] = useState(false);
  const [isEditBookingDialogOpen, setIsEditBookingDialogOpen] = useState(false);
  const [isDeleteBookingDialogOpen, setIsDeleteBookingDialogOpen] = useState(false);
  const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<HallBooking | null>(null);
  const [filterType, setFilterType] = useState<string>("all"); // "all", "today", "week", "month"
  
  const { toast } = useToast();

  // Hall form data
  const [hallFormData, setHallFormData] = useState({
    name: "",
    hallNumber: "",
    capacity: "",
    description: "",
  });

  // Booking form data
  const [bookingFormData, setBookingFormData] = useState({
    hallId: "",
    memberId: "",
    customerName: "",
    bookingDate: format(new Date(), "yyyy-MM-dd"),
    startTime: "",
    endTime: "",
    numberOfPeople: "1",
    notes: "",
  });

  // Fetch halls
  const { data: hallsData, isLoading: isLoadingHalls, refetch: refetchHalls } = useGetAllHallsQuery({
    branchId: selectedBranch?.id,
  });

  // Fetch members
  const { data: membersData, isLoading: isLoadingMembers } = useGetAllMembersQuery({
    branchId: selectedBranch?.id,
  });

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
        weekStart.setDate(today.getDate() - today.getDay() + 1);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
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
      default:
        return {
          startDate: undefined,
          endDate: undefined
        };
    }
  };

  const dateRange = getDateRange();

  // Fetch bookings
  const { data: bookingsData, isLoading: isLoadingBookings, refetch: refetchBookings } = useGetAllHallBookingsQuery({
    branchId: selectedBranch?.id,
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  // Mutations
  const [createHall, { isLoading: isCreatingHall }] = useCreateHallMutation();
  const [updateHall, { isLoading: isUpdatingHall }] = useUpdateHallMutation();
  const [deleteHall, { isLoading: isDeletingHall }] = useDeleteHallMutation();
  const [createBooking, { isLoading: isCreatingBooking }] = useCreateHallBookingMutation();
  const [updateBooking, { isLoading: isUpdatingBooking }] = useUpdateHallBookingMutation();
  const [deleteBooking, { isLoading: isDeletingBooking }] = useDeleteHallBookingMutation();

  // Normalize data
  const halls = useMemo(() => {
    if (!hallsData) return [];
    if (Array.isArray(hallsData)) return hallsData;
    if (hallsData.data && Array.isArray(hallsData.data)) return hallsData.data;
    return [];
  }, [hallsData]);

  const members = useMemo(() => {
    if (!membersData) return [];
    if (Array.isArray(membersData)) return membersData;
    if (membersData.data && Array.isArray(membersData.data)) return membersData.data;
    if (membersData.success && membersData.data && Array.isArray(membersData.data)) return membersData.data;
    return [];
  }, [membersData]);

  const bookings = useMemo(() => {
    if (!bookingsData) return [];
    if (Array.isArray(bookingsData)) return bookingsData;
    if (bookingsData.data && Array.isArray(bookingsData.data)) return bookingsData.data;
    return [];
  }, [bookingsData]);

  // Filter bookings by search
  const filteredBookings = useMemo(() => {
    return bookings;
  }, [bookings]);

  // Statistics
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = format(today, "yyyy-MM-dd");
    
    const todayBookings = bookings.filter((b: HallBooking) => b.bookingDate === todayStr);
    const activeBookings = bookings.filter((b: HallBooking) => b.status === "confirmed" || b.status === "active").length;
    const totalCapacity = halls.reduce((sum: number, h: Hall) => sum + (h.capacity || 0), 0);
    
    return {
      totalHalls: halls.length,
      todayBookings: todayBookings.length,
      activeBookings,
      totalCapacity,
    };
  }, [halls, bookings]);

  // Hall handlers
  const handleAddHall = () => {
    setHallFormData({
      name: "",
      hallNumber: "",
      capacity: "",
      description: "",
    });
    setIsAddHallDialogOpen(true);
  };

  const handleEditHall = (hall: Hall) => {
    setSelectedHall(hall);
    setHallFormData({
      name: hall.name || "",
      hallNumber: hall.hallNumber || "",
      capacity: hall.capacity?.toString() || "",
      description: hall.description || "",
    });
    setIsEditHallDialogOpen(true);
  };

  const handleDeleteHall = (hall: Hall) => {
    setSelectedHall(hall);
    setIsDeleteHallDialogOpen(true);
  };

  const handleSaveAddHall = async () => {
    if (!hallFormData.name || !hallFormData.hallNumber || !hallFormData.capacity) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      await createHall({
        name: hallFormData.name,
        hallNumber: hallFormData.hallNumber,
        capacity: parseInt(hallFormData.capacity),
        branchId: selectedBranch?.id,
        description: hallFormData.description || null,
      }).unwrap();

      setIsAddHallDialogOpen(false);
      toast({
        title: "نجح",
        description: "تم إضافة القاعة بنجاح"
      });
      refetchHalls();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء إضافة القاعة",
        variant: "destructive"
      });
    }
  };

  const handleSaveEditHall = async () => {
    if (!selectedHall || !hallFormData.name || !hallFormData.hallNumber || !hallFormData.capacity) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateHall({
        id: selectedHall.id,
        data: {
          name: hallFormData.name,
          hallNumber: hallFormData.hallNumber,
          capacity: parseInt(hallFormData.capacity),
          description: hallFormData.description || null,
        }
      }).unwrap();

      setIsEditHallDialogOpen(false);
      setSelectedHall(null);
      toast({
        title: "نجح",
        description: "تم تحديث القاعة بنجاح"
      });
      refetchHalls();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء تحديث القاعة",
        variant: "destructive"
      });
    }
  };

  const handleConfirmDeleteHall = async () => {
    if (!selectedHall) return;

    try {
      await deleteHall(selectedHall.id).unwrap();
      setIsDeleteHallDialogOpen(false);
      setSelectedHall(null);
      toast({
        title: "نجح",
        description: "تم حذف القاعة بنجاح"
      });
      refetchHalls();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء حذف القاعة",
        variant: "destructive"
      });
    }
  };

  // Booking handlers
  const handleAddBooking = () => {
    setBookingFormData({
      hallId: "",
      memberId: "",
      customerName: "",
      bookingDate: format(new Date(), "yyyy-MM-dd"),
      startTime: "",
      endTime: "",
      numberOfPeople: "1",
      notes: "",
    });
    setIsAddBookingDialogOpen(true);
  };

  const handleEditBooking = (booking: HallBooking) => {
    setSelectedBooking(booking);
    setBookingFormData({
      hallId: booking.hallId?.toString() || "",
      memberId: booking.memberId?.toString() || "",
      customerName: booking.customerName || "",
      bookingDate: booking.bookingDate || format(new Date(), "yyyy-MM-dd"),
      startTime: booking.startTime?.substring(0, 5) || "",
      endTime: booking.endTime?.substring(0, 5) || "",
      numberOfPeople: booking.numberOfPeople?.toString() || "1",
      notes: booking.notes || "",
    });
    setIsEditBookingDialogOpen(true);
  };

  const handleDeleteBooking = (booking: HallBooking) => {
    setSelectedBooking(booking);
    setIsDeleteBookingDialogOpen(true);
  };

  const handleSaveAddBooking = async () => {
    if (!bookingFormData.hallId || !bookingFormData.bookingDate || !bookingFormData.startTime || !bookingFormData.endTime) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    if (!bookingFormData.memberId && !bookingFormData.customerName) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار عضو أو إدخال اسم العميل",
        variant: "destructive"
      });
      return;
    }

    try {
      await createBooking({
        hallId: parseInt(bookingFormData.hallId),
        memberId: bookingFormData.memberId ? parseInt(bookingFormData.memberId) : null,
        customerName: bookingFormData.customerName || null,
        bookingDate: bookingFormData.bookingDate,
        startTime: bookingFormData.startTime,
        endTime: bookingFormData.endTime,
        numberOfPeople: parseInt(bookingFormData.numberOfPeople) || 1,
        notes: bookingFormData.notes || null,
      }).unwrap();

      setIsAddBookingDialogOpen(false);
      toast({
        title: "نجح",
        description: "تم حجز القاعة بنجاح"
      });
      refetchBookings();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء حجز القاعة",
        variant: "destructive"
      });
    }
  };

  const handleSaveEditBooking = async () => {
    if (!selectedBooking || !bookingFormData.hallId || !bookingFormData.bookingDate || !bookingFormData.startTime || !bookingFormData.endTime) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateBooking({
        id: selectedBooking.id,
        data: {
          hallId: parseInt(bookingFormData.hallId),
          memberId: bookingFormData.memberId ? parseInt(bookingFormData.memberId) : null,
          customerName: bookingFormData.customerName || null,
          bookingDate: bookingFormData.bookingDate,
          startTime: bookingFormData.startTime,
          endTime: bookingFormData.endTime,
          numberOfPeople: parseInt(bookingFormData.numberOfPeople) || 1,
          notes: bookingFormData.notes || null,
        }
      }).unwrap();

      setIsEditBookingDialogOpen(false);
      setSelectedBooking(null);
      toast({
        title: "نجح",
        description: "تم تحديث الحجز بنجاح"
      });
      refetchBookings();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء تحديث الحجز",
        variant: "destructive"
      });
    }
  };

  const handleConfirmDeleteBooking = async () => {
    if (!selectedBooking) return;

    try {
      await deleteBooking(selectedBooking.id).unwrap();
      setIsDeleteBookingDialogOpen(false);
      setSelectedBooking(null);
      toast({
        title: "نجح",
        description: "تم إلغاء الحجز بنجاح"
      });
      refetchBookings();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء إلغاء الحجز",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      "confirmed": "bg-green-500",
      "active": "bg-blue-500",
      "completed": "bg-gray-500",
      "cancelled": "bg-red-500",
      "pending": "bg-yellow-500",
    };
    const labels: Record<string, string> = {
      "confirmed": "مؤكد",
      "active": "نشط",
      "completed": "منتهي",
      "cancelled": "ملغي",
      "pending": "قيد الانتظار",
    };
    return (
      <Badge className={colors[status] || "bg-gray-500"}>
        {labels[status] || status}
      </Badge>
    );
  };

  if (isLoadingHalls || isLoadingBookings || isLoadingMembers) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">حجوزات القاعات</h1>
            <p className="text-gray-600 mt-1">إدارة القاعات وحجوزاتها</p>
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
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddHall}>
              <Plus className="w-5 h-5 ml-2" />
              إضافة قاعة
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleAddBooking}>
              <Plus className="w-5 h-5 ml-2" />
              حجز جديد
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي القاعات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.totalHalls}</div>
              <p className="text-sm text-gray-500 mt-1">قاعة</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">حجوزات اليوم</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.todayBookings}</div>
              <p className="text-sm text-gray-500 mt-1">حجز</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الحجوزات النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{stats.activeBookings}</div>
              <p className="text-sm text-gray-500 mt-1">حجز نشط</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي السعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{stats.totalCapacity}</div>
              <p className="text-sm text-gray-500 mt-1">شخص</p>
            </CardContent>
          </Card>
        </div>

        {/* Halls List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              القاعات المتاحة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {halls.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                لا توجد قاعات مسجلة
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {halls.map((hall: Hall) => (
                  <Card key={hall.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold">{hall.name}</h3>
                          <p className="text-sm text-gray-600">رقم القاعة: {hall.hallNumber}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEditHall(hall)} title="تعديل">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteHall(hall)} title="حذف">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span>السعة: {hall.capacity} شخص</span>
                        </div>
                        {hall.description && (
                          <p className="text-gray-600">{hall.description}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bookings List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {filterType === "all" ? "جميع الحجوزات" : 
               filterType === "today" ? `حجوزات اليوم - ${format(new Date(), "PPP", { locale: ar })}` :
               filterType === "week" ? "حجوزات هذا الأسبوع" :
               "حجوزات هذا الشهر"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                لا توجد حجوزات {filterType === "all" ? "" : "للفترة المحددة"}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking: HallBooking) => (
                  <Card key={booking.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{booking.hall?.name || "قاعة غير معروفة"}</h3>
                            {getStatusBadge(booking.status)}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>رقم القاعة: {booking.hall?.hallNumber || "N/A"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{format(new Date(booking.bookingDate), "PPP", { locale: ar })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>{booking.startTime.substring(0, 5)} - {booking.endTime.substring(0, 5)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              <span>{booking.numberOfPeople} شخص</span>
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            <strong>العميل:</strong> {booking.member ? `${booking.member.name} (${booking.member.memberCode})` : booking.customerName || "غير محدد"}
                          </div>
                          {booking.notes && (
                            <div className="mt-2 text-sm text-gray-600">
                              <strong>ملاحظات:</strong> {booking.notes}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEditBooking(booking)} title="تعديل">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteBooking(booking)} title="حذف">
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

        {/* Add Hall Dialog */}
        <Dialog open={isAddHallDialogOpen} onOpenChange={setIsAddHallDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة قاعة جديدة</DialogTitle>
              <DialogDescription>
                أدخل بيانات القاعة الجديدة
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="hall-name">اسم القاعة *</Label>
                <Input
                  id="hall-name"
                  value={hallFormData.name}
                  onChange={(e) => setHallFormData({...hallFormData, name: e.target.value})}
                  placeholder="مثال: قاعة اليوغا"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hall-number">رقم القاعة *</Label>
                <Input
                  id="hall-number"
                  value={hallFormData.hallNumber}
                  onChange={(e) => setHallFormData({...hallFormData, hallNumber: e.target.value})}
                  placeholder="مثال: H001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hall-capacity">السعة (عدد الأشخاص) *</Label>
                <Input
                  id="hall-capacity"
                  type="number"
                  value={hallFormData.capacity}
                  onChange={(e) => setHallFormData({...hallFormData, capacity: e.target.value})}
                  placeholder="مثال: 50"
                  min="1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hall-description">الوصف</Label>
                <Textarea
                  id="hall-description"
                  value={hallFormData.description}
                  onChange={(e) => setHallFormData({...hallFormData, description: e.target.value})}
                  placeholder="وصف القاعة"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddHallDialogOpen(false)} disabled={isCreatingHall}>
                إلغاء
              </Button>
              <Button onClick={handleSaveAddHall} className="bg-blue-600 hover:bg-blue-700" disabled={isCreatingHall}>
                {isCreatingHall ? (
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

        {/* Edit Hall Dialog */}
        <Dialog open={isEditHallDialogOpen} onOpenChange={setIsEditHallDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>تعديل القاعة</DialogTitle>
              <DialogDescription>
                قم بتعديل بيانات القاعة
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-hall-name">اسم القاعة *</Label>
                <Input
                  id="edit-hall-name"
                  value={hallFormData.name}
                  onChange={(e) => setHallFormData({...hallFormData, name: e.target.value})}
                  placeholder="مثال: قاعة اليوغا"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-hall-number">رقم القاعة *</Label>
                <Input
                  id="edit-hall-number"
                  value={hallFormData.hallNumber}
                  onChange={(e) => setHallFormData({...hallFormData, hallNumber: e.target.value})}
                  placeholder="مثال: H001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-hall-capacity">السعة (عدد الأشخاص) *</Label>
                <Input
                  id="edit-hall-capacity"
                  type="number"
                  value={hallFormData.capacity}
                  onChange={(e) => setHallFormData({...hallFormData, capacity: e.target.value})}
                  placeholder="مثال: 50"
                  min="1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-hall-description">الوصف</Label>
                <Textarea
                  id="edit-hall-description"
                  value={hallFormData.description}
                  onChange={(e) => setHallFormData({...hallFormData, description: e.target.value})}
                  placeholder="وصف القاعة"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditHallDialogOpen(false)} disabled={isUpdatingHall}>
                إلغاء
              </Button>
              <Button onClick={handleSaveEditHall} className="bg-blue-600 hover:bg-blue-700" disabled={isUpdatingHall}>
                {isUpdatingHall ? (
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

        {/* Delete Hall Dialog */}
        <Dialog open={isDeleteHallDialogOpen} onOpenChange={setIsDeleteHallDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تأكيد الحذف</DialogTitle>
              <DialogDescription>
                هل أنت متأكد من حذف القاعة "{selectedHall?.name}"؟ لا يمكن التراجع عن هذا الإجراء.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteHallDialogOpen(false)} disabled={isDeletingHall}>
                إلغاء
              </Button>
              <Button variant="destructive" onClick={handleConfirmDeleteHall} disabled={isDeletingHall}>
                {isDeletingHall ? (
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

        {/* Add Booking Dialog */}
        <Dialog open={isAddBookingDialogOpen} onOpenChange={setIsAddBookingDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>حجز قاعة جديدة</DialogTitle>
              <DialogDescription>
                أدخل بيانات الحجز الجديد
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="booking-hall">القاعة *</Label>
                <Select value={bookingFormData.hallId} onValueChange={(value) => setBookingFormData({...bookingFormData, hallId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر القاعة" />
                  </SelectTrigger>
                  <SelectContent>
                    {halls.map((hall: Hall) => (
                      <SelectItem key={hall.id} value={hall.id.toString()}>
                        {hall.name} - {hall.hallNumber} (سعة: {hall.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="booking-member">العضو (اختياري)</Label>
                <Select value={bookingFormData.memberId || "none"} onValueChange={(value) => setBookingFormData({...bookingFormData, memberId: value === "none" ? "" : value, customerName: value === "none" ? bookingFormData.customerName : ""})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">لا يوجد</SelectItem>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name} ({member.memberCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {!bookingFormData.memberId && (
                <div className="space-y-2">
                  <Label htmlFor="booking-customer-name">اسم العميل *</Label>
                  <Input
                    id="booking-customer-name"
                    value={bookingFormData.customerName}
                    onChange={(e) => setBookingFormData({...bookingFormData, customerName: e.target.value})}
                    placeholder="اسم العميل"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="booking-date">تاريخ الحجز *</Label>
                  <Input
                    id="booking-date"
                    type="date"
                    value={bookingFormData.bookingDate}
                    onChange={(e) => setBookingFormData({...bookingFormData, bookingDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="booking-people">عدد الأشخاص *</Label>
                  <Input
                    id="booking-people"
                    type="number"
                    value={bookingFormData.numberOfPeople}
                    onChange={(e) => setBookingFormData({...bookingFormData, numberOfPeople: e.target.value})}
                    placeholder="1"
                    min="1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="booking-start-time">وقت البدء *</Label>
                  <Input
                    id="booking-start-time"
                    type="time"
                    value={bookingFormData.startTime}
                    onChange={(e) => setBookingFormData({...bookingFormData, startTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="booking-end-time">وقت الانتهاء *</Label>
                  <Input
                    id="booking-end-time"
                    type="time"
                    value={bookingFormData.endTime}
                    onChange={(e) => setBookingFormData({...bookingFormData, endTime: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="booking-notes">ملاحظات</Label>
                <Textarea
                  id="booking-notes"
                  value={bookingFormData.notes}
                  onChange={(e) => setBookingFormData({...bookingFormData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddBookingDialogOpen(false)} disabled={isCreatingBooking}>
                إلغاء
              </Button>
              <Button onClick={handleSaveAddBooking} className="bg-green-600 hover:bg-green-700" disabled={isCreatingBooking}>
                {isCreatingBooking ? (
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

        {/* Edit Booking Dialog */}
        <Dialog open={isEditBookingDialogOpen} onOpenChange={setIsEditBookingDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل الحجز</DialogTitle>
              <DialogDescription>
                قم بتعديل بيانات الحجز
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-booking-hall">القاعة *</Label>
                <Select value={bookingFormData.hallId} onValueChange={(value) => setBookingFormData({...bookingFormData, hallId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر القاعة" />
                  </SelectTrigger>
                  <SelectContent>
                    {halls.map((hall: Hall) => (
                      <SelectItem key={hall.id} value={hall.id.toString()}>
                        {hall.name} - {hall.hallNumber} (سعة: {hall.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-booking-member">العضو (اختياري)</Label>
                <Select value={bookingFormData.memberId || "none"} onValueChange={(value) => setBookingFormData({...bookingFormData, memberId: value === "none" ? "" : value, customerName: value === "none" ? bookingFormData.customerName : ""})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">لا يوجد</SelectItem>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name} ({member.memberCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {!bookingFormData.memberId && (
                <div className="space-y-2">
                  <Label htmlFor="edit-booking-customer-name">اسم العميل *</Label>
                  <Input
                    id="edit-booking-customer-name"
                    value={bookingFormData.customerName}
                    onChange={(e) => setBookingFormData({...bookingFormData, customerName: e.target.value})}
                    placeholder="اسم العميل"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-booking-date">تاريخ الحجز *</Label>
                  <Input
                    id="edit-booking-date"
                    type="date"
                    value={bookingFormData.bookingDate}
                    onChange={(e) => setBookingFormData({...bookingFormData, bookingDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-booking-people">عدد الأشخاص *</Label>
                  <Input
                    id="edit-booking-people"
                    type="number"
                    value={bookingFormData.numberOfPeople}
                    onChange={(e) => setBookingFormData({...bookingFormData, numberOfPeople: e.target.value})}
                    placeholder="1"
                    min="1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-booking-start-time">وقت البدء *</Label>
                  <Input
                    id="edit-booking-start-time"
                    type="time"
                    value={bookingFormData.startTime}
                    onChange={(e) => setBookingFormData({...bookingFormData, startTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-booking-end-time">وقت الانتهاء *</Label>
                  <Input
                    id="edit-booking-end-time"
                    type="time"
                    value={bookingFormData.endTime}
                    onChange={(e) => setBookingFormData({...bookingFormData, endTime: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-booking-notes">ملاحظات</Label>
                <Textarea
                  id="edit-booking-notes"
                  value={bookingFormData.notes}
                  onChange={(e) => setBookingFormData({...bookingFormData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditBookingDialogOpen(false)} disabled={isUpdatingBooking}>
                إلغاء
              </Button>
              <Button onClick={handleSaveEditBooking} className="bg-green-600 hover:bg-green-700" disabled={isUpdatingBooking}>
                {isUpdatingBooking ? (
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

        {/* Delete Booking Dialog */}
        <Dialog open={isDeleteBookingDialogOpen} onOpenChange={setIsDeleteBookingDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تأكيد الإلغاء</DialogTitle>
              <DialogDescription>
                هل أنت متأكد من إلغاء هذا الحجز؟ لا يمكن التراجع عن هذا الإجراء.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteBookingDialogOpen(false)} disabled={isDeletingBooking}>
                إلغاء
              </Button>
              <Button variant="destructive" onClick={handleConfirmDeleteBooking} disabled={isDeletingBooking}>
                {isDeletingBooking ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري الإلغاء...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 ml-2" />
                    إلغاء الحجز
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

export default RoomBookings;

