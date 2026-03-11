import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  MapPin,
  Phone,
  Mail,
  Users,
  Ruler,
  Clock,
  Calendar,
  DollarSign,
  Shield,
  FileText,
  Edit,
  Trash2,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { Stadium } from '@/types/stadium';

interface StadiumDetailsProps {
  stadium?: Stadium;
  onEdit?: (stadium: Stadium) => void;
  onDelete?: (stadiumId: string) => void;
}

const StadiumDetails: React.FC<StadiumDetailsProps> = ({
  stadium,
  onEdit = () => {},
  onDelete = () => {},
}) => {
  // Return early if stadium is not available
  if (!stadium) {
    return (
      <div className="p-6">
        <div className="text-center text-muted-foreground">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>لم يتم تحديد ملعب للعرض</p>
        </div>
      </div>
    );
  }
  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: CheckCircle },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: XCircle },
      maintenance: { label: 'صيانة', variant: 'secondary' as const, icon: AlertCircle },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config];
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const config = {
      football: 'كرة قدم',
      'multi-purpose': 'متعدد الأغراض',
      training: 'تدريب',
    };
    
    return (
      <Badge variant="outline">
        {config[type as keyof typeof config]}
      </Badge>
    );
  };

  const handleDelete = () => {
    if (window.confirm(`هل أنت متأكد من حذف ملعب "${stadium.name}"؟`)) {
      onDelete(stadium.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{stadium.name}</CardTitle>
              <CardDescription className="text-lg">{stadium.nameEn}</CardDescription>
              <div className="flex items-center gap-2 mt-2">
                {getStatusBadge(stadium.status)}
                {getTypeBadge(stadium.type)}
                <Badge variant="outline">كود: {stadium.code}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => onEdit(stadium)} variant="outline">
                <Edit className="h-4 w-4 ml-2" />
                تعديل
              </Button>
              <Button onClick={handleDelete} variant="destructive">
                <Trash2 className="h-4 w-4 ml-2" />
                حذف
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="facilities">المرافق</TabsTrigger>
          <TabsTrigger value="pricing">الأسعار</TabsTrigger>
          <TabsTrigger value="documents">المستندات</TabsTrigger>
          <TabsTrigger value="schedule">الجدول</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">المعلومات الأساسية</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">السعة</p>
                  </div>
                  <p className="font-semibold">{stadium.capacity.toLocaleString()} شخص</p>
                </div>
                <div className="flex items-center gap-3">
                  <Ruler className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">المساحة</p>
                  </div>
                  <p className="font-semibold">{stadium.area.toLocaleString()} م²</p>
                </div>
                <div className="flex items-center gap-3">
                  <Ruler className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">الأبعاد</p>
                  </div>
                  <p className="font-semibold">{stadium.dimensions.length} × {stadium.dimensions.width} م</p>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">نوع العشب</p>
                  </div>
                  <p className="font-semibold">{stadium.dimensions.grassType}</p>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">الموقع</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">العنوان</p>
                    <p className="font-semibold">{stadium.location.address}</p>
                    <p className="text-sm">{stadium.location.district}, {stadium.location.city}</p>
                    <p className="text-sm">الرمز البريدي: {stadium.location.postalCode}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">بيانات الاتصال</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">الهاتف</p>
                    <p className="font-semibold">{stadium.contact.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                    <p className="font-semibold">{stadium.contact.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">المدير</p>
                    <p className="font-semibold">{stadium.contact.manager}</p>
                    <p className="text-sm">{stadium.contact.managerPhone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Operating Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">ساعات العمل</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">وقت العمل</p>
                    <p className="font-semibold">{stadium.operatingHours.opening} - {stadium.operatingHours.closing}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">أيام العمل</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {stadium.operatingHours.days.map((day) => (
                        <Badge key={day} variant="secondary" className="text-xs">
                          {day}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Features */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">المميزات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {stadium.dimensions.drainage ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-sm">نظام الصرف الصحي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {stadium.dimensions.lighting ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-sm">إضاءة ليلية</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">إحصائيات سريعة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{stadium.pricing.hourlyRate}</p>
                    <p className="text-sm text-muted-foreground">ريال/ساعة</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{stadium.pricing.dailyRate}</p>
                    <p className="text-sm text-muted-foreground">ريال/يوم</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="facilities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>المرافق المتاحة</CardTitle>
              <CardDescription>
                قائمة بالمرافق والتجهيزات المتوفرة في الملعب
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stadium.facilities.map((facility) => (
                  <Card key={facility.id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{facility.name}</h4>
                      <Badge
                        variant={facility.status === 'available' ? 'default' : 'secondary'}
                      >
                        {facility.status === 'available' ? 'متاح' : 'غير متاح'}
                      </Badge>
                    </div>
                    {facility.capacity && (
                      <p className="text-sm text-muted-foreground mb-2">
                        السعة: {facility.capacity} شخص
                      </p>
                    )}
                    <p className="text-sm">{facility.description}</p>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>هيكل الأسعار</CardTitle>
              <CardDescription>
                تفاصيل الأسعار المطبقة على الملعب
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-semibold text-lg">{stadium.pricing.hourlyRate}</p>
                  <p className="text-sm text-muted-foreground">ريال/ساعة</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-semibold text-lg">{stadium.pricing.dailyRate}</p>
                  <p className="text-sm text-muted-foreground">ريال/يوم</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-semibold text-lg">{stadium.pricing.monthlyRate}</p>
                  <p className="text-sm text-muted-foreground">ريال/شهر</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-semibold text-lg">{stadium.pricing.specialEventsRate}</p>
                  <p className="text-sm text-muted-foreground">ريال/مناسبة</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>المستندات الرسمية</CardTitle>
              <CardDescription>
                المستندات والتراخيص الخاصة بالملعب
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">رخصة التشغيل</p>
                      <p className="text-sm text-muted-foreground">المستند: {stadium.documents.license}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    عرض
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">وثيقة التأمين</p>
                      <p className="text-sm text-muted-foreground">المستند: {stadium.documents.insurance}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    عرض
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">شهادة السلامة</p>
                      <p className="text-sm text-muted-foreground">المستند: {stadium.documents.safetyCertificate}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    عرض
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>جدول الحجوزات</CardTitle>
              <CardDescription>
                عرض وإدارة حجوزات الملعب
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">سيتم عرض جدول الحجوزات هنا</p>
                <Button className="mt-4">عرض الحجوزات</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StadiumDetails;
