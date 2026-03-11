import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Checkbox,
} from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Plus, Trash2, Phone, Mail, Calendar, Target, Heart } from 'lucide-react';
import { SwimmingMember, skillLevels, ageGroups } from '@/types/swimming';
import { toast } from 'sonner';

interface SwimmingMemberFormProps {
  member?: SwimmingMember;
  isOpen: boolean;
  onClose: () => void;
  onSave: (member: SwimmingMember) => void;
  loading?: boolean;
}

const SwimmingMemberForm: React.FC<SwimmingMemberFormProps> = ({
  member,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Partial<SwimmingMember>>({
    personalInfo: {
      name: '',
      nameEn: '',
      nationalId: '',
      dateOfBirth: '',
      age: 0,
      gender: 'male',
      phone: '',
      email: '',
      address: ''
    },
    swimmingInfo: {
      skillLevel: 'beginner',
      medicalConditions: '',
      emergencyContact: {
        name: '',
        phone: '',
        relation: ''
      },
      allergies: [],
      swimmingGoals: []
    },
    membership: {
      type: 'member',
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      schoolId: '',
      programId: '',
      instructorId: ''
    },
    subscriptions: [],
    attendance: [],
    progress: [],
    documents: {
      medicalForm: '',
      liabilityWaiver: '',
      photo: ''
    }
  });

  useEffect(() => {
    if (member) {
      setFormData(member);
    }
  }, [member]);

  const handleInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => {
      const updated = { ...prev };
      if (section === 'personalInfo') {
        updated.personalInfo = { ...prev.personalInfo, [field]: value };
      } else if (section === 'swimmingInfo') {
        updated.swimmingInfo = { ...prev.swimmingInfo, [field]: value };
      } else if (section === 'membership') {
        updated.membership = { ...prev.membership, [field]: value };
      } else if (section === 'documents') {
        updated.documents = { ...prev.documents, [field]: value };
      }
      return updated;
    });
  };

  const handleEmergencyContactChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      swimmingInfo: {
        ...prev.swimmingInfo,
        emergencyContact: {
          ...prev.swimmingInfo?.emergencyContact,
          [field]: value
        }
      }
    }));
  };

  const handleAllergyToggle = (allergy: string) => {
    const currentAllergies = formData.swimmingInfo?.allergies || [];
    const exists = currentAllergies.includes(allergy);
    
    if (exists) {
      setFormData(prev => ({
        ...prev,
        swimmingInfo: {
          ...prev.swimmingInfo,
          allergies: currentAllergies.filter(a => a !== allergy)
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        swimmingInfo: {
          ...prev.swimmingInfo,
          allergies: [...currentAllergies, allergy]
        }
      }));
    }
  };

  const handleGoalToggle = (goal: string) => {
    const currentGoals = formData.swimmingInfo?.swimmingGoals || [];
    const exists = currentGoals.includes(goal);
    
    if (exists) {
      setFormData(prev => ({
        ...prev,
        swimmingInfo: {
          ...prev.swimmingInfo,
          swimmingGoals: currentGoals.filter(g => g !== goal)
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        swimmingInfo: {
          ...prev.swimmingInfo,
          swimmingGoals: [...currentGoals, goal]
        }
      }));
    }
  };

  const calculateAge = (dateOfBirth: string) => {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleSubmit = () => {
    if (!formData.personalInfo?.name || !formData.personalInfo?.phone || !formData.personalInfo?.nationalId) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }

    const memberData: SwimmingMember = {
      id: member?.id || Date.now().toString(),
      memberId: member?.memberId || Date.now().toString(),
      swimmerId: member?.swimmerId || Date.now().toString(),
      personalInfo: {
        name: formData.personalInfo?.name || '',
        nameEn: formData.personalInfo?.nameEn || '',
        nationalId: formData.personalInfo?.nationalId || '',
        dateOfBirth: formData.personalInfo?.dateOfBirth || '',
        age: formData.personalInfo?.age || calculateAge(formData.personalInfo?.dateOfBirth || ''),
        gender: formData.personalInfo?.gender as any || 'male',
        phone: formData.personalInfo?.phone || '',
        email: formData.personalInfo?.email || '',
        address: formData.personalInfo?.address || ''
      },
      swimmingInfo: {
        skillLevel: formData.swimmingInfo?.skillLevel as any || 'beginner',
        medicalConditions: formData.swimmingInfo?.medicalConditions || '',
        emergencyContact: {
          name: formData.swimmingInfo?.emergencyContact?.name || '',
          phone: formData.swimmingInfo?.emergencyContact?.phone || '',
          relation: formData.swimmingInfo?.emergencyContact?.relation || ''
        },
        allergies: formData.swimmingInfo?.allergies || [],
        swimmingGoals: formData.swimmingInfo?.swimmingGoals || []
      },
      membership: {
        type: formData.membership?.type as any || 'member',
        status: formData.membership?.status as any || 'active',
        joinDate: formData.membership?.joinDate || new Date().toISOString().split('T')[0],
        expiryDate: formData.membership?.expiryDate,
        schoolId: formData.membership?.schoolId,
        programId: formData.membership?.programId,
        instructorId: formData.membership?.instructorId
      },
      subscriptions: member?.subscriptions || [],
      attendance: member?.attendance || [],
      progress: member?.progress || [],
      documents: {
        medicalForm: formData.documents?.medicalForm || '',
        liabilityWaiver: formData.documents?.liabilityWaiver || '',
        photo: formData.documents?.photo
      },
      createdAt: member?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(memberData);
    onClose();
  };

  const commonAllergies = [
    'حساسية من الفول السوداني',
    'حساسية من المكسرات',
    'حساسية من البيض',
    'حساسية من المكسرات الصدفية',
    'حساسية من الجوز',
    'حساسية من السمك',
    'حساسية من الأسماك',
    'حساسية من القمح',
    'حساسية من الصويا'
  ];

  const swimmingGoals = [
    'تعلم السباحة الأساسية',
    'تحسين التقنية',
    'السباحة التنافسية',
    'السباحة الاحترافية',
    'اللياقة البدنية',
    'المشاركة في المسابقات',
    'سباحة المسافات الطويلة'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {member ? 'تعديل بيانات العضو' : 'إضافة عضو جديد'}
          </DialogTitle>
          <DialogDescription>
            {member ? 'تعديل معلومات العضو المسجل' : 'إدخال بيانات عضو سباحة جديد'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الشخصية */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">المعلومات الشخصية</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">الاسم بالعربية *</Label>
                <Input
                  id="name"
                  value={formData.personalInfo?.name}
                  onChange={(e) => handleInputChange('personalInfo', 'name', e.target.value)}
                  placeholder="أدخل الاسم بالعربية"
                />
              </div>
              <div>
                <Label htmlFor="nameEn">الاسم بالإنجليزية</Label>
                <Input
                  id="nameEn"
                  value={formData.personalInfo?.nameEn}
                  onChange={(e) => handleInputChange('personalInfo', 'nameEn', e.target.value)}
                  placeholder="Enter name in English"
                />
              </div>
              <div>
                <Label htmlFor="nationalId">الرقم الوطني *</Label>
                <Input
                  id="nationalId"
                  value={formData.personalInfo?.nationalId}
                  onChange={(e) => handleInputChange('personalInfo', 'nationalId', e.target.value)}
                  placeholder="أدخل الرقم الوطني"
                />
              </div>
              <div>
                <Label htmlFor="dateOfBirth">تاريخ الميلاد</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.personalInfo?.dateOfBirth}
                  onChange={(e) => {
                    handleInputChange('personalInfo', 'dateOfBirth', e.target.value);
                    const age = calculateAge(e.target.value);
                    handleInputChange('personalInfo', 'age', age);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="gender">الجنس</Label>
                <Select value={formData.personalInfo?.gender} onValueChange={(value) => handleInputChange('personalInfo', 'gender', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الجنس" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">ذكر</SelectItem>
                    <SelectItem value="female">أنثى</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="phone">رقم الهاتف *</Label>
                <Input
                  id="phone"
                  value={formData.personalInfo?.phone}
                  onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div>
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.personalInfo?.email}
                  onChange={(e) => handleInputChange('personalInfo', 'email', e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address">العنوان</Label>
                <Textarea
                  id="address"
                  value={formData.personalInfo?.address}
                  onChange={(e) => handleInputChange('personalInfo', 'address', e.target.value)}
                  placeholder="أدخل العنوان الكامل"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* معلومات السباحة */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">معلومات السباحة</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="skillLevel">المستوى *</Label>
                <Select value={formData.swimmingInfo?.skillLevel} onValueChange={(value) => handleInputChange('swimmingInfo', 'skillLevel', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المستوى" />
                  </SelectTrigger>
                  <SelectContent>
                    {skillLevels.map((level) => (
                      <SelectItem key={level.id} value={level.id}>
                        {level.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="medicalConditions">الحالات الطبية</Label>
                <Textarea
                  id="medicalConditions"
                  value={formData.swimmingInfo?.medicalConditions}
                  onChange={(e) => handleInputChange('swimmingInfo', 'medicalConditions', e.target.value)}
                  placeholder="أي حالات طبية يجب معرفتها"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* جهة الاتصال في الطوارئ */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">جهة الاتصال في الطوارئ</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="emergencyName">الاسم *</Label>
                <Input
                  id="emergencyName"
                  value={formData.swimmingInfo?.emergencyContact?.name}
                  onChange={(e) => handleEmergencyContactChange('name', e.target.value)}
                  placeholder="اسم جهة الاتصال"
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">رقم الهاتف *</Label>
                <Input
                  id="emergencyPhone"
                  value={formData.swimmingInfo?.emergencyContact?.phone}
                  onChange={(e) => handleEmergencyContactChange('phone', e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div>
                <Label htmlFor="emergencyRelation">صلة القرابة *</Label>
                <Input
                  id="emergencyRelation"
                  value={formData.swimmingInfo?.emergencyContact?.relation}
                  onChange={(e) => handleEmergencyContactChange('relation', e.target.value)}
                  placeholder="أب، أم، زوج، إلخ"
                />
              </div>
            </CardContent>
          </Card>

          {/* الحساسية والأهداف */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">الحساسية والأهداف</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>الحساسية</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                  {commonAllergies.map((allergy) => (
                    <div key={allergy} className="flex items-center space-x-2">
                      <Checkbox
                        id={allergy}
                        checked={formData.swimmingInfo?.allergies?.includes(allergy)}
                        onCheckedChange={() => handleAllergyToggle(allergy)}
                      />
                      <Label htmlFor={allergy} className="text-sm">{allergy}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>أهداف السباحة</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                  {swimmingGoals.map((goal) => (
                    <div key={goal} className="flex items-center space-x-2">
                      <Checkbox
                        id={goal}
                        checked={formData.swimmingInfo?.swimmingGoals?.includes(goal)}
                        onCheckedChange={() => handleGoalToggle(goal)}
                      />
                      <Label htmlFor={goal} className="text-sm">{goal}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات العضوية */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">معلومات العضوية</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="membershipType">نوع العضوية</Label>
                <Select value={formData.membership?.type} onValueChange={(value) => handleInputChange('membership', 'type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر النوع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">عضو</SelectItem>
                    <SelectItem value="student">طالب</SelectItem>
                    <SelectItem value="visitor">زائر</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="membershipStatus">حالة العضوية</Label>
                <Select value={formData.membership?.status} onValueChange={(value) => handleInputChange('membership', 'status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="inactive">غير نشط</SelectItem>
                    <SelectItem value="suspended">موقوف</SelectItem>
                    <SelectItem value="graduated">متخرج</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="joinDate">تاريخ الانضمام</Label>
                <Input
                  id="joinDate"
                  type="date"
                  value={formData.membership?.joinDate}
                  onChange={(e) => handleInputChange('membership', 'joinDate', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="expiryDate">تاريخ الانتهاء</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={formData.membership?.expiryDate}
                  onChange={(e) => handleInputChange('membership', 'expiryDate', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'جاري الحفظ...' : member ? 'حفظ التعديلات' : 'إضافة العضو'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingMemberForm;
