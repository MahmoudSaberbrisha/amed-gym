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
  useGetAllInbodyQuery,
  useCreateInbodyMutation,
  useUpdateInbodyMutation,
  useDeleteInbodyMutation,
} from "@/services/inbodyApi";
import {
  useGetAllMembersQuery,
} from "@/services/membersApi";
import {
  Activity, Plus, Save, Search, Edit, Trash2, Filter,
  Calendar, User, TrendingUp, TrendingDown, Loader2, XCircle
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const InBodyManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMember, setFilterMember] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedInbody, setSelectedInbody] = useState<any>(null);
  const [formData, setFormData] = useState({
    memberId: "",
    measurementDate: "",
    weight: "",
    bodyFat: "",
    muscleMass: "",
    bmi: "",
    notes: ""
  });

  const { toast } = useToast();

  // جلب البيانات من API
  const { data: inbodyData, isLoading: inbodyLoading, refetch: refetchInbody } = useGetAllInbodyQuery({
    memberId: filterMember !== "all" ? filterMember : undefined,
  });
  const inbodyRecords = Array.isArray(inbodyData?.data) ? inbodyData.data : [];

  const { data: membersData, isLoading: membersLoading } = useGetAllMembersQuery({});
  const members = Array.isArray(membersData?.data) ? membersData.data : [];

  // Mutations
  const [createInbody, { isLoading: isCreating }] = useCreateInbodyMutation();
  const [updateInbody, { isLoading: isUpdating }] = useUpdateInbodyMutation();
  const [deleteInbody, { isLoading: isDeleting }] = useDeleteInbodyMutation();

  // فلترة السجلات
  const filteredRecords = useMemo(() => {
    return inbodyRecords.filter(record => {
      const memberName = record.member?.name || "";
      const memberCode = record.member?.memberCode || "";
      const matchesSearch = !searchQuery ||
        memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memberCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    });
  }, [inbodyRecords, searchQuery]);

  // إحصائيات
  const stats = useMemo(() => {
    const total = filteredRecords.length;
    const today = format(new Date(), "yyyy-MM-dd");
    const todayRecords = filteredRecords.filter(r => r.measurementDate === today).length;
    const avgWeight = filteredRecords.length > 0
      ? filteredRecords.reduce((sum, r) => sum + (parseFloat(r.weight) || 0), 0) / filteredRecords.length
      : 0;
    const avgBodyFat = filteredRecords.length > 0
      ? filteredRecords.reduce((sum, r) => sum + (parseFloat(r.bodyFat) || 0), 0) / filteredRecords.length
      : 0;

    return {
      total,
      todayRecords,
      avgWeight: avgWeight.toFixed(2),
      avgBodyFat: avgBodyFat.toFixed(2),
    };
  }, [filteredRecords]);

  const handleAdd = () => {
    setFormData({
      memberId: "",
      measurementDate: format(new Date(), "yyyy-MM-dd"),
      weight: "",
      bodyFat: "",
      muscleMass: "",
      bmi: "",
      notes: ""
    });
    setIsAddDialogOpen(true);
  };

  const handleEdit = (record: any) => {
    setSelectedInbody(record);
    setFormData({
      memberId: record.memberId?.toString() || "",
      measurementDate: record.measurementDate || "",
      weight: record.weight?.toString() || "",
      bodyFat: record.bodyFat?.toString() || "",
      muscleMass: record.muscleMass?.toString() || "",
      bmi: record.bmi?.toString() || "",
      notes: record.notes || ""
    });
    setIsEditDialogOpen(true);
  };

  const handleView = (record: any) => {
    setSelectedInbody(record);
    setIsViewDialogOpen(true);
  };

  const handleDelete = (record: any) => {
    setSelectedInbody(record);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveAdd = async () => {
    if (!formData.memberId || !formData.measurementDate) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة (العضو، تاريخ القياس)",
        variant: "destructive"
      });
      return;
    }

    try {
      await createInbody({
        memberId: parseInt(formData.memberId),
        measurementDate: formData.measurementDate,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        bodyFat: formData.bodyFat ? parseFloat(formData.bodyFat) : null,
        muscleMass: formData.muscleMass ? parseFloat(formData.muscleMass) : null,
        bmi: formData.bmi ? parseFloat(formData.bmi) : null,
        notes: formData.notes || null,
      }).unwrap();

      setIsAddDialogOpen(false);
      toast({
        title: "نجح",
        description: "تم إضافة سجل InBody بنجاح"
      });
      refetchInbody();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء إضافة السجل",
        variant: "destructive"
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!formData.memberId || !formData.measurementDate) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateInbody({
        id: selectedInbody.id,
        memberId: parseInt(formData.memberId),
        measurementDate: formData.measurementDate,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        bodyFat: formData.bodyFat ? parseFloat(formData.bodyFat) : null,
        muscleMass: formData.muscleMass ? parseFloat(formData.muscleMass) : null,
        bmi: formData.bmi ? parseFloat(formData.bmi) : null,
        notes: formData.notes || null,
      }).unwrap();

      setIsEditDialogOpen(false);
      setSelectedInbody(null);
      toast({
        title: "نجح",
        description: "تم تحديث سجل InBody بنجاح"
      });
      refetchInbody();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء تحديث السجل",
        variant: "destructive"
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteInbody(selectedInbody.id).unwrap();
      setIsDeleteDialogOpen(false);
      setSelectedInbody(null);
      toast({
        title: "نجح",
        description: "تم حذف سجل InBody بنجاح"
      });
      refetchInbody();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "حدث خطأ أثناء حذف السجل",
        variant: "destructive"
      });
    }
  };

  // حساب BMI تلقائياً إذا كان الوزن والطول متوفرين
  const calculateBMI = (weight: string, height?: number) => {
    if (!weight || !height || height === 0) return "";
    const weightNum = parseFloat(weight);
    if (!weightNum) return "";
    const heightInMeters = height / 100;
    const bmi = weightNum / (heightInMeters * heightInMeters);
    return bmi.toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* العنوان والبحث */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة InBody</h1>
            <p className="text-gray-600 mt-1">إدارة قياسات InBody للأعضاء</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="البحث عن عضو..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              فلتر
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAdd}>
              <Plus className="w-5 h-5 ml-2" />
              إضافة قياس جديد
            </Button>
          </div>
        </div>

        {/* البطاقات الإحصائية */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>إجمالي القياسات</span>
                <Activity className="w-5 h-5 text-blue-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
              <p className="text-sm text-gray-500 mt-1">قياس مسجل</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>قياسات اليوم</span>
                <Calendar className="w-5 h-5 text-green-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.todayRecords}</div>
              <p className="text-sm text-gray-500 mt-1">قياس جديد</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>متوسط الوزن</span>
                <TrendingUp className="w-5 h-5 text-orange-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{stats.avgWeight}</div>
              <p className="text-sm text-gray-500 mt-1">كجم</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>متوسط دهون الجسم</span>
                <Activity className="w-5 h-5 text-purple-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{stats.avgBodyFat}%</div>
              <p className="text-sm text-gray-500 mt-1">نسبة مئوية</p>
            </CardContent>
          </Card>
        </div>

        {/* الفلاتر */}
        {showFilters && (
          <Card className="border-2 border-blue-200 bg-blue-50/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-blue-600" />
                  الفلاتر
                </span>
                <Button variant="ghost" size="sm" onClick={() => {
                  setFilterMember("all");
                }}>
                  <XCircle className="w-4 h-4 ml-1" />
                  إعادة تعيين
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>العضو</Label>
                  {membersLoading ? (
                    <div className="text-sm text-gray-500">جاري التحميل...</div>
                  ) : (
                    <Select value={filterMember} onValueChange={setFilterMember}>
                      <SelectTrigger>
                        <SelectValue placeholder="جميع الأعضاء" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الأعضاء</SelectItem>
                        {members.map((member: any) => (
                          <SelectItem key={member.id} value={member.id.toString()}>
                            {member.name} - {member.memberCode}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* قائمة القياسات */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              سجلات InBody ({filteredRecords.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {inbodyLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>لا توجد سجلات InBody</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">العضو</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">تاريخ القياس</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">الوزن (كجم)</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">دهون الجسم (%)</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">كتلة العضلات (كجم)</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">BMI</th>
                      <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record: any) => (
                      <tr key={record.id} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div>
                            <div className="font-semibold">{record.member?.name || "-"}</div>
                            <div className="text-sm text-gray-500">{record.member?.memberCode || ""}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">
                          {record.measurementDate ? format(new Date(record.measurementDate), "PPP", { locale: ar }) : "-"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">{record.weight || "-"}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">{record.bodyFat || "-"}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">{record.muscleMass || "-"}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">{record.bmi || "-"}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex gap-2 justify-end">
                            <Button variant="ghost" size="sm" onClick={() => handleView(record)} title="عرض">
                              <User className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(record)} title="تعديل">
                              <Edit className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(record)} title="حذف">
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog إضافة قياس جديد */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة قياس InBody جديد</DialogTitle>
              <DialogDescription>
                أدخل بيانات القياس الجديد
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="memberId">العضو *</Label>
                {membersLoading ? (
                  <div className="text-sm text-gray-500">جاري التحميل...</div>
                ) : (
                  <Select value={formData.memberId} onValueChange={(value) => setFormData({...formData, memberId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر العضو" />
                    </SelectTrigger>
                    <SelectContent>
                      {members.map((member: any) => (
                        <SelectItem key={member.id} value={member.id.toString()}>
                          {member.name} - {member.memberCode}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="measurementDate">تاريخ القياس *</Label>
                <Input
                  id="measurementDate"
                  type="date"
                  value={formData.measurementDate}
                  onChange={(e) => setFormData({...formData, measurementDate: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">الوزن (كجم)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.01"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="الوزن بالكيلوجرام"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bodyFat">دهون الجسم (%)</Label>
                  <Input
                    id="bodyFat"
                    type="number"
                    step="0.01"
                    value={formData.bodyFat}
                    onChange={(e) => setFormData({...formData, bodyFat: e.target.value})}
                    placeholder="نسبة دهون الجسم"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="muscleMass">كتلة العضلات (كجم)</Label>
                  <Input
                    id="muscleMass"
                    type="number"
                    step="0.01"
                    value={formData.muscleMass}
                    onChange={(e) => setFormData({...formData, muscleMass: e.target.value})}
                    placeholder="كتلة العضلات"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bmi">BMI</Label>
                  <Input
                    id="bmi"
                    type="number"
                    step="0.01"
                    value={formData.bmi}
                    onChange={(e) => setFormData({...formData, bmi: e.target.value})}
                    placeholder="مؤشر كتلة الجسم"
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
              <Button onClick={handleSaveAdd} className="bg-blue-600 hover:bg-blue-700" disabled={isCreating}>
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

        {/* Dialog تعديل قياس */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل قياس InBody</DialogTitle>
              <DialogDescription>
                قم بتعديل بيانات القياس
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-memberId">العضو *</Label>
                <Select value={formData.memberId} onValueChange={(value) => setFormData({...formData, memberId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name} - {member.memberCode}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-measurementDate">تاريخ القياس *</Label>
                <Input
                  id="edit-measurementDate"
                  type="date"
                  value={formData.measurementDate}
                  onChange={(e) => setFormData({...formData, measurementDate: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-weight">الوزن (كجم)</Label>
                  <Input
                    id="edit-weight"
                    type="number"
                    step="0.01"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="الوزن بالكيلوجرام"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-bodyFat">دهون الجسم (%)</Label>
                  <Input
                    id="edit-bodyFat"
                    type="number"
                    step="0.01"
                    value={formData.bodyFat}
                    onChange={(e) => setFormData({...formData, bodyFat: e.target.value})}
                    placeholder="نسبة دهون الجسم"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-muscleMass">كتلة العضلات (كجم)</Label>
                  <Input
                    id="edit-muscleMass"
                    type="number"
                    step="0.01"
                    value={formData.muscleMass}
                    onChange={(e) => setFormData({...formData, muscleMass: e.target.value})}
                    placeholder="كتلة العضلات"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-bmi">BMI</Label>
                  <Input
                    id="edit-bmi"
                    type="number"
                    step="0.01"
                    value={formData.bmi}
                    onChange={(e) => setFormData({...formData, bmi: e.target.value})}
                    placeholder="مؤشر كتلة الجسم"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-notes">ملاحظات</Label>
                <Textarea
                  id="edit-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isUpdating}>
                إلغاء
              </Button>
              <Button onClick={handleSaveEdit} className="bg-blue-600 hover:bg-blue-700" disabled={isUpdating}>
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

        {/* Dialog عرض التفاصيل */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                تفاصيل قياس InBody
              </DialogTitle>
            </DialogHeader>
            {selectedInbody && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">العضو</Label>
                    <p className="mt-1">{selectedInbody.member?.name || "-"}</p>
                    <p className="text-sm text-gray-500">{selectedInbody.member?.memberCode || ""}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">تاريخ القياس</Label>
                    <p className="mt-1">
                      {selectedInbody.measurementDate ? format(new Date(selectedInbody.measurementDate), "PPP", { locale: ar }) : "-"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">الوزن</Label>
                    <p className="mt-1">{selectedInbody.weight ? `${selectedInbody.weight} كجم` : "-"}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">دهون الجسم</Label>
                    <p className="mt-1">{selectedInbody.bodyFat ? `${selectedInbody.bodyFat}%` : "-"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">كتلة العضلات</Label>
                    <p className="mt-1">{selectedInbody.muscleMass ? `${selectedInbody.muscleMass} كجم` : "-"}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">BMI</Label>
                    <p className="mt-1">{selectedInbody.bmi || "-"}</p>
                  </div>
                </div>
                {selectedInbody.notes && (
                  <div>
                    <Label className="text-sm font-semibold text-gray-600">ملاحظات</Label>
                    <p className="mt-1">{selectedInbody.notes}</p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                إغلاق
              </Button>
              <Button onClick={() => {
                setIsViewDialogOpen(false);
                handleEdit(selectedInbody);
              }} className="bg-blue-600 hover:bg-blue-700">
                <Edit className="w-4 h-4 ml-2" />
                تعديل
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
                هل أنت متأكد من حذف قياس InBody للعضو "{selectedInbody?.member?.name}"؟ هذا الإجراء لا يمكن التراجع عنه.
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

export default InBodyManagement;

