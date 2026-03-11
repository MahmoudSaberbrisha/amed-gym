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
import { X, Plus, Trash2 } from 'lucide-react';
import { SwimmingInstructor, InstructorSpecialization, InstructorCertification, InstructorAvailability } from '@/types/swimming';
import { toast } from 'sonner';

interface SwimmingInstructorFormProps {
  instructor?: SwimmingInstructor;
  isOpen: boolean;
  onClose: () => void;
  onSave: (instructor: SwimmingInstructor) => void;
  loading?: boolean;
}

const specializationOptions: InstructorSpecialization[] = [
  {
    id: 'beginner',
    name: 'المبتدئين',
    nameEn: 'Beginner',
    category: 'beginner',
    ageGroups: ['children', 'adult'],
    description: 'تدريب المبتدئين في السباحة'
  },
  {
    id: 'intermediate',
    name: 'المتوسطين',
    nameEn: 'Intermediate',
    category: 'intermediate',
    ageGroups: ['children', 'teen'],
    description: 'تدريب المستوى المتوسط'
  },
  {
    id: 'advanced',
    name: 'المتقدمين',
    nameEn: 'Advanced',
    category: 'advanced',
    ageGroups: ['teen', 'adult'],
    description: 'تدريب المتقدمين والمحترفين'
  },
  {
    id: 'children',
    name: 'الأطفال',
    nameEn: 'Children',
    category: 'children',
    ageGroups: ['toddler', 'children'],
    description: 'متخصص في تدريب الأطفال'
  },
  {
    id: 'competitive',
    name: 'السباحة التنافسية',
    nameEn: 'Competitive',
    category: 'competitive',
    ageGroups: ['teen', 'adult'],
    description: 'متخصص في السباحة التنافسية'
  },
  {
    id: 'therapy',
    name: 'العلاج المائي',
    nameEn: 'Therapy',
    category: 'therapy',
    ageGroups: ['adult', 'senior'],
    description: 'العلاج الطبيعي بالماء'
  }
];

const daysOfWeek = [
  { value: 'saturday', label: 'السبت' },
  { value: 'sunday', label: 'الأحد' },
  { value: 'monday', label: 'الإثنين' },
  { value: 'tuesday', label: 'الثلاثاء' },
  { value: 'wednesday', label: 'الأربعاء' },
  { value: 'thursday', label: 'الخميس' },
  { value: 'friday', label: 'الجمعة' }
];

const SwimmingInstructorForm: React.FC<SwimmingInstructorFormProps> = ({
  instructor,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Partial<SwimmingInstructor>>({
    name: '',
    nameEn: '',
    nationalId: '',
    phone: '',
    email: '',
    specialization: [],
    status: 'active',
    rating: 0,
    experience: 0,
    hourlyRate: 0,
    certifications: [],
    availability: [],
    assignedPools: [],
    bio: '',
    joinDate: new Date().toISOString().split('T')[0],
    emergencyContact: {
      name: '',
      phone: '',
      relation: ''
    }
  });

  const [newCertification, setNewCertification] = useState<Partial<InstructorCertification>>({});
  const [newAvailability, setNewAvailability] = useState<Partial<InstructorAvailability>>({});

  useEffect(() => {
    if (instructor) {
      setFormData(instructor);
    }
  }, [instructor]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEmergencyContactChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact!,
        [field]: value
      }
    }));
  };

  const handleSpecializationToggle = (spec: InstructorSpecialization) => {
    const currentSpecs = formData.specialization || [];
    const exists = currentSpecs.find(s => s.id === spec.id);
    
    if (exists) {
      setFormData(prev => ({
        ...prev,
        specialization: currentSpecs.filter(s => s.id !== spec.id)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        specialization: [...currentSpecs, spec]
      }));
    }
  };

  const addCertification = () => {
    if (newCertification.name && newCertification.issuingOrganization) {
      const cert: InstructorCertification = {
        id: Date.now().toString(),
        name: newCertification.name,
        issuingOrganization: newCertification.issuingOrganization,
        issueDate: newCertification.issueDate || '',
        expiryDate: newCertification.expiryDate || '',
        level: newCertification.level || '',
        valid: true
      };
      
      setFormData(prev => ({
        ...prev,
        certifications: [...(prev.certifications || []), cert]
      }));
      
      setNewCertification({});
    }
  };

  const removeCertification = (certId: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications?.filter(c => c.id !== certId) || []
    }));
  };

  const addAvailability = () => {
    if (newAvailability.day && newAvailability.startTime && newAvailability.endTime) {
      const avail: InstructorAvailability = {
        day: newAvailability.day,
        startTime: newAvailability.startTime,
        endTime: newAvailability.endTime,
        status: 'available'
      };
      
      setFormData(prev => ({
        ...prev,
        availability: [...(prev.availability || []), avail]
      }));
      
      setNewAvailability({});
    }
  };

  const removeAvailability = (index: number) => {
    setFormData(prev => ({
      ...prev,
      availability: prev.availability?.filter((_, i) => i !== index) || []
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.phone || !formData.email) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }

    const instructorData: SwimmingInstructor = {
      id: instructor?.id || Date.now().toString(),
      name: formData.name || '',
      nameEn: formData.nameEn || '',
      nationalId: formData.nationalId || '',
      phone: formData.phone || '',
      email: formData.email || '',
      specialization: formData.specialization || [],
      status: formData.status as any || 'active',
      rating: formData.rating || 0,
      experience: formData.experience || 0,
      hourlyRate: formData.hourlyRate || 0,
      certifications: formData.certifications || [],
      availability: formData.availability || [],
      assignedPools: formData.assignedPools || [],
      bio: formData.bio || '',
      joinDate: formData.joinDate || new Date().toISOString().split('T')[0],
      emergencyContact: formData.emergencyContact || {
        name: '',
        phone: '',
        relation: ''
      },
      createdAt: instructor?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(instructorData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {instructor ? 'تعديل بيانات المدرب' : 'إضافة مدرب جديد'}
          </DialogTitle>
          <DialogDescription>
            {instructor ? 'تعديل معلومات المدرب المسجل' : 'إدخال بيانات مدرب سباحة جديد'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* المعلومات الأساسية */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">المعلومات الأساسية</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">الاسم بالعربية *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="أدخل الاسم بالعربية"
                />
              </div>
              <div>
                <Label htmlFor="nameEn">الاسم بالإنجليزية</Label>
                <Input
                  id="nameEn"
                  value={formData.nameEn}
                  onChange={(e) => handleInputChange('nameEn', e.target.value)}
                  placeholder="Enter name in English"
                />
              </div>
              <div>
                <Label htmlFor="nationalId">الرقم الوطني *</Label>
                <Input
                  id="nationalId"
                  value={formData.nationalId}
                  onChange={(e) => handleInputChange('nationalId', e.target.value)}
                  placeholder="أدخل الرقم الوطني"
                />
              </div>
              <div>
                <Label htmlFor="phone">رقم الهاتف *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div>
                <Label htmlFor="email">البريد الإلكتروني *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div>
                <Label htmlFor="joinDate">تاريخ التعيين</Label>
                <Input
                  id="joinDate"
                  type="date"
                  value={formData.joinDate}
                  onChange={(e) => handleInputChange('joinDate', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* المعلومات المهنية */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">المعلومات المهنية</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="experience">سنوات الخبرة</Label>
                <Input
                  id="experience"
                  type="number"
                  value={formData.experience}
                  onChange={(e) => handleInputChange('experience', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="hourlyRate">الساعة/ريال</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  value={formData.hourlyRate}
                  onChange={(e) => handleInputChange('hourlyRate', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="rating">التقييم (1-5)</Label>
                <Input
                  id="rating"
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={(e) => handleInputChange('rating', parseFloat(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="status">الحالة</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="inactive">غير نشط</SelectItem>
                    <SelectItem value="on-leave">في إجازة</SelectItem>
                    <SelectItem value="suspended">موقوف</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="bio">نبذة تعريفية</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="اكتب نبذة تعريفية عن المدرب..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* التخصصات */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">التخصصات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {specializationOptions.map((spec) => (
                  <div key={spec.id} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id={spec.id}
                      checked={formData.specialization?.some(s => s.id === spec.id)}
                      onCheckedChange={() => handleSpecializationToggle(spec)}
                    />
                    <Label htmlFor={spec.id} className="text-sm">
                      {spec.name}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* الشهادات */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">الشهادات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* إضافة شهادة جديدة */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Input
                  placeholder="اسم الشهادة"
                  value={newCertification.name}
                  onChange={(e) => setNewCertification(prev => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  placeholder="الجهة المانحة"
                  value={newCertification.issuingOrganization}
                  onChange={(e) => setNewCertification(prev => ({ ...prev, issuingOrganization: e.target.value }))}
                />
                <Input
                  type="date"
                  placeholder="تاريخ الإصدار"
                  value={newCertification.issueDate}
                  onChange={(e) => setNewCertification(prev => ({ ...prev, issueDate: e.target.value }))}
                />
                <Button onClick={addCertification} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  إضافة شهادة
                </Button>
              </div>

              {/* قائمة الشهادات */}
              <div className="space-y-2">
                {formData.certifications?.map((cert) => (
                  <div key={cert.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{cert.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {cert.issuingOrganization} - {cert.issueDate}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCertification(cert.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* أوقات العمل */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">أوقات العمل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* إضافة وقت جديد */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Select value={newAvailability.day} onValueChange={(value) => setNewAvailability(prev => ({ ...prev, day: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اليوم" />
                  </SelectTrigger>
                  <SelectContent>
                    {daysOfWeek.map((day) => (
                      <SelectItem key={day.value} value={day.value}>
                        {day.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="time"
                  placeholder="من"
                  value={newAvailability.startTime}
                  onChange={(e) => setNewAvailability(prev => ({ ...prev, startTime: e.target.value }))}
                />
                <Input
                  type="time"
                  placeholder="إلى"
                  value={newAvailability.endTime}
                  onChange={(e) => setNewAvailability(prev => ({ ...prev, endTime: e.target.value }))}
                />
                <Button onClick={addAvailability} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  إضافة وقت
                </Button>
              </div>

              {/* قائمة الأوقات */}
              <div className="space-y-2">
                {formData.availability?.map((avail, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {daysOfWeek.find(d => d.value === avail.day)?.label}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {avail.startTime} - {avail.endTime}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAvailability(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* جهة اتصال في الطوارئ */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">جهة اتصال في الطوارئ</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="emergencyName">الاسم *</Label>
                <Input
                  id="emergencyName"
                  value={formData.emergencyContact?.name}
                  onChange={(e) => handleEmergencyContactChange('name', e.target.value)}
                  placeholder="اسم جهة الاتصال"
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">رقم الهاتف *</Label>
                <Input
                  id="emergencyPhone"
                  value={formData.emergencyContact?.phone}
                  onChange={(e) => handleEmergencyContactChange('phone', e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div>
                <Label htmlFor="emergencyRelation">صلة القرابة *</Label>
                <Input
                  id="emergencyRelation"
                  value={formData.emergencyContact?.relation}
                  onChange={(e) => handleEmergencyContactChange('relation', e.target.value)}
                  placeholder="أب، أم، زوج، إلخ"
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
            {loading ? 'جاري الحفظ...' : instructor ? 'حفظ التعديلات' : 'إضافة المدرب'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingInstructorForm;
