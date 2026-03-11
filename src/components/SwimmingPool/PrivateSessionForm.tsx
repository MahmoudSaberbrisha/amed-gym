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
import { X, Plus, Trash2, Timer, Users, Calendar, Clock, DollarSign, MapPin, UserCheck } from 'lucide-react';
import { PrivateSession, PrivateSessionParticipant } from '@/types/swimming';
import { toast } from 'sonner';

interface PrivateSessionFormProps {
  session?: PrivateSession;
  isOpen: boolean;
  onClose: () => void;
  onSave: (session: PrivateSession) => void;
  loading?: boolean;
}

const PrivateSessionForm: React.FC<PrivateSessionFormProps> = ({
  session,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [formData, setFormData] = useState<Partial<PrivateSession>>({
    memberId: '',
    type: 'private',
    status: 'scheduled',
    instructorId: '',
    poolId: '',
    schedule: {
      date: '',
      startTime: '',
      endTime: '',
      duration: 60
    },
    participants: [],
    objectives: [],
    notes: '',
    pricing: {
      basePrice: 0,
      additionalFees: 0,
      totalPrice: 0
    },
    payment: {
      status: 'pending',
      method: 'cash',
      amount: 0
    }
  });

  useEffect(() => {
    if (session) {
      setFormData(session);
    }
  }, [session]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleScheduleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule!,
        [field]: value
      }
    }));
  };

  const handlePricingChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing!,
        [field]: value
      }
    }));
  };

  const handlePaymentChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      payment: {
        ...prev.payment!,
        [field]: value
      }
    }));
  };

  const addParticipant = () => {
    setFormData(prev => ({
      ...prev,
      participants: [
        ...(prev.participants || []),
        {
          memberId: Date.now().toString(),
          name: '',
          skillLevel: 'beginner',
          age: 0,
          specialNeeds: ''
        }
      ]
    }));
  };

  const removeParticipant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants?.filter((_, i) => i !== index) || []
    }));
  };

  const updateParticipant = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants?.map((participant, i) => 
        i === index ? { ...participant, [field]: value } : participant
      ) || []
    }));
  };

  const addObjective = () => {
    setFormData(prev => ({
      ...prev,
      objectives: [
        ...(prev.objectives || []),
        ''
      ]
    }));
  };

  const removeObjective = (index: number) => {
    setFormData(prev => ({
      ...prev,
      objectives: prev.objectives?.filter((_, i) => i !== index) || []
    }));
  };

  const updateObjective = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      objectives: prev.objectives?.map((obj, i) => 
        i === index ? value : obj
      ) || []
    }));
  };

  const calculateTotalPrice = () => {
    const basePrice = formData.pricing?.basePrice || 0;
    const additionalFees = formData.pricing?.additionalFees || 0;
    const total = basePrice + additionalFees;
    
    setFormData(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing!,
        totalPrice: total
      },
      payment: {
        ...prev.payment!,
        amount: total
      }
    }));
  };

  useEffect(() => {
    calculateTotalPrice();
  }, [formData.pricing?.basePrice, formData.pricing?.additionalFees]);

  const handleSubmit = () => {
    if (!formData.memberId || !formData.instructorId || !formData.poolId || !formData.schedule?.date || !formData.schedule?.startTime) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }

    if (!formData.participants || formData.participants.length === 0) {
      toast.error('يرجى إضافة مشارك واحد على الأقل');
      return;
    }

    const sessionData: PrivateSession = {
      id: session?.id || Date.now().toString(),
      memberId: formData.memberId || '',
      type: formData.type as any || 'private',
      status: formData.status as any || 'scheduled',
      instructorId: formData.instructorId || '',
      poolId: formData.poolId || '',
      schedule: {
        date: formData.schedule?.date || '',
        startTime: formData.schedule?.startTime || '',
        endTime: formData.schedule?.endTime || '',
        duration: formData.schedule?.duration || 60
      },
      participants: formData.participants || [],
      objectives: formData.objectives || [],
      notes: formData.notes || '',
      pricing: {
        basePrice: formData.pricing?.basePrice || 0,
        additionalFees: formData.pricing?.additionalFees || 0,
        totalPrice: formData.pricing?.totalPrice || 0
      },
      payment: {
        status: formData.payment?.status as any || 'pending',
        method: formData.payment?.method as any || 'cash',
        amount: formData.payment?.amount || 0
      },
      createdAt: session?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(sessionData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {session ? 'تعديل بيانات الجلسة' : 'جدولة جلسة جديدة'}
          </DialogTitle>
          <DialogDescription>
            {session ? 'تعديل معلومات الجلسة المسجلة' : 'إدخال بيانات جلسة خاصة جديدة'}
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
                <Label htmlFor="memberId">العضو *</Label>
                <Select value={formData.memberId} onValueChange={(value) => handleInputChange('memberId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العضو" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member-1">محمد أحمد</SelectItem>
                    <SelectItem value="member-2">فاطمة علي</SelectItem>
                    <SelectItem value="member-3">عبدالله محمد</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="type">نوع الجلسة</Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الجلسة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">خاص</SelectItem>
                    <SelectItem value="semi-private">شبه خاص</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">الحالة</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">مجدول</SelectItem>
                    <SelectItem value="in-progress">قيد التنفيذ</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="cancelled">ملغي</SelectItem>
                    <SelectItem value="no-show">لم يحضر</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="instructorId">المدرب *</Label>
                <Select value={formData.instructorId} onValueChange={(value) => handleInputChange('instructorId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المدرب" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="instructor-1">محمد أحمد</SelectItem>
                    <SelectItem value="instructor-2">فاطمة علي</SelectItem>
                    <SelectItem value="instructor-3">عبدالله محمد</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="poolId">المسبح *</Label>
                <Select value={formData.poolId} onValueChange={(value) => handleInputChange('poolId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المسبح" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pool-1">المسبح الأولمبي الرئيسي</SelectItem>
                    <SelectItem value="pool-2">مسبح الأطفال</SelectItem>
                    <SelectItem value="pool-3">المسبح الخارجي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* الجدول الزمني */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">الجدول الزمني</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date">التاريخ *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.schedule?.date}
                  onChange={(e) => handleScheduleChange('date', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="startTime">وقت البدء *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.schedule?.startTime}
                  onChange={(e) => handleScheduleChange('startTime', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="endTime">وقت الانتهاء</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.schedule?.endTime}
                  onChange={(e) => handleScheduleChange('endTime', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="duration">المدة (دقيقة)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.schedule?.duration}
                  onChange={(e) => handleScheduleChange('duration', parseInt(e.target.value))}
                  placeholder="60"
                />
              </div>
            </CardContent>
          </Card>

          {/* المشاركون */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                المشاركون
                <Button type="button" variant="outline" size="sm" onClick={addParticipant}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة مشارك
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.participants?.map((participant, index) => (
                  <div key={participant.memberId} className="border rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`name-${index}`}>الاسم *</Label>
                        <Input
                          id={`name-${index}`}
                          value={participant.name}
                          onChange={(e) => updateParticipant(index, 'name', e.target.value)}
                          placeholder="أدخل اسم المشارك"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`age-${index}`}>العمر</Label>
                        <Input
                          id={`age-${index}`}
                          type="number"
                          value={participant.age}
                          onChange={(e) => updateParticipant(index, 'age', parseInt(e.target.value))}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`skillLevel-${index}`}>المستوى</Label>
                        <Select value={participant.skillLevel} onValueChange={(value) => updateParticipant(index, 'skillLevel', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المستوى" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="non-swimmer">غير سباح</SelectItem>
                            <SelectItem value="beginner">مبتدئ</SelectItem>
                            <SelectItem value="intermediate">متوسط</SelectItem>
                            <SelectItem value="advanced">متقدم</SelectItem>
                            <SelectItem value="competitive">تنافسي</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor={`specialNeeds-${index}`}>احتياجات خاصة</Label>
                        <Input
                          id={`specialNeeds-${index}`}
                          value={participant.specialNeeds}
                          onChange={(e) => updateParticipant(index, 'specialNeeds', e.target.value)}
                          placeholder="أي احتياجات خاصة"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-4">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeParticipant(index)}
                      >
                        <Trash2 className="h-4 w-4 ml-2" />
                        حذف المشارك
                      </Button>
                    </div>
                  </div>
                )) || (
                  <p className="text-muted-foreground text-center py-4">
                    لم يتم إضافة أي مشاركين بعد
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* الأهداف */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                أهداف الجلسة
                <Button type="button" variant="outline" size="sm" onClick={addObjective}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة هدف
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {formData.objectives?.map((objective, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      placeholder="أدخل هدف الجلسة"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeObjective(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )) || (
                  <p className="text-muted-foreground text-center py-2">
                    لم يتم إضافة أي أهداف
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* التسعير والدفع */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">التسعير والدفع</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="basePrice">السعر الأساسي</Label>
                <Input
                  id="basePrice"
                  type="number"
                  value={formData.pricing?.basePrice}
                  onChange={(e) => handlePricingChange('basePrice', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="additionalFees">رسوم إضافية</Label>
                <Input
                  id="additionalFees"
                  type="number"
                  value={formData.pricing?.additionalFees}
                  onChange={(e) => handlePricingChange('additionalFees', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="totalPrice">الإجمالي</Label>
                <Input
                  id="totalPrice"
                  type="number"
                  value={formData.pricing?.totalPrice}
                  readOnly
                  className="bg-gray-50"
                />
              </div>
              <div>
                <Label htmlFor="paymentMethod">طريقة الدفع</Label>
                <Select value={formData.payment?.method} onValueChange={(value) => handlePaymentChange('method', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر طريقة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">نقدي</SelectItem>
                    <SelectItem value="card">بطاقة ائتمان</SelectItem>
                    <SelectItem value="bank-transfer">تحويل بنكي</SelectItem>
                    <SelectItem value="online">دفع إلكتروني</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="paymentStatus">حالة الدفع</Label>
                <Select value={formData.payment?.status} onValueChange={(value) => handlePaymentChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر حالة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">معلق</SelectItem>
                    <SelectItem value="paid">مدفوع</SelectItem>
                    <SelectItem value="partial">مدفوع جزئياً</SelectItem>
                    <SelectItem value="refunded">مسترد</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="amount">المبلغ المدفوع</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.payment?.amount}
                  onChange={(e) => handlePaymentChange('amount', parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* ملاحظات */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ملاحظات</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="أي ملاحظات إضافية حول الجلسة"
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'جاري الحفظ...' : session ? 'حفظ التعديلات' : 'جدولة الجلسة'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PrivateSessionForm;
