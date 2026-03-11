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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Plus, Trash2, Phone, Mail, MapPin, School, Users, Award, Calendar, DollarSign } from 'lucide-react';
import { SwimmingSchool } from '@/types/swimming';
import { toast } from 'sonner';

interface SwimmingSchoolFormProps {
  school?: SwimmingSchool;
  isOpen: boolean;
  onClose: () => void;
  onSave: (school: SwimmingSchool) => void;
  loading?: boolean;
}

const SwimmingSchoolForm: React.FC<SwimmingSchoolFormProps> = ({
  school,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Partial<SwimmingSchool>>({
    name: '',
    nameEn: '',
    description: '',
    status: 'active',
    headInstructorId: '',
    poolId: '',
    capacity: {
      maxStudents: 0,
      currentStudents: 0,
      waitlistCount: 0
    },
    pricing: {
      tuitionPerMonth: 0,
      registrationFee: 0,
      materialFee: 0,
      competitionFee: 0
    },
    schedule: [],
    programs: [],
    facilities: [],
    contactInfo: {
      phone: '',
      email: '',
      address: '',
      website: ''
    },
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      youtube: ''
    }
  });

  useEffect(() => {
    if (school) {
      setFormData(school);
    }
  }, [school]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCapacityChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      capacity: {
        ...prev.capacity,
        [field]: value
      }
    }));
  };

  const handlePricingChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [field]: value
      }
    }));
  };

  const handleContactInfoChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value
      }
    }));
  };

  const handleSocialMediaChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [field]: value
      }
    }));
  };

  const addScheduleItem = () => {
    setFormData(prev => ({
      ...prev,
      schedule: [
        ...(prev.schedule || []),
        {
          id: Date.now().toString(),
          day: 'saturday',
          startTime: '08:00',
          endTime: '12:00',
          poolId: '',
          instructorId: '',
          recurring: true,
          sessionType: 'group'
        }
      ]
    }));
  };

  const removeScheduleItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      schedule: prev.schedule?.filter((_, i) => i !== index) || []
    }));
  };

  const updateScheduleItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      schedule: prev.schedule?.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      ) || []
    }));
  };

  const addProgram = () => {
    setFormData(prev => ({
      ...prev,
      programs: [
        ...(prev.programs || []),
        {
          id: Date.now().toString(),
          name: '',
          nameEn: '',
          description: '',
          duration: '',
          ageGroup: '',
          skillLevel: '',
          price: 0,
          isActive: true
        }
      ]
    }));
  };

  const removeProgram = (index: number) => {
    setFormData(prev => ({
      ...prev,
      programs: prev.programs?.filter((_, i) => i !== index) || []
    }));
  };

  const updateProgram = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      programs: prev.programs?.map((program, i) => 
        i === index ? { ...program, [field]: value } : program
      ) || []
    }));
  };

  const addFacility = () => {
    setFormData(prev => ({
      ...prev,
      facilities: [
        ...(prev.facilities || []),
        {
          id: Date.now().toString(),
          name: '',
          description: '',
          capacity: 0,
          type: 'pool',
          isActive: true
        }
      ]
    }));
  };

  const removeFacility = (index: number) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities?.filter((_, i) => i !== index) || []
    }));
  };

  const updateFacility = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities?.map((facility, i) => 
        i === index ? { ...facility, [field]: value } : facility
      ) || []
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.description || !formData.headInstructorId || !formData.poolId) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }

    const schoolData: SwimmingSchool = {
      id: school?.id || Date.now().toString(),
      name: formData.name || '',
      nameEn: formData.nameEn || '',
      description: formData.description || '',
      status: formData.status as any || 'active',
      headInstructorId: formData.headInstructorId || '',
      poolId: formData.poolId || '',
      capacity: {
        maxStudents: formData.capacity?.maxStudents || 0,
        currentStudents: formData.capacity?.currentStudents || 0,
        waitlistCount: formData.capacity?.waitlistCount || 0
      },
      pricing: {
        tuitionPerMonth: formData.pricing?.tuitionPerMonth || 0,
        registrationFee: formData.pricing?.registrationFee || 0,
        materialFee: formData.pricing?.materialFee || 0,
        competitionFee: formData.pricing?.competitionFee || 0
      },
      schedule: formData.schedule || [],
      programs: formData.programs || [],
      facilities: formData.facilities || [],
      contactInfo: {
        phone: formData.contactInfo?.phone || '',
        email: formData.contactInfo?.email || '',
        address: formData.contactInfo?.address || '',
        website: formData.contactInfo?.website || ''
      },
      socialMedia: {
        facebook: formData.socialMedia?.facebook || '',
        twitter: formData.socialMedia?.twitter || '',
        instagram: formData.socialMedia?.instagram || '',
        youtube: formData.socialMedia?.youtube || ''
      },
      createdAt: school?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(schoolData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {school ? 'تعديل بيانات المدرسة' : 'إضافة مدرسة جديدة'}
          </DialogTitle>
          <DialogDescription>
            {school ? 'تعديل معلومات المدرسة المسجلة' : 'إدخال بيانات مدرسة سباحة جديدة'}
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
                <Label htmlFor="name">اسم المدرسة بالعربية *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="أدخل اسم المدرسة بالعربية"
                />
              </div>
              <div>
                <Label htmlFor="nameEn">اسم المدرسة بالإنجليزية</Label>
                <Input
                  id="nameEn"
                  value={formData.nameEn}
                  onChange={(e) => handleInputChange('nameEn', e.target.value)}
                  placeholder="Enter school name in English"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="description">الوصف *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="أدخل وصفاً للمدرسة وبرامجها"
                  rows={3}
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
                    <SelectItem value="seasonal">موسمي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* معلومات الاتصال */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">معلومات الاتصال</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  value={formData.contactInfo?.phone}
                  onChange={(e) => handleContactInfoChange('phone', e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div>
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.contactInfo?.email}
                  onChange={(e) => handleContactInfoChange('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address">العنوان</Label>
                <Textarea
                  id="address"
                  value={formData.contactInfo?.address}
                  onChange={(e) => handleContactInfoChange('address', e.target.value)}
                  placeholder="أدخل العنوان الكامل"
                  rows={2}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="website">الموقع الإلكتروني</Label>
                <Input
                  id="website"
                  value={formData.contactInfo?.website}
                  onChange={(e) => handleContactInfoChange('website', e.target.value)}
                  placeholder="https://example.com"
                />
              </div>
            </CardContent>
          </Card>

          {/* السعة والتسعير */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">السعة والتسعير</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="maxStudents">الحد الأقصى للطلاب</Label>
                <Input
                  id="maxStudents"
                  type="number"
                  value={formData.capacity?.maxStudents}
                  onChange={(e) => handleCapacityChange('maxStudents', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="currentStudents">الطلاب الحاليون</Label>
                <Input
                  id="currentStudents"
                  type="number"
                  value={formData.capacity?.currentStudents}
                  onChange={(e) => handleCapacityChange('currentStudents', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="tuitionPerMonth">الرسوم الدراسية/شهر</Label>
                <Input
                  id="tuitionPerMonth"
                  type="number"
                  value={formData.pricing?.tuitionPerMonth}
                  onChange={(e) => handlePricingChange('tuitionPerMonth', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="registrationFee">رسوم التسجيل</Label>
                <Input
                  id="registrationFee"
                  type="number"
                  value={formData.pricing?.registrationFee}
                  onChange={(e) => handlePricingChange('registrationFee', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* الجدول الزمني */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                الجدول الزمني
                <Button type="button" variant="outline" size="sm" onClick={addScheduleItem}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة وقت
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.schedule?.map((item, index) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor={`day-${index}`}>اليوم</Label>
                        <Select value={item.day} onValueChange={(value) => updateScheduleItem(index, 'day', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر اليوم" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="saturday">السبت</SelectItem>
                            <SelectItem value="sunday">الأحد</SelectItem>
                            <SelectItem value="monday">الإثنين</SelectItem>
                            <SelectItem value="tuesday">الثلاثاء</SelectItem>
                            <SelectItem value="wednesday">الأربعاء</SelectItem>
                            <SelectItem value="thursday">الخميس</SelectItem>
                            <SelectItem value="friday">الجمعة</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor={`startTime-${index}`}>وقت البدء</Label>
                        <Input
                          id={`startTime-${index}`}
                          type="time"
                          value={item.startTime}
                          onChange={(e) => updateScheduleItem(index, 'startTime', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`endTime-${index}`}>وقت الانتهاء</Label>
                        <Input
                          id={`endTime-${index}`}
                          type="time"
                          value={item.endTime}
                          onChange={(e) => updateScheduleItem(index, 'endTime', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeScheduleItem(index)}
                      >
                        <Trash2 className="h-4 w-4 ml-2" />
                        حذف
                      </Button>
                    </div>
                  </div>
                )) || (
                  <p className="text-muted-foreground text-center py-4">
                    لم يتم إضافة أي أوقات بعد
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'جاري الحفظ...' : school ? 'حفظ التعديلات' : 'إضافة المدرسة'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SwimmingSchoolForm;
