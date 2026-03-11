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
  Timer, 
  Users, 
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  Edit,
  Phone,
  Shield,
  Target,
  Activity
} from 'lucide-react';
import { PrivateSession } from '@/types/swimming';

interface PrivateSessionDetailsProps {
  session?: PrivateSession | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (session: PrivateSession) => void;
}

const PrivateSessionDetails: React.FC<PrivateSessionDetailsProps> = ({
  session,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!session) return null;

  const getStatusBadge = (status: string) => {
    const config = {
      scheduled: { label: 'مجدول', variant: 'default' as const, icon: Calendar },
      'in-progress': { label: 'قيد التنفيذ', variant: 'secondary' as const, icon: Clock },
      completed: { label: 'مكتمل', variant: 'default' as const, icon: CheckCircle },
      cancelled: { label: 'ملغي', variant: 'destructive' as const, icon: XCircle },
      'no-show': { label: 'لم يحضر', variant: 'destructive' as const, icon: AlertCircle },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: Calendar };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const config = {
      private: { label: 'خاص', variant: 'default' as const },
      'semi-private': { label: 'شبه خاص', variant: 'secondary' as const },
    };
    
    const { label, variant } = config[type as keyof typeof config] || 
      { label: type, variant: 'outline' as const };
    
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getPaymentStatusBadge = (status: string) => {
    const config = {
      pending: { label: 'معلق', variant: 'secondary' as const },
      paid: { label: 'مدفوع', variant: 'default' as const },
      partial: { label: 'مدفوع جزئياً', variant: 'secondary' as const },
      refunded: { label: 'مسترد', variant: 'destructive' as const },
    };
    
    const { label, variant } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const };
    
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getInstructorName = (instructorId: string) => {
    const instructors = {
      'instructor-1': 'محمد أحمد',
      'instructor-2': 'فاطمة علي',
      'instructor-3': 'عبدالله محمد'
    };
    return instructors[instructorId as keyof typeof instructors] || 'غير محدد';
  };

  const getPoolName = (poolId: string) => {
    const pools = {
      'pool-1': 'المسبح الأولمبي الرئيسي',
      'pool-2': 'مسبح الأطفال',
      'pool-3': 'المسبح الخارجي'
    };
    return pools[poolId as keyof typeof pools] || 'غير محدد';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>تفاصيل الجلسة الخاصة</span>
            <div className="flex items-center gap-2">
              {getTypeBadge(session.type)}
              {getStatusBadge(session.status)}
            </div>
          </DialogTitle>
          <DialogDescription>
            عرض معلومات مفصلة عن الجلسة الخاصة
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الأساسية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-5 w-5" />
                المعلومات الأساسية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">نوع الجلسة</h4>
                  {getTypeBadge(session.type)}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الحالة</h4>
                  {getStatusBadge(session.status)}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">المدرب</h4>
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-blue-600" />
                    <span className="text-lg">{getInstructorName(session.instructorId)}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">المسبح</h4>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-600" />
                    <span className="text-lg">{getPoolName(session.poolId)}</span>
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">التاريخ</h4>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-lg">{session.schedule.date}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">وقت البدء</h4>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-lg">{session.schedule.startTime}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">وقت الانتهاء</h4>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-lg">{session.schedule.endTime}</span>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <h4 className="font-semibold mb-2">المدة</h4>
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    <span className="text-lg">{session.schedule.duration} دقيقة</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* المشاركون */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                المشاركون
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {session.participants.map((participant, index) => (
                  <div key={participant.memberId} className="border rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">اسم المشارك</h4>
                        <p className="text-lg">{participant.name}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">العمر</h4>
                        <p className="text-lg">{participant.age} سنة</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">المستوى</h4>
                        <Badge variant="outline">{participant.skillLevel}</Badge>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">الاحتياجات الخاصة</h4>
                        <p className="text-lg">{participant.specialNeeds || 'لا يوجد'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* التسعير والدفع */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                التسعير والدفع
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">السعر الأساسي</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-2xl font-bold">{session.pricing.basePrice}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الرسوم الإضافية</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <span className="text-2xl font-bold">{session.pricing.additionalFees}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الإجمالي</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-purple-600" />
                    <span className="text-2xl font-bold">{session.pricing.totalPrice}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">حالة الدفع</h4>
                  {getPaymentStatusBadge(session.payment.status)}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">طريقة الدفع</h4>
                  <Badge variant="outline">{session.payment.method}</Badge>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">المبلغ المدفوع</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-2xl font-bold">{session.payment.amount}</span>
                    <span className="text-sm text-muted-foreground">ريال</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ملاحظات */}
          {session.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  ملاحظات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{session.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            إغلاق
          </Button>
          {onEdit && (
            <Button onClick={() => onEdit(session)}>
              <Edit className="h-4 w-4 ml-2" />
              تعديل الجلسة
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PrivateSessionDetails;
