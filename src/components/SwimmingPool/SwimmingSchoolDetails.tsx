import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Phone, 
  Mail, 
  Calendar,
  Users,
  Award,
  School,
  Clock,
  MapPin,
  Target,
  DollarSign,
  TrendingUp,
  Edit,
  Globe,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Building,
  Activity
} from 'lucide-react';
import { SwimmingSchool } from '@/types/swimming';

interface SwimmingSchoolDetailsProps {
  school?: SwimmingSchool | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (school: SwimmingSchool) => void;
}

const SwimmingSchoolDetails: React.FC<SwimmingSchoolDetailsProps> = ({
  school,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!school) return null;

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: School },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: Clock },
      seasonal: { label: 'موسمي', variant: 'secondary' as const, icon: Calendar },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: School };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getOccupancyRate = () => {
    if (school.capacity.maxStudents === 0) return 0;
    return Math.round((school.capacity.currentStudents / school.capacity.maxStudents) * 100);
  };

  const getOccupancyColor = (rate: number) => {
    if (rate >= 90) return 'text-red-600';
    if (rate >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>تفاصيل المدرسة</span>
            <div className="flex items-center gap-2">
              {getStatusBadge(school.status)}
            </div>
          </DialogTitle>
          <DialogDescription>
            عرض معلومات مفصلة عن مدرسة السباحة {school.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الأساسية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <School className="h-5 w-5" />
                المعلومات الأساسية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">اسم المدرسة</h4>
                  <p className="text-lg">{school.name}</p>
                  <p className="text-sm text-muted-foreground">{school.nameEn}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الحالة</h4>
                  {getStatusBadge(school.status)}
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">الوصف</h4>
                  <p className="text-lg">{school.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات الاتصال */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                معلومات الاتصال
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">رقم الهاتف</h4>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span className="text-lg">{school.contactInfo.phone}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">البريد الإلكتروني</h4>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span className="text-lg">{school.contactInfo.email}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">العنوان</h4>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="text-lg">{school.contactInfo.address}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">الموقع الإلكتروني</h4>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span className="text-lg">{school.contactInfo.website}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* السعة والإشغال */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                السعة والإشغال
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">الحد الأقصى للطلاب</h4>
                  <p className="text-2xl font-bold">{school.capacity.maxStudents}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الطلاب الحاليون</h4>
                  <p className="text-2xl font-bold">{school.capacity.currentStudents}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">نسبة الإشغال</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-primary h-4 rounded-full"
                          style={{ width: `${getOccupancyRate()}%` }}
                        ></div>
                      </div>
                      <span className={`text-lg font-bold ${getOccupancyColor(getOccupancyRate())}`}>
                        {getOccupancyRate()}%
                      </span>
                    </div>
                    {school.capacity.waitlistCount > 0 && (
                      <div className="text-sm text-orange-600">
                        {school.capacity.waitlistCount} طالب في قائمة الانتظار
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* التسعير */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                التسعير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">الرسوم الدراسية/شهر</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-2xl font-bold">{school.pricing.tuitionPerMonth}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رسوم التسجيل</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <span className="text-2xl font-bold">{school.pricing.registrationFee}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رسوم المواد</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-purple-600" />
                    <span className="text-2xl font-bold">{school.pricing.materialFee}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رسوم المسابقات</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-orange-600" />
                    <span className="text-2xl font-bold">{school.pricing.competitionFee}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* الجدول الزمني */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                الجدول الزمني
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {school.schedule.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {school.schedule.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold capitalize">{item.day}</h4>
                          <Badge variant={item.recurring ? 'default' : 'secondary'}>
                            {item.recurring ? 'متكرر' : 'مرة واحدة'}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>من: {item.startTime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>إلى: {item.endTime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            <span>النوع: {item.sessionType === 'group' ? 'جماعي' : item.sessionType === 'private' ? 'خاص' : 'مدرسي'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    لم يتم تحديد أي جدول زمني
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* البرامج */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                البرامج
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {school.programs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {school.programs.map((program) => (
                      <div key={program.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold">{program.name}</h4>
                          <Badge variant={program.isActive ? 'default' : 'secondary'}>
                            {program.isActive ? 'نشط' : 'غير نشط'}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">الاسم بالإنجليزية:</span> {program.nameEn}
                          </div>
                          <div>
                            <span className="font-medium">الوصف:</span> {program.description}
                          </div>
                          <div>
                            <span className="font-medium">المدة:</span> {program.duration}
                          </div>
                          <div>
                            <span className="font-medium">الفئة العمرية:</span> {program.ageGroup}
                          </div>
                          <div>
                            <span className="font-medium">المستوى:</span> {program.skillLevel}
                          </div>
                          <div>
                            <span className="font-medium">السعر:</span> {program.price} ريال
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    لم يتم تحديد أي برامج
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* المرافق */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                المرافق
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {school.facilities.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {school.facilities.map((facility) => (
                      <div key={facility.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold">{facility.name}</h4>
                          <Badge variant={facility.isActive ? 'default' : 'secondary'}>
                            {facility.isActive ? 'نشط' : 'غير نشط'}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">الوصف:</span> {facility.description}
                          </div>
                          <div>
                            <span className="font-medium">السعة:</span> {facility.capacity} أشخاص
                          </div>
                          <div>
                            <span className="font-medium">النوع:</span> {facility.type}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    لم يتم تحديد أي مرافق
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* وسائل التواصل الاجتماعي */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                وسائل التواصل الاجتماعي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {school.socialMedia.facebook && (
                  <div>
                    <h4 className="font-semibold mb-2">فيسبوك</h4>
                    <div className="flex items-center gap-2">
                      <Facebook className="h-4 w-4 text-blue-600" />
                      <span className="text-lg">{school.socialMedia.facebook}</span>
                    </div>
                  </div>
                )}
                {school.socialMedia.twitter && (
                  <div>
                    <h4 className="font-semibold mb-2">تويتر</h4>
                    <div className="flex items-center gap-2">
                      <Twitter className="h-4 w-4 text-sky-600" />
                      <span className="text-lg">{school.socialMedia.twitter}</span>
                    </div>
                  </div>
                )}
                {school.socialMedia.instagram && (
                  <div>
                    <h4 className="font-semibold mb-2">انستغرام</h4>
                    <div className="flex items-center gap-2">
                      <Instagram className="h-4 w-4 text-pink-600" />
                      <span className="text-lg">{school.socialMedia.instagram}</span>
                    </div>
                  </div>
                )}
                {school.socialMedia.youtube && (
                  <div>
                    <h4 className="font-semibold mb-2">يوتيوب</h4>
                    <div className="flex items-center gap-2">
                      <Youtube className="h-4 w-4 text-red-600" />
                      <span className="text-lg">{school.socialMedia.youtube}</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            إغلاق
          </Button>
          {onEdit && (
            <Button onClick={() => onEdit(school)}>
              <Edit className="h-4 w-4 ml-2" />
              تعديل البيانات
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingSchoolDetails;
