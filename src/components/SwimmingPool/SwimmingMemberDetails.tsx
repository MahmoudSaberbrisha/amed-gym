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
  UserCheck,
  Clock,
  MapPin,
  Target,
  Heart,
  Edit,
  FileText,
  Shield,
  Camera,
  Activity
} from 'lucide-react';
import { SwimmingMember, skillLevels, ageGroups } from '@/types/swimming';

interface SwimmingMemberDetailsProps {
  member?: SwimmingMember | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (member: SwimmingMember) => void;
}

const SwimmingMemberDetails: React.FC<SwimmingMemberDetailsProps> = ({
  member,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!member) return null;

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: UserCheck },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: Clock },
      suspended: { label: 'موقوف', variant: 'destructive' as const, icon: Clock },
      graduated: { label: 'متخرج', variant: 'secondary' as const, icon: Award },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: UserCheck };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getSkillLevelBadge = (level: string) => {
    const config = {
      'non-swimmer': { label: 'غير سباح', variant: 'destructive' as const },
      'beginner': { label: 'مبتدئ', variant: 'secondary' as const },
      'intermediate': { label: 'متوسط', variant: 'default' as const },
      'advanced': { label: 'متقدم', variant: 'default' as const },
      'competitive': { label: 'تنافسي', variant: 'default' as const },
    };
    
    const { label, variant } = config[level as keyof typeof config] || 
      { label: level, variant: 'outline' as const };
    
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getMembershipTypeBadge = (type: string) => {
    const config = {
      member: { label: 'عضو', variant: 'default' as const, icon: Users },
      student: { label: 'طالب', variant: 'secondary' as const, icon: Target },
      visitor: { label: 'زائر', variant: 'outline' as const, icon: Users },
    };
    
    const { label, variant, icon: Icon } = config[type as keyof typeof config] || 
      { label: type, variant: 'outline' as const, icon: Users };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getAgeGroup = (age: number) => {
    const group = ageGroups.find(g => age >= g.minAge && age <= g.maxAge);
    return group ? group.name : 'غير محدد';
  };

  const getSkillLevelName = (level: string) => {
    const skillLevel = skillLevels.find(l => l.id === level);
    return skillLevel ? skillLevel.name : level;
  };

  const getActiveSubscriptions = () => {
    return member.subscriptions.filter(sub => sub.status.current === 'active').length;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>تفاصيل العضو</span>
            <div className="flex items-center gap-2">
              {getMembershipTypeBadge(member.membership.type)}
              {getStatusBadge(member.membership.status)}
            </div>
          </DialogTitle>
          <DialogDescription>
            عرض معلومات مفصلة عن العضو {member.personalInfo.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الشخصية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                المعلومات الشخصية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">الاسم</h4>
                  <p className="text-lg">{member.personalInfo.name}</p>
                  <p className="text-sm text-muted-foreground">{member.personalInfo.nameEn}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الرقم الوطني</h4>
                  <p className="text-lg">{member.personalInfo.nationalId}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">تاريخ الميلاد</h4>
                  <p className="text-lg">{member.personalInfo.dateOfBirth}</p>
                  <p className="text-sm text-muted-foreground">{member.personalInfo.age} سنة</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الجنس</h4>
                  <p className="text-lg">{member.personalInfo.gender === 'male' ? 'ذكر' : 'أنثى'}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رقم الهاتف</h4>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span className="text-lg">{member.personalInfo.phone}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">البريد الإلكتروني</h4>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span className="text-lg">{member.personalInfo.email}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">العنوان</h4>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="text-lg">{member.personalInfo.address}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات السباحة */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                معلومات السباحة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">المستوى الحالي</h4>
                  {getSkillLevelBadge(member.swimmingInfo.skillLevel)}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الفئة العمرية</h4>
                  <p className="text-lg">{getAgeGroup(member.personalInfo.age)}</p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">الحالات الطبية</h4>
                  <p className="text-lg">{member.swimmingInfo.medicalConditions || 'لا يوجد'}</p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">الحساسية</h4>
                  <div className="flex flex-wrap gap-2">
                    {member.swimmingInfo.allergies.length > 0 ? (
                      member.swimmingInfo.allergies.map((allergy, index) => (
                        <Badge key={index} variant="outline">
                          {allergy}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">لا توجد حساسية</span>
                    )}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">أهداف السباحة</h4>
                  <div className="flex flex-wrap gap-2">
                    {member.swimmingInfo.swimmingGoals.map((goal, index) => (
                      <Badge key={index} variant="secondary">
                        {goal}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* جهة الاتصال في الطوارئ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                جهة الاتصال في الطوارئ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">الاسم</h4>
                  <p className="text-lg">{member.swimmingInfo.emergencyContact.name}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رقم الهاتف</h4>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span className="text-lg">{member.swimmingInfo.emergencyContact.phone}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">صلة القرابة</h4>
                  <p className="text-lg">{member.swimmingInfo.emergencyContact.relation}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات العضوية */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                معلومات العضوية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">رقم العضوية</h4>
                  <p className="text-lg">{member.memberId}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">رقم السباح</h4>
                  <p className="text-lg">{member.swimmerId}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">تاريخ الانضمام</h4>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-lg">{member.membership.joinDate}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">تاريخ الانتهاء</h4>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-lg">{member.membership.expiryDate || 'غير محدد'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* الاشتراكات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                الاشتراكات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-red-500" />
                    <span className="font-semibold">{getActiveSubscriptions()}</span>
                    <span className="text-muted-foreground">نشط</span>
                  </div>
                  <div className="text-muted-foreground">
                    {member.subscriptions.length} إجمالي
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {member.subscriptions.map((subscription) => (
                    <div key={subscription.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{subscription.type}</h4>
                        <Badge variant={subscription.status.current === 'active' ? 'default' : 'secondary'}>
                          {subscription.status.current === 'active' ? 'نشط' : 'غير نشط'}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div>من: {subscription.startDate}</div>
                        <div>إلى: {subscription.endDate}</div>
                        <div>المبلغ: {subscription.amount} ريال</div>
                        <div>الدفع: {subscription.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</div>
                        <div>تجديد تلقائي: {subscription.autoRenewal ? 'نعم' : 'لا'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* المستندات */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                المستندات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">النموذج الطبي</h4>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span>{member.documents.medicalForm || 'غير مرفوع'}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">إخلاء المسؤولية</h4>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>{member.documents.liabilityWaiver || 'غير مرفوع'}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">الصورة الشخصية</h4>
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    <span>{member.documents.photo || 'غير مرفوعة'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            إغلاق
          </Button>
          {onEdit && (
            <Button onClick={() => onEdit(member)}>
              <Edit className="h-4 w-4 ml-2" />
              تعديل البيانات
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingMemberDetails;
