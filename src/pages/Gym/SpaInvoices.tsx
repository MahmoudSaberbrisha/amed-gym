import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";
import {
  Receipt, Plus, Search, Edit, Trash2, Loader2, FileText, Calendar, User, Printer
} from "lucide-react";
import { 
  useGetAllSpaInvoicesQuery, 
  useCreateSpaInvoiceMutation, 
  useUpdateSpaInvoiceMutation, 
  useDeleteSpaInvoiceMutation,
  useGetSpaInvoiceStatisticsQuery
} from "@/services/spaInvoicesApi";
import { useGetAllMembersQuery } from "@/services/membersApi";
import { useGetAllServicesQuery } from "@/services/serviceApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";
import { SpaInvoicePrint } from "@/components/SpaInvoicePrint";

const SpaInvoices = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [printData, setPrintData] = useState<any>(null);
  const [formData, setFormData] = useState({
    memberId: "",
    serviceId: "",
    branchId: "",
    quantity: "1",
    price: "",
    totalAmount: "",
    notes: "",
    invoiceDate: new Date().toISOString().split('T')[0]
  });
  const { toast } = useToast();

  // API Hooks
  const { data: invoicesData, isLoading: isLoadingInvoices, refetch: refetchInvoices } = useGetAllSpaInvoicesQuery({});
  const { data: membersData } = useGetAllMembersQuery({});
  const { data: servicesData } = useGetAllServicesQuery({});
  const { data: branchesData } = useGetAllBranchesQuery({});
  const { data: statisticsData } = useGetSpaInvoiceStatisticsQuery({});

  const [createInvoice, { isLoading: isCreatingInvoice }] = useCreateSpaInvoiceMutation();
  const [updateInvoice, { isLoading: isUpdatingInvoice }] = useUpdateSpaInvoiceMutation();
  const [deleteInvoice, { isLoading: isDeletingInvoice }] = useDeleteSpaInvoiceMutation();

  // Transform data - handle different response structures
  const invoices = (() => {
    let invoicesList: any[] = [];
    
    // Backend returns: { success: true, data: { invoices: [...] }, count: ... }
    if (Array.isArray(invoicesData?.data?.invoices)) {
      invoicesList = invoicesData.data.invoices;
    } else if (Array.isArray(invoicesData?.invoices)) {
      invoicesList = invoicesData.invoices;
    } else if (Array.isArray(invoicesData?.data)) {
      invoicesList = invoicesData.data;
    } else if (Array.isArray(invoicesData)) {
      invoicesList = invoicesData;
    }
    
    // Debug log - always log to see what's happening
    console.log("📊 Invoices Data Structure:", {
      hasData: !!invoicesData,
      dataStructure: invoicesData ? Object.keys(invoicesData) : [],
      dataDataStructure: invoicesData?.data ? Object.keys(invoicesData.data) : [],
      invoicesCount: invoicesList.length,
      firstInvoice: invoicesList[0],
      allInvoices: invoicesList,
      rawData: invoicesData
    });
    
    return invoicesList;
  })();

  const members = (() => {
    if (Array.isArray(membersData?.data)) {
      return membersData.data;
    } else if (Array.isArray(membersData?.data?.members)) {
      return membersData.data.members;
    } else if (Array.isArray(membersData?.members)) {
      return membersData.members;
    } else if (Array.isArray(membersData)) {
      return membersData;
    }
    return [];
  })();

  const services = (() => {
    let servicesList: any[] = [];
    
    // Handle serviceRepository structure: { services: [...], pagination: {...} }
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
    
    // Filter active services - show all if no status field exists
    const filtered = servicesList.filter((s: any) => {
      if (s.isActive === undefined && s.serviceStatus === undefined && s.status === undefined) {
        return true; // Show if no status field
      }
      return s.isActive === true || s.isActive === 1 || 
             s.serviceStatus === "active" || s.status === "active";
    });
    
    // If no active services but we have services, show all (for debugging)
    if (filtered.length === 0 && servicesList.length > 0) {
      console.log("⚠️ No active services found, showing all:", servicesList);
      return servicesList;
    }
    
    return filtered;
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
  
  // Debug logs
  console.log("📊 SpaInvoices Data:", {
    members: { count: members.length, sample: members[0], raw: membersData },
    services: { count: services.length, sample: services[0], raw: servicesData },
    branches: { count: branches.length, sample: branches[0], raw: branchesData }
  });

  const statistics = statisticsData?.data || statisticsData || {};
  
  // Debug logs
  console.log("📊 SpaInvoices Data:", {
    invoices: { count: invoices.length, sample: invoices[0], raw: invoicesData },
    services: { count: services.length, sample: services[0], raw: servicesData },
    members: { count: members.length, sample: members[0], raw: membersData },
    branches: { count: branches.length, sample: branches[0], raw: branchesData },
    statistics
  });

  const handleAdd = () => {
    setFormData({
      memberId: "",
      serviceId: "",
      branchId: "",
      quantity: "1",
      price: "",
      totalAmount: "",
      notes: "",
      invoiceDate: new Date().toISOString().split('T')[0]
    });
    setIsAddDialogOpen(true);
  };

  const handleEdit = (invoice: any) => {
    setSelectedInvoice(invoice);
    setFormData({
      memberId: invoice.memberId?.toString() || "",
      serviceId: invoice.serviceId?.toString() || "",
      branchId: invoice.branchId?.toString() || "",
      quantity: invoice.quantity?.toString() || "1",
      price: invoice.price?.toString() || "",
      totalAmount: invoice.totalAmount?.toString() || "",
      notes: invoice.notes || "",
      invoiceDate: invoice.invoiceDate || new Date().toISOString().split('T')[0]
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (invoice: any) => {
    setSelectedInvoice(invoice);
    setIsDeleteDialogOpen(true);
  };

  const handlePrint = (invoice: any) => {
    const printInvoiceData = {
      invoiceNumber: invoice.invoiceNumber || invoice.id,
      invoiceDate: invoice.invoiceDate,
      memberName: invoice.member?.name || invoice.member?.arabicName || invoice.member?.englishName,
      memberCode: invoice.member?.memberCode || invoice.member?.phone,
      serviceName: invoice.service?.arabicName || invoice.service?.englishName || invoice.service?.name,
      branchName: invoice.branch?.arabicName || invoice.branch?.englishName,
      quantity: invoice.quantity?.toString() || "1",
      price: invoice.price?.toString() || "0",
      totalAmount: invoice.totalAmount?.toString() || "0",
      notes: invoice.notes,
      employeeName: "Reception", // You can get this from user context if available
    };
    setPrintData(printInvoiceData);
    setIsPrintDialogOpen(true);
  };

  const handleSaveAdd = async () => {
    if (!formData.memberId || !formData.serviceId || !formData.branchId || !formData.price) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      const totalAmount = parseFloat(formData.price) * parseInt(formData.quantity);
      const result = await createInvoice({
        memberId: parseInt(formData.memberId),
        serviceId: parseInt(formData.serviceId),
        branchId: parseInt(formData.branchId),
        quantity: parseInt(formData.quantity),
        price: parseFloat(formData.price),
        totalAmount: totalAmount,
        notes: formData.notes || null,
        invoiceDate: formData.invoiceDate
      }).unwrap();
      
      console.log("✅ Invoice created:", result);
      
      setIsAddDialogOpen(false);
      setFormData({
        memberId: "",
        serviceId: "",
        branchId: "",
        quantity: "1",
        price: "",
        totalAmount: "",
        notes: "",
        invoiceDate: new Date().toISOString().split('T')[0]
      });
      
      // Wait a bit before refetching to ensure backend has processed
      setTimeout(() => {
        refetchInvoices();
      }, 500);
      
      toast({
        title: "نجح",
        description: "تم إنشاء الفاتورة بنجاح"
      });
    } catch (error: any) {
      console.error("❌ Error creating invoice:", error);
      toast({
        title: "خطأ",
        description: error?.data?.message || error?.message || "فشل إنشاء الفاتورة",
        variant: "destructive"
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!formData.memberId || !formData.serviceId || !formData.branchId || !formData.price) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    try {
      const totalAmount = parseFloat(formData.price) * parseInt(formData.quantity);
      await updateInvoice({
        id: selectedInvoice.id,
        memberId: parseInt(formData.memberId),
        serviceId: parseInt(formData.serviceId),
        branchId: parseInt(formData.branchId),
        quantity: parseInt(formData.quantity),
        price: parseFloat(formData.price),
        totalAmount: totalAmount,
        notes: formData.notes || null,
        invoiceDate: formData.invoiceDate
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

  const handleServiceChange = (serviceId: string) => {
    const service = services.find((s: any) => s.id.toString() === serviceId);
    if (service) {
      setFormData({
        ...formData,
        serviceId,
        price: service.price?.toString() || "",
        totalAmount: (parseFloat(service.price || 0) * parseInt(formData.quantity || "1")).toString()
      });
    }
  };

  const handleQuantityChange = (quantity: string) => {
    const qty = parseInt(quantity) || 1;
    const price = parseFloat(formData.price) || 0;
    setFormData({
      ...formData,
      quantity,
      totalAmount: (price * qty).toString()
    });
  };

  const handlePriceChange = (price: string) => {
    const p = parseFloat(price) || 0;
    const qty = parseInt(formData.quantity) || 1;
    setFormData({
      ...formData,
      price,
      totalAmount: (p * qty).toString()
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-pink-50/30 to-rose-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* العنوان */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">فواتير SPA</h1>
            <p className="text-gray-600 mt-1">إدارة فواتير خدمات SPA</p>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="البحث..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Button className="bg-pink-600 hover:bg-pink-700" onClick={handleAdd}>
              <Plus className="w-5 h-5 ml-2" />
              فاتورة جديدة
            </Button>
          </div>
        </div>

        {/* إحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-pink-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي الفواتير</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingInvoices ? (
                <Loader2 className="w-6 h-6 animate-spin text-pink-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-pink-600">{statistics.totalInvoices || invoices.length}</div>
                  <p className="text-sm text-gray-500 mt-1">فاتورة</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي الإيرادات</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingInvoices ? (
                <Loader2 className="w-6 h-6 animate-spin text-green-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-green-600">
                    {(statistics.totalRevenue || invoices.reduce((sum: number, inv: any) => sum + (parseFloat(inv.totalAmount) || 0), 0)).toLocaleString()} ج.م
                  </div>
                  <p className="text-sm text-gray-500 mt-1">إجمالي المبيعات</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الفواتير هذا الشهر</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingInvoices ? (
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-blue-600">{statistics.monthlyInvoices || 0}</div>
                  <p className="text-sm text-gray-500 mt-1">فاتورة</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">متوسط الفاتورة</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingInvoices ? (
                <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-purple-600">
                    {invoices.length > 0 
                      ? (invoices.reduce((sum: number, inv: any) => sum + (parseFloat(inv.totalAmount) || 0), 0) / invoices.length).toFixed(0)
                      : 0
                    } ج.م
                  </div>
                  <p className="text-sm text-gray-500 mt-1">متوسط القيمة</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* قائمة الفواتير */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              قائمة الفواتير
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingInvoices ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
              </div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Receipt className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>لا توجد فواتير</p>
                <div className="mt-4 text-xs text-gray-400 space-y-1">
                  <p>عدد الفواتير في البيانات: {invoices.length}</p>
                  <p>isLoadingInvoices: {isLoadingInvoices ? 'true' : 'false'}</p>
                  <p>hasInvoicesData: {invoicesData ? 'true' : 'false'}</p>
                  <p>invoicesData keys: {invoicesData ? Object.keys(invoicesData).join(', ') : 'none'}</p>
                  {invoicesData?.data && <p>invoicesData.data keys: {Object.keys(invoicesData.data).join(', ')}</p>}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right py-3 px-4 font-semibold">رقم الفاتورة</th>
                      <th className="text-right py-3 px-4 font-semibold">العضو</th>
                      <th className="text-right py-3 px-4 font-semibold">الخدمة</th>
                      <th className="text-right py-3 px-4 font-semibold">الكمية</th>
                      <th className="text-right py-3 px-4 font-semibold">السعر</th>
                      <th className="text-right py-3 px-4 font-semibold">الإجمالي</th>
                      <th className="text-right py-3 px-4 font-semibold">التاريخ</th>
                      <th className="text-right py-3 px-4 font-semibold">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const filteredInvoices = invoices.filter((invoice: any) => 
                        !searchQuery || 
                        invoice.invoiceNumber?.toString().includes(searchQuery) ||
                        invoice.member?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        invoice.member?.arabicName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        invoice.service?.arabicName?.toLowerCase().includes(searchQuery.toLowerCase())
                      );
                      
                      console.log("🔍 Filtered invoices:", {
                        total: invoices.length,
                        filtered: filteredInvoices.length,
                        searchQuery,
                        invoices: invoices,
                        filteredInvoices: filteredInvoices
                      });
                      
                      if (filteredInvoices.length === 0 && invoices.length > 0) {
                        console.warn("⚠️ All invoices filtered out by search query:", searchQuery);
                      }
                      
                      return filteredInvoices.map((invoice: any) => {
                        console.log("📄 Rendering invoice:", invoice);
                        return (
                        <tr key={invoice.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold">#{invoice.invoiceNumber || invoice.id}</td>
                          <td className="py-3 px-4">{invoice.member?.name || invoice.member?.arabicName || "غير محدد"}</td>
                          <td className="py-3 px-4">{invoice.service?.arabicName || invoice.service?.name || "غير محدد"}</td>
                          <td className="py-3 px-4">{invoice.quantity || 1}</td>
                          <td className="py-3 px-4">{invoice.price ? parseFloat(invoice.price).toLocaleString() : '0'} ج.م</td>
                          <td className="py-3 px-4 font-bold text-green-600">{invoice.totalAmount ? parseFloat(invoice.totalAmount).toLocaleString() : '0'} ج.م</td>
                          <td className="py-3 px-4">{invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString('ar-EG') : 'غير محدد'}</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2 justify-end">
                              <Button variant="ghost" size="sm" onClick={() => handlePrint(invoice)} title="طباعة">
                                <Printer className="w-4 h-4 text-green-600" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(invoice)} title="تعديل">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDelete(invoice)} title="حذف">
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog إضافة فاتورة جديدة */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة فاتورة SPA جديدة</DialogTitle>
              <DialogDescription>أدخل بيانات الفاتورة</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="member">العضو *</Label>
                  <Select value={formData.memberId} onValueChange={(value) => setFormData({...formData, memberId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر العضو">
                        {formData.memberId && members.find((m: any) => m.id.toString() === formData.memberId) 
                          ? (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.arabicName || 
                            (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.englishName || 
                            (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.name
                          : "اختر العضو"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {members.length === 0 ? (
                        <SelectItem value="no-members" disabled>لا توجد أعضاء</SelectItem>
                      ) : (
                        members.map((member: any) => (
                          <SelectItem key={member.id} value={member.id.toString()}>
                            {member.arabicName || member.englishName || member.name || `عضو #${member.id}`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">الفرع *</Label>
                  <Select value={formData.branchId} onValueChange={(value) => setFormData({...formData, branchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفرع" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch: any) => (
                        <SelectItem key={branch.id} value={branch.id.toString()}>
                          {branch.arabicName || branch.englishName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service">الخدمة *</Label>
                <Select value={formData.serviceId} onValueChange={handleServiceChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الخدمة">
                      {formData.serviceId && services.find((s: any) => s.id.toString() === formData.serviceId)
                        ? `${(services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.arabicName || (services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.englishName || 'خدمة'} - ${(services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.price || 0} ج.م`
                        : "اختر الخدمة"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {services.length === 0 ? (
                      <SelectItem value="no-services" disabled>لا توجد خدمات متاحة</SelectItem>
                    ) : (
                      services.map((service: any) => (
                        <SelectItem key={service.id} value={service.id.toString()}>
                          {service.arabicName || service.englishName || service.name || `خدمة #${service.id}`} - {service.price || 0} ج.م
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">الكمية *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">السعر *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    placeholder="السعر"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalAmount">الإجمالي</Label>
                  <Input
                    id="totalAmount"
                    type="number"
                    value={formData.totalAmount}
                    readOnly
                    className="bg-gray-100"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceDate">تاريخ الفاتورة *</Label>
                <Input
                  id="invoiceDate"
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => setFormData({...formData, invoiceDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleSaveAdd} 
                className="bg-pink-600 hover:bg-pink-700"
                disabled={isCreatingInvoice}
              >
                {isCreatingInvoice ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 ml-2" />
                )}
                حفظ
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog تعديل فاتورة */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل فاتورة SPA</DialogTitle>
              <DialogDescription>قم بتعديل بيانات الفاتورة</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-member">العضو *</Label>
                  <Select value={formData.memberId} onValueChange={(value) => setFormData({...formData, memberId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر العضو">
                        {formData.memberId && members.find((m: any) => m.id.toString() === formData.memberId) 
                          ? (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.arabicName || 
                            (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.englishName || 
                            (members.find((m: any) => m.id.toString() === formData.memberId) as any)?.name
                          : "اختر العضو"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {members.length === 0 ? (
                        <SelectItem value="no-members" disabled>لا توجد أعضاء</SelectItem>
                      ) : (
                        members.map((member: any) => (
                          <SelectItem key={member.id} value={member.id.toString()}>
                            {member.arabicName || member.englishName || member.name || `عضو #${member.id}`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-branch">الفرع *</Label>
                  <Select value={formData.branchId} onValueChange={(value) => setFormData({...formData, branchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفرع" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch: any) => (
                        <SelectItem key={branch.id} value={branch.id.toString()}>
                          {branch.arabicName || branch.englishName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-service">الخدمة *</Label>
                <Select value={formData.serviceId} onValueChange={handleServiceChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الخدمة">
                      {formData.serviceId && services.find((s: any) => s.id.toString() === formData.serviceId)
                        ? `${(services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.arabicName || (services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.englishName || 'خدمة'} - ${(services.find((s: any) => s.id.toString() === formData.serviceId) as any)?.price || 0} ج.م`
                        : "اختر الخدمة"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {services.length === 0 ? (
                      <SelectItem value="no-services" disabled>لا توجد خدمات متاحة</SelectItem>
                    ) : (
                      services.map((service: any) => (
                        <SelectItem key={service.id} value={service.id.toString()}>
                          {service.arabicName || service.englishName || service.name || `خدمة #${service.id}`} - {service.price || 0} ج.م
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-quantity">الكمية *</Label>
                  <Input
                    id="edit-quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-price">السعر *</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    placeholder="السعر"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-totalAmount">الإجمالي</Label>
                  <Input
                    id="edit-totalAmount"
                    type="number"
                    value={formData.totalAmount}
                    readOnly
                    className="bg-gray-100"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-invoiceDate">تاريخ الفاتورة *</Label>
                <Input
                  id="edit-invoiceDate"
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) => setFormData({...formData, invoiceDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-notes">ملاحظات</Label>
                <Input
                  id="edit-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="ملاحظات إضافية"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleSaveEdit} 
                className="bg-pink-600 hover:bg-pink-700"
                disabled={isUpdatingInvoice}
              >
                {isUpdatingInvoice ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4 ml-2" />
                )}
                حفظ التغييرات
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
                هل أنت متأكد من حذف الفاتورة رقم #{selectedInvoice?.invoiceNumber || selectedInvoice?.id}؟ هذا الإجراء لا يمكن التراجع عنه.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>إلغاء</Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDelete}
                disabled={isDeletingInvoice}
              >
                {isDeletingInvoice ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 ml-2" />
                )}
                حذف
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Print Invoice Dialog */}
        {printData && (
          <SpaInvoicePrint
            open={isPrintDialogOpen}
            onOpenChange={setIsPrintDialogOpen}
            invoiceData={printData}
          />
        )}

      </div>
    </div>
  );
};

export default SpaInvoices;

