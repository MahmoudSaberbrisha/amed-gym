import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { StadiumFormData, stadiumTypes, stadiumStatuses } from '@/types/stadium';
import { toast } from 'sonner';
import { MapPin, Phone, Mail, Users, Ruler } from 'lucide-react';

const stadiumFormSchema = z.object({
  name: z.string().min(2, 'اسم الملعب مطلوب'),
  nameEn: z.string().min(2, 'الاسم الإنجليزي مطلوب'),
  code: z.string().min(2, 'كود الملعب مطلوب'),
  type: z.enum(['football', 'multi-purpose', 'training']),
  status: z.enum(['active', 'inactive', 'maintenance']),
  capacity: z.number().min(1, 'السعة يجب أن تكون أكبر من صفر'),
  area: z.number().min(1, 'المساحة يجب أن تكون أكبر من صفر'),
  location: z.object({
    address: z.string().min(5, 'العنوان مطلوب'),
    city: z.string().min(2, 'المدينة مطلوبة'),
    district: z.string().min(2, 'الحي مطلوب'),
    postalCode: z.string().min(5, 'الرمز البريدي مطلوب'),
    coordinates: z.object({
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    }).optional(),
  }),
  contact: z.object({
    phone: z.string().min(10, 'رقم الهاتف مطلوب'),
    email: z.string().email('البريد الإلكتروني غير صالح'),
    manager: z.string().min(2, 'اسم المدير مطلوب'),
    managerPhone: z.string().min(10, 'رقم هاتف المدير مطلوب'),
  }),
  dimensions: z.object({
    length: z.number().min(1, 'الطول مطلوب'),
    width: z.number().min(1, 'العرض مطلوب'),
    grassType: z.string().min(2, 'نوع العشب مطلوب'),
    drainage: z.boolean(),
    lighting: z.boolean(),
  }),
  operatingHours: z.object({
    opening: z.string().min(1, 'وقت الفتح مطلوب'),
    closing: z.string().min(1, 'وقت الإغلاق مطلوب'),
    days: z.array(z.string()).min(1, 'يجب اختيار يوم واحد على الأقل'),
  }),
  pricing: z.object({
    hourlyRate: z.number().min(0, 'السعر يجب أن يكون رقم موجب'),
    dailyRate: z.number().min(0, 'السعر يجب أن يكون رقم موجب'),
    monthlyRate: z.number().min(0, 'السعر يجب أن يكون رقم موجب'),
    specialEventsRate: z.number().min(0, 'السعر يجب أن يكون رقم موجب'),
  }),
});

interface StadiumFormProps {
  initialData?: Partial<StadiumFormData>;
  onSubmit: (data: StadiumFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const StadiumForm: React.FC<StadiumFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const form = useForm<StadiumFormData>({
    resolver: zodResolver(stadiumFormSchema),
    defaultValues: {
      name: '',
      nameEn: '',
      code: '',
      type: 'football',
      status: 'active',
      capacity: 0,
      area: 0,
      location: {
        address: '',
        city: '',
        district: '',
        postalCode: '',
        coordinates: undefined,
      },
      contact: {
        phone: '',
        email: '',
        manager: '',
        managerPhone: '',
      },
      dimensions: {
        length: 0,
        width: 0,
        grassType: '',
        drainage: false,
        lighting: false,
      },
      operatingHours: {
        opening: '06:00',
        closing: '23:00',
        days: [],
      },
      pricing: {
        hourlyRate: 0,
        dailyRate: 0,
        monthlyRate: 0,
        specialEventsRate: 0,
      },
      ...initialData,
    },
  });

  const handleSubmit = (data: StadiumFormData) => {
    onSubmit(data);
    toast.success('تم حفظ بيانات الملعب بنجاح');
  };

  const weekDays = [
    { id: 'saturday', name: 'السبت' },
    { id: 'sunday', name: 'الأحد' },
    { id: 'monday', name: 'الإثنين' },
    { id: 'tuesday', name: 'الثلاثاء' },
    { id: 'wednesday', name: 'الأربعاء' },
    { id: 'thursday', name: 'الخميس' },
    { id: 'friday', name: 'الجمعة' },
  ];

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>
          {initialData ? 'تعديل بيانات الملعب' : 'إضافة ملعب جديد'}
        </CardTitle>
        <CardDescription>
          أدخل بيانات الملعب الأساسية والمعلومات التفصيلية
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
                <TabsTrigger value="location">الموقع والاتصال</TabsTrigger>
                <TabsTrigger value="details">المواصفات الفنية</TabsTrigger>
                <TabsTrigger value="pricing">الأسعار</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم الملعب</FormLabel>
                        <FormControl>
                          <Input placeholder="أدخل اسم الملعب" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nameEn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الاسم الإنجليزي</FormLabel>
                        <FormControl>
                          <Input placeholder="Stadium name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>كود الملعب</FormLabel>
                        <FormControl>
                          <Input placeholder="STD-001" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نوع الملعب</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر النوع" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {stadiumTypes.map((type) => (
                              <SelectItem key={type.id} value={type.id}>
                                {type.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الحالة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر الحالة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {stadiumStatuses.map((status) => (
                              <SelectItem key={status.id} value={status.id}>
                                {status.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>السعة</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1000"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المساحة (م²)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="5000"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>

              <TabsContent value="location" className="space-y-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">الموقع</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="location.address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>العنوان</FormLabel>
                          <FormControl>
                            <Input placeholder="أدخل العنوان الكامل" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location.city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>المدينة</FormLabel>
                          <FormControl>
                            <Input placeholder="الرياض" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location.district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الحي</FormLabel>
                          <FormControl>
                            <Input placeholder="النخيل" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location.postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الرمز البريدي</FormLabel>
                          <FormControl>
                            <Input placeholder="12345" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">بيانات الاتصال</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="contact.phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>رقم الهاتف</FormLabel>
                          <FormControl>
                            <Input placeholder="05xxxxxxxx" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contact.email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>البريد الإلكتروني</FormLabel>
                          <FormControl>
                            <Input placeholder="stadium@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contact.manager"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>اسم المدير</FormLabel>
                          <FormControl>
                            <Input placeholder="أدخل اسم المدير" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contact.managerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>هاتف المدير</FormLabel>
                          <FormControl>
                            <Input placeholder="05xxxxxxxx" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">المواصفات الفنية</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="dimensions.length"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الطول (م)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="105"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dimensions.width"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>العرض (م)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="68"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dimensions.grassType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>نوع العشب</FormLabel>
                          <FormControl>
                            <Input placeholder="عشب طبيعي" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="operatingHours.opening"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>وقت الفتح</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="operatingHours.closing"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>وقت الإغلاق</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="dimensions.drainage"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">نظام الصرف الصحي</FormLabel>
                            <FormDescription>
                              هل يوجد نظام صرف صحي في الملعب؟
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dimensions.lighting"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">إضاءة ليلية</FormLabel>
                            <FormDescription>
                              هل يوجد إضاءة ليلية في الملعب؟
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <FormLabel>أيام العمل</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {weekDays.map((day) => (
                        <FormField
                          key={day.id}
                          control={form.control}
                          name="operatingHours.days"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                              <FormControl>
                                <input
                                  type="checkbox"
                                  checked={field.value?.includes(day.id)}
                                  onChange={(e) => {
                                    const updatedDays = e.target.checked
                                      ? [...(field.value || []), day.id]
                                      : field.value?.filter((d) => d !== day.id);
                                    field.onChange(updatedDays);
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal">
                                {day.name}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">الأسعار</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="pricing.hourlyRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>السعر بالساعة (ريال)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="100"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricing.dailyRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>السعر باليوم (ريال)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="800"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricing.monthlyRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>السعر بالشهر (ريال)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="15000"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricing.specialEventsRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>سعر المناسبات الخاصة (ريال)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="5000"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                إلغاء
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'جاري الحفظ...' : 'حفظ'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default StadiumForm;
