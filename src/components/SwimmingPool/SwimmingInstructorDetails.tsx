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
import { Separator } from '@/components/ui/separator';
import { 
  Phone, 
  Mail, 
  Star, 
  Calendar,
  Award,
  UserCheck,
  Clock,
  MapPin,
  Globe,
  IdCard,
  Users,
  AlertCircle,
  FileText
} from 'lucide-react';
import { SwimmingInstructor } from '@/types/swimming';

interface SwimmingInstructorDetailsProps {
  instructor?: SwimmingInstructor | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (instructor: SwimmingInstructor) => void;
}

const SwimmingInstructorDetails: React.FC<SwimmingInstructorDetailsProps> = ({
  instructor,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!instructor) return null;

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: UserCheck, color: 'bg-green-100 text-green-800' },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: Clock, color: 'bg-red-100 text-red-800' },
      'on-leave': { label: 'في إجازة', variant: 'secondary' as const, icon: Calendar, color: 'bg-yellow-100 text-yellow-800' },
      suspended: { label: 'موقوف', variant: 'destructive' as const, icon: Clock, color: 'bg-red-100 text-red-800' },
    };
    
    const { label, icon: Icon, color } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: UserCheck, color: 'bg-gray-100 text-gray-800' };
    
    return (
      <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${color}`}>
        <Icon className="h-4 w-4" />
        <span className="font-medium">{label}</span>
      </div>
    );
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getDayName = (day: string) => {
    const days: { [key: string]: string } = {
      saturday: 'السبت',
      sunday: 'الأحد',
      monday: 'الإثنين',
      tuesday: 'الثلاثاء',
      wednesday: 'الأربعاء',
      thursday: 'الخميس',
      friday: 'الجمعة'
    };
    return days[day] || day;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>تفاصيل المدرب</span>
            <div className="flex items-center gap-3">
              {getStatusBadge(instructor.status)}
              <Button 
                variant="outline" 
                onClick={() => onEdit?.(instructor)}
                className="flex items-center gap-2"
              >
                تعديل البيانات
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            عرض جميع معلومات وتفاصيل المدرب
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الشخصية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                المعلومات الشخصية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <UserCheck className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{instructor.name}</h3>
                      <p className="text-muted-foreground">{instructor.nameEn}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <IdCard className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">الرقم الوطني</p>
                        <p className="font-medium">{instructor.nationalId}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                        <p className="font-medium">{instructor.phone}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                        <p className="font-medium">{instructor.email}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">تاريخ التعيين</p>
                      <p className="font-medium">{instructor.joinDate}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">سنوات الخبرة</p>
                      <p className="font-medium">{instructor.experience} سنوات</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">التقييم</p>
                      <div className="flex items-center gap-1">
                        {getRatingStars(instructor.rating)}
                        <span className="font-medium mr-2">({instructor.rating})</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">الساعة/ريال</p>
                      <p className="font-medium text-lg">{instructor.hourlyRate}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {instructor.bio && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-2">نبذة تعريفية</p>
                  <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-lg">
                    {instructor.bio}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* التخصصات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                التخصصات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {instructor.specialization.map((spec) => (
                  <Badge key={spec.id} variant="secondary" className="px-3 py-1">
                    {spec.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* الشهادات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                الشهادات والمؤهلات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {instructor.certifications.map((cert) => (
                  <div key={cert.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{cert.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {cert.issuingOrganization}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-sm">
                          <strong>المستوى:</strong> {cert.level}
                        </span>
                        <span className="text-sm">
                          <strong>الإصدار:</strong> {cert.issueDate}
                        </span>
                        <span className="text-sm">
                          <strong>انتهاء:</strong> {cert.expiryDate}
                        </span>
                      </div>
                    </div>
                    <Badge 
                      variant={cert.valid ? "default" : "destructive"}
                      className="px-3 py-1"
                    >
                      {cert.valid ? 'سارية' : 'منتهية'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* أوقات العمل */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                أوقات العمل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {instructor.availability.map((avail, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{getDayName(avail.day)}</p>
                      <p className="text-sm text-muted-foreground">
                        {avail.startTime} - {avail.endTime}
                      </p>
                    </div>
                    <Badge 
                      variant={avail.status === 'available' ? "default" : "secondary"}
                      className="px-3 py-1"
                    >
                      {avail.status === 'available' ? 'متاح' : 'مشغول'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* السباحة المعينة */}
          {instructor.assignedPools && instructor.assignedPools.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  السباحة المعينة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {instructor.assignedPools.map((poolId) => (
                    <Badge key={poolId} variant="outline" className="px-3 py-1">
                      {poolId}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* جهة اتصال في الطوارئ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                جهة اتصال في الطوارئ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">الاسم</p>
                  <p className="font-medium">{instructor.emergencyContact.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                  <p className="font-medium">{instructor.emergencyContact.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">صلة القرابة</p>
                  <p className="font-medium">{instructor.emergencyContact.relation}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingInstructorDetails;
