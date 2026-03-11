import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import {
  FileText, Plus, Search, Edit, Trash2, Loader2, Calendar, Clock, User, Users, Printer
} from "lucide-react";
import { 
  useGetAllInbodyInvoicesQuery, 
  useCreateInbodyInvoiceMutation, 
  useUpdateInbodyInvoiceMutation, 
  useDeleteInbodyInvoiceMutation,
  useGetInbodyInvoiceStatisticsQuery
} from "@/services/inbodyInvoicesApi";
import { useGetAllMembersQuery } from "@/services/membersApi";
import { useGetAllServicesQuery } from "@/services/serviceApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";
import { InBodyInvoicePrint } from "@/components/InBodyInvoicePrint";

const InBodyInvoices = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [printData, setPrintData] = useState<any>(null);
  const [isMember, setIsMember] = useState<boolean>(true);
  const [formData, setFormData] = useState({
    memberId: "",
    customerName: "",
    serviceId: "",
    branchId: "",
    price: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    invoiceTime: new Date().toTimeString().slice(0, 5), // HH:mm format
    notes: "",
    status: "paid", // Default status
  });
  const { toast } = useToast();

  // API Hooks
  const { data: invoicesData, isLoading: isLoadingInvoices, refetch: refetchInvoices } = useGetAllInbodyInvoicesQuery({});
  const { data: membersData } = useGetAllMembersQuery({});
  const { data: servicesData } = useGetAllServicesQuery({});
  const { data: branchesData } = useGetAllBranchesQuery({});
  const { data: statisticsData } = useGetInbodyInvoiceStatisticsQuery({});

  const [createInvoice, { isLoading: isCreatingInvoice }] = useCreateInbodyInvoiceMutation();
  const [updateInvoice, { isLoading: isUpdatingInvoice }] = useUpdateInbodyInvoiceMutation();
  const [deleteInvoice, { isLoading: isDeletingInvoice }] = useDeleteInbodyInvoiceMutation();

  // Transform data
  const invoices = (() => {
    if (Array.isArray(invoicesData?.data?.invoices)) {
      return invoicesData.data.invoices;
    } else if (Array.isArray(invoicesData?.invoices)) {
      return invoicesData.invoices;
    } else if (Array.isArray(invoicesData?.data)) {
      return invoicesData.data;
    } else if (Array.isArray(invoicesData)) {
      return invoicesData;
    }
    return [];
  })();

  const members = (() => {
    if (Array.isArray(membersData?.data)) {
      return membersData.data;
    } else if (Array.isArray(membersData?.data?.members)) {
      return membersData.data.members;
    } else if (Array.isArray(membersData?.members)) {
      return membersData.members;
    }
    return [];
  })();

  const services = (() => {
    let servicesList: any[] = [];
    if (servicesData?.data?.services?.services && Array.isArray(servicesData.data.services.services)) {
      servicesList = servicesData.data.services.services;
    } else if (servicesData?.data?.services && Array.isArray(servicesData.data.services)) {
      servicesList = servicesData.data.services;
    } else if (servicesData?.services?.services && Array.isArray(servicesData.services.services)) {
      servicesList = servicesData.services.services;
    } else if (servicesData?.services && Array.isArray(servicesData.services)) {
      servicesList = servicesData.services;
    } else if (Array.isArray(servicesData?.data)) {
      servicesList = servicesData.data;
    } else if (Array.isArray(servicesData)) {
      servicesList = servicesData;
    }
    return servicesList.filter((s: any) => s.isActive !== false);
  })();

  const branches = (() => {
    if (Array.isArray(branchesData?.data?.branches)) {
      return branchesData.data.branches;
    } else if (Array.isArray(branchesData?.branches)) {
      return branchesData.branches;
    } else if (Array.isArray(branchesData?.data)) {
      return branchesData.data;
    } else if (Array.isArray(branchesData)) {
      return branchesData;
    }
    return [];
  })();

  const statistics = statisticsData?.data || {};

  // Filter invoices
  const filteredInvoices = invoices.filter((invoice: any) => {
    const searchLower = searchQuery.toLowerCase();
    const invoiceNumber = invoice.invoiceNumber?.toLowerCase() || "";
    const customerName = (invoice.isMember ? invoice.member?.name : invoice.customerName)?.toLowerCase() || "";
    return invoiceNumber.includes(searchLower) || customerName.includes(searchLower);
  });

  const handleAdd = () => {
    setIsMember(true);
    setFormData({
      memberId: "",
      customerName: "",
      serviceId: "",
      branchId: "",
      price: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      invoiceTime: new Date().toTimeString().slice(0, 5),
      notes: "",
    });
    setIsAddDialogOpen(true);
  };

  const handleEdit = (invoice: any) => {
    setSelectedInvoice(invoice);
    setIsMember(invoice.isMember);
    setFormData({
      memberId: invoice.memberId?.toString() || "",
      customerName: invoice.customerName || "",
      serviceId: invoice.serviceId?.toString() || "",
      branchId: invoice.branchId?.toString() || "",
      price: invoice.price?.toString() || "",
      invoiceDate: invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      invoiceTime: invoice.invoiceTime || new Date().toTimeString().slice(0, 5),
      notes: invoice.notes || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (invoice: any) => {
    setSelectedInvoice(invoice);
    setIsDeleteDialogOpen(true);
  };

  const handlePrint = (invoice: any) => {
    const printInvoiceData = {
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      invoiceTime: invoice.invoiceTime,
      customerName: invoice.isMember ? invoice.member?.name : invoice.customerName,
      memberCode: invoice.member?.memberCode || invoice.member?.phone,
      serviceName: invoice.service?.arabicName || invoice.service?.englishName,
      branchName: invoice.branch?.arabicName || invoice.branch?.englishName,
      price: invoice.price,
      status: invoice.status,
      notes: invoice.notes,
      isMember: invoice.isMember,
      employeeName: "Reception", // You can get this from user context if available
    };
    setPrintData(printInvoiceData);
    setIsPrintDialogOpen(true);
  };

  const handleServiceChange = (serviceId: string) => {
    const service = services.find((s: any) => s.id.toString() === serviceId);
    if (service) {
      setFormData({
        ...formData,
        serviceId,
        price: service.price?.toString() || "",
      });
    }
  };

  const handleSaveAdd = async () => {
    if (!formData.serviceId || !formData.branchId || !formData.price || !formData.invoiceDate || !formData.invoiceTime) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    if (isMember && !formData.memberId) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار العضو",
        variant: "destructive"
      });
      return;
    }

    if (!isMember && !formData.customerName.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسم العميل",
        variant: "destructive"
      });
      return;
    }

    try {
      const result = await createInvoice({
        isMember,
        memberId: isMember ? parseInt(formData.memberId) : null,
        customerName: isMember ? null : formData.customerName.trim(),
        serviceId: parseInt(formData.serviceId),
        branchId: parseInt(formData.branchId),
        price: parseFloat(formData.price),
        invoiceDate: formData.invoiceDate,
        invoiceTime: formData.invoiceTime,
        notes: formData.notes || null,
        status: formData.status || "paid",
      }).unwrap();
      
      setIsAddDialogOpen(false);
      setFormData({
        memberId: "",
        customerName: "",
        serviceId: "",
        branchId: "",
        price: "",
        invoiceDate: new Date().toISOString().split('T')[0],
        invoiceTime: new Date().toTimeString().slice(0, 5),
        notes: "",
        status: "paid",
      });
      
      setTimeout(() => {
        refetchInvoices();
      }, 500);
      
      toast({
        title: "نجح",
        description: "تم إنشاء الفاتورة بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || error?.message || "فشل إنشاء الفاتورة",
        variant: "destructive"
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!formData.serviceId || !formData.branchId || !formData.price || !formData.invoiceDate || !formData.invoiceTime) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    if (isMember && !formData.memberId) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار العضو",
        variant: "destructive"
      });
      return;
    }

    if (!isMember && !formData.customerName.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسم العميل",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateInvoice({
        id: selectedInvoice.id,
        isMember,
        memberId: isMember ? parseInt(formData.memberId) : null,
        customerName: isMember ? null : formData.customerName.trim(),
        serviceId: parseInt(formData.serviceId),
        branchId: parseInt(formData.branchId),
        price: parseFloat(formData.price),
        invoiceDate: formData.invoiceDate,
        invoiceTime: formData.invoiceTime,
        notes: formData.notes || null,
        status: formData.status || "paid",
      }).unwrap();
      
      setIsEditDialogOpen(false);
      setSelectedInvoice(null);
      toast({
        title: "نجح",
        description: "تم تحديث الفاتورة بنجاح"
      });
      refetchInvoices();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل تحديث الفاتورة",
        variant: "destructive"
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteInvoice(selectedInvoice.id).unwrap();
      setIsDeleteDialogOpen(false);
      setSelectedInvoice(null);
      toast({
        title: "نجح",
        description: "تم حذف الفاتورة بنجاح"
      });
      refetchInvoices();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل حذف الفاتورة",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-6 h-6" />
              فواتير InBody
            </CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 ml-2" />
              فاتورة جديدة
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Statistics */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{statistics.totalInvoices || 0}</div>
                <p className="text-xs text-muted-foreground">إجمالي الفواتير</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{statistics.totalRevenue?.toLocaleString() || 0} ج.م</div>
                <p className="text-xs text-muted-foreground">إجمالي الإيرادات</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{statistics.thisMonthInvoices || 0}</div>
                <p className="text-xs text-muted-foreground">فواتير هذا الشهر</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{statistics.averageInvoice?.toFixed(2) || 0} ج.م</div>
                <p className="text-xs text-muted-foreground">متوسط الفاتورة</p>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="البحث برقم الفاتورة أو اسم العميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right py-3 px-4">رقم الفاتورة</th>
                  <th className="text-right py-3 px-4">العميل</th>
                  <th className="text-right py-3 px-4">الخدمة</th>
                  <th className="text-right py-3 px-4">الفرع</th>
                  <th className="text-right py-3 px-4">السعر</th>
                  <th className="text-right py-3 px-4">التاريخ</th>
                  <th className="text-right py-3 px-4">الوقت</th>
                  <th className="text-right py-3 px-4">الحالة</th>
                  <th className="text-right py-3 px-4">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingInvoices ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : filteredInvoices.length > 0 ? (
                  filteredInvoices.map((invoice: any) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-medium">{invoice.invoiceNumber}</td>
                      <td className="py-3 px-4">
                        {invoice.isMember ? (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-blue-500" />
                            <span>{invoice.member?.name || "غير محدد"}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-500" />
                            <span>{invoice.customerName || "غير محدد"}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">{invoice.service?.arabicName || invoice.service?.englishName || "غير محدد"}</td>
                      <td className="py-3 px-4">{invoice.branch?.arabicName || invoice.branch?.englishName || "غير محدد"}</td>
                      <td className="py-3 px-4 font-bold text-green-600">{invoice.price ? parseFloat(invoice.price).toLocaleString() : '0'} ج.م</td>
                      <td className="py-3 px-4">{invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString('ar-EG') : 'غير محدد'}</td>
                      <td className="py-3 px-4">{invoice.invoiceTime || 'غير محدد'}</td>
                      <td className="py-3 px-4">
                        <Badge variant={invoice.status === 'paid' ? 'default' : invoice.status === 'cancelled' ? 'destructive' : 'secondary'}>
                          {invoice.status === 'paid' ? 'مدفوعة' : invoice.status === 'cancelled' ? 'ملغاة' : 'قيد الانتظار'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => handlePrint(invoice)} title="طباعة">
                            <Printer className="w-4 h-4 text-green-600" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(invoice)} title="تعديل">
                            <Edit className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(invoice)} title="حذف">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gray-500">
                      لا توجد فواتير
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>إضافة فاتورة InBody جديدة</DialogTitle>
            <DialogDescription>املأ البيانات التالية لإنشاء فاتورة جديدة</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Is Member Radio */}
            <div className="space-y-2">
              <Label>نوع العميل</Label>
              <RadioGroup value={isMember ? "member" : "non-member"} onValueChange={(value) => setIsMember(value === "member")}>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="member" id="member" />
                  <Label htmlFor="member" className="cursor-pointer">عضو</Label>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="non-member" id="non-member" />
                  <Label htmlFor="non-member" className="cursor-pointer">غير عضو</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Member Selection or Customer Name */}
            {isMember ? (
              <div className="space-y-2">
                <Label>العضو *</Label>
                <Select value={formData.memberId} onValueChange={(value) => setFormData({ ...formData, memberId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name || member.arabicName || member.englishName} - {member.memberCode || member.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>اسم العميل *</Label>
                <Input
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="أدخل اسم العميل"
                />
              </div>
            )}

            {/* Service Selection */}
            <div className="space-y-2">
              <Label>الخدمة (الفئة) *</Label>
              <Select value={formData.serviceId} onValueChange={handleServiceChange}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الخدمة" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service: any) => (
                    <SelectItem key={service.id} value={service.id.toString()}>
                      {service.arabicName || service.englishName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Branch Selection */}
            <div className="space-y-2">
              <Label>الفرع *</Label>
              <Select value={formData.branchId} onValueChange={(value) => setFormData({ ...formData, branchId: value })}>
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

            {/* Price */}
            <div className="space-y-2">
              <Label>السعر *</Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="السعر"
                step="0.01"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>التاريخ *</Label>
                <Input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوقت *</Label>
                <Input
                  type="time"
                  value={formData.invoiceTime}
                  onChange={(e) => setFormData({ ...formData, invoiceTime: e.target.value })}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>ملاحظات</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="ملاحظات إضافية"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
            <Button onClick={handleSaveAdd} disabled={isCreatingInvoice}>
              {isCreatingInvoice && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تعديل فاتورة InBody</DialogTitle>
            <DialogDescription>قم بتعديل البيانات التالية</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Is Member Radio */}
            <div className="space-y-2">
              <Label>نوع العميل</Label>
              <RadioGroup value={isMember ? "member" : "non-member"} onValueChange={(value) => setIsMember(value === "member")}>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="member" id="edit-member" />
                  <Label htmlFor="edit-member" className="cursor-pointer">عضو</Label>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="non-member" id="edit-non-member" />
                  <Label htmlFor="edit-non-member" className="cursor-pointer">غير عضو</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Member Selection or Customer Name */}
            {isMember ? (
              <div className="space-y-2">
                <Label>العضو *</Label>
                <Select value={formData.memberId} onValueChange={(value) => setFormData({ ...formData, memberId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name || member.arabicName || member.englishName} - {member.memberCode || member.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>اسم العميل *</Label>
                <Input
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="أدخل اسم العميل"
                />
              </div>
            )}

            {/* Service Selection */}
            <div className="space-y-2">
              <Label>الخدمة (الفئة) *</Label>
              <Select value={formData.serviceId} onValueChange={handleServiceChange}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الخدمة" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service: any) => (
                    <SelectItem key={service.id} value={service.id.toString()}>
                      {service.arabicName || service.englishName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Branch Selection */}
            <div className="space-y-2">
              <Label>الفرع *</Label>
              <Select value={formData.branchId} onValueChange={(value) => setFormData({ ...formData, branchId: value })}>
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

            {/* Price */}
            <div className="space-y-2">
              <Label>السعر *</Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="السعر"
                step="0.01"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>التاريخ *</Label>
                <Input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوقت *</Label>
                <Input
                  type="time"
                  value={formData.invoiceTime}
                  onChange={(e) => setFormData({ ...formData, invoiceTime: e.target.value })}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>ملاحظات</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="ملاحظات إضافية"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>إلغاء</Button>
            <Button onClick={handleSaveEdit} disabled={isUpdatingInvoice}>
              {isUpdatingInvoice && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
            <DialogDescription>
              هل أنت متأكد من حذف فاتورة {selectedInvoice?.invoiceNumber}؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>إلغاء</Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeletingInvoice}>
              {isDeletingInvoice && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Invoice Dialog */}
      {printData && (
        <InBodyInvoicePrint
          open={isPrintDialogOpen}
          onOpenChange={setIsPrintDialogOpen}
          invoiceData={printData}
        />
      )}
    </div>
  );
};

export default InBodyInvoices;

