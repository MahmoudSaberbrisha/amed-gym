import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  ShoppingCart, Activity, TrendingUp, Award, Plus, Save,
  Search, Edit, Trash2, Loader2
} from "lucide-react";
import { 
  useGetAllServicesQuery, 
  useCreateServiceMutation, 
  useUpdateServiceMutation, 
  useDeleteServiceMutation 
} from "@/services/serviceApi";
import { 
  useGetAllQuickSalesQuery, 
  useCreateQuickSaleMutation 
} from "@/services/quickSaleApi";
import { 
  useGetCampaignsQuery, 
  useCreateCampaignMutation, 
  useUpdateCampaignMutation, 
  useDeleteCampaignMutation 
} from "@/services/campaignsApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";

const ServicesAndMarketing = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("spa");
  const [isSpaAddDialogOpen, setIsSpaAddDialogOpen] = useState(false);
  const [isSpaEditDialogOpen, setIsSpaEditDialogOpen] = useState(false);
  const [isSalesAddDialogOpen, setIsSalesAddDialogOpen] = useState(false);
  const [isCampaignAddDialogOpen, setIsCampaignAddDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [spaFormData, setSpaFormData] = useState({
    arabicName: "",
    price: "",
    duration: "",
    branchId: ""
  });
  const [salesFormData, setSalesFormData] = useState({
    product: "",
    quantity: "",
    revenue: "",
    date: new Date().toISOString().split('T')[0]
  });
  const [campaignFormData, setCampaignFormData] = useState({
    name: "",
    discount: "",
    startDate: "",
    endDate: "",
    maxParticipants: ""
  });
  const { toast } = useToast();

  // API Hooks
  const { data: servicesData, isLoading: isLoadingServices, refetch: refetchServices } = useGetAllServicesQuery({});
  const { data: salesData, isLoading: isLoadingSales } = useGetAllQuickSalesQuery({});
  const { data: campaignsData, isLoading: isLoadingCampaigns, refetch: refetchCampaigns } = useGetCampaignsQuery({});
  const { data: branchesData } = useGetAllBranchesQuery({});

  const [createService, { isLoading: isCreatingService }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdatingService }] = useUpdateServiceMutation();
  const [deleteService, { isLoading: isDeletingService }] = useDeleteServiceMutation();
  const [createQuickSale, { isLoading: isCreatingSale }] = useCreateQuickSaleMutation();
  const [createCampaign, { isLoading: isCreatingCampaign }] = useCreateCampaignMutation();
  const [updateCampaign] = useUpdateCampaignMutation();
  const [deleteCampaign] = useDeleteCampaignMutation();

  // Transform data - handle different response structures
  const spaServices = (() => {
    let services: any[] = [];
    
    // Handle different response structures from API
    // serviceRepository returns { services: [...], pagination: {...} }
    // Controller wraps it in { status: "success", data: { services: {...} } }
    if (servicesData?.data?.services?.services && Array.isArray(servicesData.data.services.services)) {
      // Structure: { data: { services: { services: [...], pagination: {...} } } }
      services = servicesData.data.services.services;
    } else if (servicesData?.data?.services && Array.isArray(servicesData.data.services)) {
      // Structure: { data: { services: [...] } }
      services = servicesData.data.services;
    } else if (servicesData?.services?.services && Array.isArray(servicesData.services.services)) {
      // Structure: { services: { services: [...], pagination: {...} } }
      services = servicesData.services.services;
    } else if (servicesData?.services && Array.isArray(servicesData.services)) {
      // Structure: { services: [...] }
      services = servicesData.services;
    } else if (Array.isArray(servicesData?.data)) {
      // Structure: { data: [...] }
      services = servicesData.data;
    } else if (Array.isArray(servicesData)) {
      // Structure: [...]
      services = servicesData;
    }
    
    // Debug log
    console.log("📊 Services Data Structure:", {
      hasData: !!servicesData,
      dataStructure: servicesData ? Object.keys(servicesData) : [],
      dataDataStructure: servicesData?.data ? Object.keys(servicesData.data) : [],
      servicesDataStructure: servicesData?.data?.services ? (Array.isArray(servicesData.data.services) ? 'array' : Object.keys(servicesData.data.services)) : 'none',
      servicesCount: services.length,
      firstService: services[0],
      allServices: services,
      rawData: servicesData
    });
    
    // Filter active services - be more lenient with the filter
    // Show all services if isActive field doesn't exist or is true
    const activeServices = services.filter((s: any) => {
      // If isActive field doesn't exist, show the service
      if (s.isActive === undefined && s.serviceStatus === undefined && s.status === undefined) {
        return true;
      }
      // Check multiple possible field names and values
      return s.isActive === true || s.isActive === 1 || 
             s.isActive === "true" || s.isActive === "1" ||
             s.serviceStatus === "active" || s.status === "active";
    });
    
    // If no active services but we have services, show all (for debugging)
    if (activeServices.length === 0 && services.length > 0) {
      console.log("⚠️ No active services found, showing all:", services);
      return services;
    }
    
    return activeServices;
  })();
  
  const sales = Array.isArray(salesData?.data?.quickSales) 
    ? salesData.data.quickSales 
    : Array.isArray(salesData?.data) 
    ? salesData.data 
    : Array.isArray(salesData) 
    ? salesData 
    : [];
  
  const campaigns = Array.isArray(campaignsData?.data) 
    ? campaignsData.data 
    : Array.isArray(campaignsData) 
    ? campaignsData 
    : [];
  
  const branches = Array.isArray(branchesData?.data?.branches) 
    ? branchesData.data.branches 
    : Array.isArray(branchesData?.data) 
    ? branchesData.data 
    : Array.isArray(branchesData) 
    ? branchesData 
    : [];

  // Statistics
  const totalSpaServices = spaServices.length;
  const totalSales = sales.reduce((sum: number, sale: any) => sum + (parseFloat(sale.totalAmount) || 0), 0);
  const activeCampaigns = campaigns.filter((c: any) => c.status === "active" || c.status === "نشط").length;

  const handleSpaAdd = () => {
    setSpaFormData({ arabicName: "", price: "", duration: "", branchId: "" });
    setIsSpaAddDialogOpen(true);
  };

  const handleSpaEdit = (service: any) => {
    setSelectedItem(service);
    setSpaFormData({
      arabicName: service.arabicName || "",
      price: service.price?.toString() || "",
      duration: service.duration?.toString() || "",
      branchId: service.branchId?.toString() || ""
    });
    setIsSpaEditDialogOpen(true);
  };

  const handleSpaDelete = async (service: any) => {
    try {
      await deleteService(service.id).unwrap();
      toast({
        title: "نجح",
        description: "تم حذف الخدمة بنجاح"
      });
      refetchServices();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل حذف الخدمة",
        variant: "destructive"
      });
    }
  };

  const handleSpaSaveAdd = async () => {
    if (!spaFormData.arabicName || !spaFormData.price || !spaFormData.duration || !spaFormData.branchId) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }
    try {
      const result = await createService({
        arabicName: spaFormData.arabicName,
        price: parseFloat(spaFormData.price),
        duration: parseInt(spaFormData.duration),
        branchId: parseInt(spaFormData.branchId),
        isActive: true,
        serviceCode: `SPA-${Date.now()}`,
        serviceStatus: "active"
      }).unwrap();
      
      console.log("✅ Service created:", result);
      
      setIsSpaAddDialogOpen(false);
      setSpaFormData({ arabicName: "", price: "", duration: "", branchId: "" });
      
      // Wait a bit before refetching to ensure backend has processed
      setTimeout(() => {
        refetchServices();
      }, 500);
      
      toast({
        title: "نجح",
        description: "تم إضافة الخدمة بنجاح"
      });
    } catch (error: any) {
      console.error("❌ Error creating service:", error);
      toast({
        title: "خطأ",
        description: error?.data?.message || error?.message || "فشل إضافة الخدمة",
        variant: "destructive"
      });
    }
  };

  const handleSpaSaveEdit = async () => {
    if (!spaFormData.arabicName || !spaFormData.price || !spaFormData.duration || !spaFormData.branchId) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }
    try {
      await updateService({
        id: selectedItem.id,
        updatedService: {
          arabicName: spaFormData.arabicName,
          price: parseFloat(spaFormData.price),
          duration: parseInt(spaFormData.duration),
          branchId: parseInt(spaFormData.branchId)
        }
      }).unwrap();
      setIsSpaEditDialogOpen(false);
      setSelectedItem(null);
      toast({
        title: "نجح",
        description: "تم تحديث الخدمة بنجاح"
      });
      refetchServices();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل تحديث الخدمة",
        variant: "destructive"
      });
    }
  };

  const handleSalesAdd = () => {
    setSalesFormData({
      product: "",
      quantity: "",
      revenue: "",
      date: new Date().toISOString().split('T')[0]
    });
    setIsSalesAddDialogOpen(true);
  };

  const handleSalesSaveAdd = async () => {
    if (!salesFormData.product || !salesFormData.quantity || !salesFormData.revenue) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }
    try {
      await createQuickSale({
        items: [{
          name: salesFormData.product,
          quantity: parseInt(salesFormData.quantity),
          price: parseFloat(salesFormData.revenue) / parseInt(salesFormData.quantity),
          total: parseFloat(salesFormData.revenue)
        }],
        totalAmount: parseFloat(salesFormData.revenue),
        saleDate: salesFormData.date
      }).unwrap();
      setIsSalesAddDialogOpen(false);
      toast({
        title: "نجح",
        description: "تم إضافة البيع بنجاح"
      });
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل إضافة البيع",
        variant: "destructive"
      });
    }
  };

  const handleCampaignAdd = () => {
    setCampaignFormData({
      name: "",
      discount: "",
      startDate: "",
      endDate: "",
      maxParticipants: ""
    });
    setIsCampaignAddDialogOpen(true);
  };

  const handleCampaignSaveAdd = async () => {
    if (!campaignFormData.name || !campaignFormData.discount) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }
    try {
      await createCampaign({
        name: campaignFormData.name,
        discount: campaignFormData.discount,
        startDate: campaignFormData.startDate || null,
        endDate: campaignFormData.endDate || null,
        maxParticipants: parseInt(campaignFormData.maxParticipants) || null,
        status: "active"
      }).unwrap();
      setIsCampaignAddDialogOpen(false);
      toast({
        title: "نجح",
        description: "تم إضافة الحملة بنجاح"
      });
      refetchCampaigns();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error?.data?.message || "فشل إضافة الحملة",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-pink-50/30 to-rose-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* العنوان */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">الخدمات والتسويق</h1>
            <p className="text-gray-600 mt-1">إدارة الخدمات والتسويق والمبيعات</p>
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
          </div>
        </div>

        {/* إحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-pink-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">خدمات </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingServices ? (
                <Loader2 className="w-6 h-6 animate-spin text-pink-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-pink-600">{totalSpaServices}</div>
                  <p className="text-sm text-gray-500 mt-1">خدمة متاحة</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">مبيعات الشهر</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSales ? (
                <Loader2 className="w-6 h-6 animate-spin text-green-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-green-600">{totalSales.toLocaleString()} ج.م</div>
                  <p className="text-sm text-gray-500 mt-1">هذا الشهر</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">الحملات النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingCampaigns ? (
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-blue-600">{activeCampaigns}</div>
                  <p className="text-sm text-gray-500 mt-1">حملة نشطة</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">برامج الولاء</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">230</div>
              <p className="text-sm text-gray-500 mt-1">عضو في البرامج</p>
            </CardContent>
          </Card>
        </div>

        {/* التبويبات */}
        <Tabs defaultValue="spa" className="space-y-4">
          <TabsList>
            <TabsTrigger value="spa">خدمات </TabsTrigger>
            <TabsTrigger value="sales">إدارة المبيعات</TabsTrigger>
            <TabsTrigger value="marketing">التسويق</TabsTrigger>
            <TabsTrigger value="loyalty">برامج الولاء</TabsTrigger>
          </TabsList>

          <TabsContent value="spa">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    خدمات 
                  </CardTitle>
                  <Button className="bg-pink-600 hover:bg-pink-700" onClick={handleSpaAdd}>
                    <Plus className="w-5 h-5 ml-2" />
                    إضافة خدمة
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingServices ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
                  </div>
                ) : spaServices.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>لا توجد خدمات متاحة</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {spaServices
                      .filter((service: any) => 
                        !searchQuery || 
                        service.arabicName?.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((service: any) => (
                        <Card key={service.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-lg">{service.arabicName}</h3>
                                <div className="flex gap-4 mt-2 text-sm text-gray-600">
                                  <span>{service.price} ج.م</span>
                                  <span>{service.duration} دقيقة</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <Badge className={service.isActive ? "bg-green-500" : "bg-gray-500"}>
                                  {service.isActive ? "نشط" : "غير نشط"}
                                </Badge>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleSpaEdit(service)}
                                  disabled={isDeletingService}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleSpaDelete(service)}
                                  disabled={isDeletingService}
                                >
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
          </TabsContent>

          <TabsContent value="sales">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    إدارة المبيعات
                  </CardTitle>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={handleSalesAdd}>
                    <Plus className="w-5 h-5 ml-2" />
                    بيع جديد
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4 font-semibold">المنتج</th>
                        <th className="text-right py-3 px-4 font-semibold">الكمية</th>
                        <th className="text-right py-3 px-4 font-semibold">الإيراد</th>
                        <th className="text-right py-3 px-4 font-semibold">التاريخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoadingSales ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center">
                            <Loader2 className="w-6 h-6 animate-spin text-green-600 mx-auto" />
                          </td>
                        </tr>
                      ) : sales.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-gray-500">
                            لا توجد مبيعات
                          </td>
                        </tr>
                      ) : (
                        sales.map((sale: any) => (
                          <tr key={sale.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4">{sale.items?.[0]?.name || sale.product || "منتج"}</td>
                            <td className="py-3 px-4">{sale.items?.[0]?.quantity || sale.quantity || 0}</td>
                            <td className="py-3 px-4 font-bold text-green-600">
                              {(sale.totalAmount || sale.revenue || 0).toLocaleString()} ج.م
                            </td>
                            <td className="py-3 px-4">
                              {sale.saleDate || sale.date || new Date(sale.createdAt).toLocaleDateString('ar-EG')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marketing">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    الحملات التسويقية
                  </CardTitle>
                  <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleCampaignAdd}>
                    <Plus className="w-5 h-5 ml-2" />
                    حملة جديدة
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingCampaigns ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  </div>
                ) : campaigns.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>لا توجد حملات متاحة</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {campaigns.map((campaign: any) => (
                      <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-lg">{campaign.name}</h3>
                              <div className="flex gap-4 mt-2 text-sm text-gray-600">
                                <span>خصم {campaign.discount}</span>
                                <span>{campaign.participants || 0} مشارك</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge className={
                                campaign.status === "active" || campaign.status === "نشط" 
                                  ? "bg-green-500" 
                                  : "bg-gray-500"
                              }>
                                {campaign.status === "active" ? "نشط" : campaign.status || "غير نشط"}
                              </Badge>
                              <Button variant="ghost" size="sm">
                                <Edit className="w-4 h-4" />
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
          </TabsContent>

          <TabsContent value="loyalty">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  برامج الولاء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>برامج الولاء سيظهر هنا</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dialog إضافة خدمة */}
        <Dialog open={isSpaAddDialogOpen} onOpenChange={setIsSpaAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة خدمة</DialogTitle>
              <DialogDescription>أدخل بيانات الخدمة الجديدة</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="spa-name">اسم الخدمة *</Label>
                <Input
                  id="spa-name"
                  value={spaFormData.arabicName}
                  onChange={(e) => setSpaFormData({...spaFormData, arabicName: e.target.value})}
                  placeholder="اسم الخدمة"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="spa-branch">الفرع *</Label>
                <Select value={spaFormData.branchId} onValueChange={(value) => setSpaFormData({...spaFormData, branchId: value})}>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="spa-price">السعر *</Label>
                  <Input
                    id="spa-price"
                    type="number"
                    value={spaFormData.price}
                    onChange={(e) => setSpaFormData({...spaFormData, price: e.target.value})}
                    placeholder="السعر بالجنيه"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="spa-duration">المدة (بالدقائق) *</Label>
                  <Input
                    id="spa-duration"
                    type="number"
                    value={spaFormData.duration}
                    onChange={(e) => setSpaFormData({...spaFormData, duration: e.target.value})}
                    placeholder="مثال: 60"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSpaAddDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleSpaSaveAdd} 
                className="bg-pink-600 hover:bg-pink-700"
                disabled={isCreatingService}
              >
                {isCreatingService ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 ml-2" />
                )}
                حفظ
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog تعديل خدمة SPA */}
        <Dialog open={isSpaEditDialogOpen} onOpenChange={setIsSpaEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل خدمة SPA</DialogTitle>
              <DialogDescription>قم بتعديل بيانات الخدمة</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-spa-name">اسم الخدمة *</Label>
                <Input
                  id="edit-spa-name"
                  value={spaFormData.arabicName}
                  onChange={(e) => setSpaFormData({...spaFormData, arabicName: e.target.value})}
                  placeholder="اسم الخدمة"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-spa-branch">الفرع *</Label>
                <Select value={spaFormData.branchId} onValueChange={(value) => setSpaFormData({...spaFormData, branchId: value})}>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-spa-price">السعر *</Label>
                  <Input
                    id="edit-spa-price"
                    type="number"
                    value={spaFormData.price}
                    onChange={(e) => setSpaFormData({...spaFormData, price: e.target.value})}
                    placeholder="السعر بالجنيه"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-spa-duration">المدة (بالدقائق) *</Label>
                  <Input
                    id="edit-spa-duration"
                    type="number"
                    value={spaFormData.duration}
                    onChange={(e) => setSpaFormData({...spaFormData, duration: e.target.value})}
                    placeholder="مثال: 60"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSpaEditDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleSpaSaveEdit} 
                className="bg-pink-600 hover:bg-pink-700"
                disabled={isUpdatingService}
              >
                {isUpdatingService ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 ml-2" />
                )}
                حفظ التغييرات
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog إضافة بيع */}
        <Dialog open={isSalesAddDialogOpen} onOpenChange={setIsSalesAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة بيع جديد</DialogTitle>
              <DialogDescription>أدخل بيانات البيع</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="product">المنتج *</Label>
                <Input
                  id="product"
                  value={salesFormData.product}
                  onChange={(e) => setSalesFormData({...salesFormData, product: e.target.value})}
                  placeholder="اسم المنتج"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">الكمية *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={salesFormData.quantity}
                    onChange={(e) => setSalesFormData({...salesFormData, quantity: e.target.value})}
                    placeholder="الكمية"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="revenue">الإيراد *</Label>
                  <Input
                    id="revenue"
                    type="number"
                    value={salesFormData.revenue}
                    onChange={(e) => setSalesFormData({...salesFormData, revenue: e.target.value})}
                    placeholder="الإيراد بالجنيه"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">التاريخ *</Label>
                <Input
                  id="date"
                  type="date"
                  value={salesFormData.date}
                  onChange={(e) => setSalesFormData({...salesFormData, date: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSalesAddDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleSalesSaveAdd} 
                className="bg-green-600 hover:bg-green-700"
                disabled={isCreatingSale}
              >
                {isCreatingSale ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 ml-2" />
                )}
                حفظ
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog إضافة حملة */}
        <Dialog open={isCampaignAddDialogOpen} onOpenChange={setIsCampaignAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة حملة جديدة</DialogTitle>
              <DialogDescription>أدخل بيانات الحملة التسويقية</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-name">اسم الحملة *</Label>
                <Input
                  id="campaign-name"
                  value={campaignFormData.name}
                  onChange={(e) => setCampaignFormData({...campaignFormData, name: e.target.value})}
                  placeholder="اسم الحملة"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="discount">الخصم *</Label>
                  <Input
                    id="discount"
                    value={campaignFormData.discount}
                    onChange={(e) => setCampaignFormData({...campaignFormData, discount: e.target.value})}
                    placeholder="مثال: 20%"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-participants">الحد الأقصى للمشاركين</Label>
                  <Input
                    id="max-participants"
                    type="number"
                    value={campaignFormData.maxParticipants}
                    onChange={(e) => setCampaignFormData({...campaignFormData, maxParticipants: e.target.value})}
                    placeholder="الحد الأقصى"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">تاريخ البدء</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={campaignFormData.startDate}
                    onChange={(e) => setCampaignFormData({...campaignFormData, startDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">تاريخ الانتهاء</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={campaignFormData.endDate}
                    onChange={(e) => setCampaignFormData({...campaignFormData, endDate: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCampaignAddDialogOpen(false)}>إلغاء</Button>
              <Button 
                onClick={handleCampaignSaveAdd} 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={isCreatingCampaign}
              >
                {isCreatingCampaign ? (
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 ml-2" />
                )}
                حفظ
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
};

export default ServicesAndMarketing;

