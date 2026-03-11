import { useState, useEffect } from 'react';
import { User, Camera, Mail, Phone, MapPin, Calendar, Edit, Save, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useGetUserQuery, useUpdateUserMutation, useUploadUserSignatureMutation } from '@/services/userApi';
import { useAuth } from '@/hooks/useAuth';

const UserProfile = () => {
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    address: '',
    joinDate: '',
    bio: '',
    avatar: '',
    nationalId: '',
    memberCode: '',
    branch: '',
    hireDate: '',
    salary: 0
  });

  // Get current user data
  const { data: userData, isLoading: isUserLoading, refetch: refetchUser } = useGetUserQuery(authUser?.id || '', {
    skip: !authUser?.id
  });

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [uploadAvatar] = useUploadUserSignatureMutation();

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Load user data when component mounts or userData changes
  useEffect(() => {
    if (userData && !isUserLoading) {
      const user = userData;
      const formattedData = {
        name: user.name || user.arabicName || '',
        email: user.email || '',
        phone: user.phone || '',
        position: user.position || '',
        department: user.department || '',
        address: user.address?.country && user.address?.city 
          ? `${user.address.city}, ${user.address.country}`
          : user.address || '',
        joinDate: user.hireDate || user.createdAt || '',
        bio: user.bio || '',
        avatar: user.signature || user.avatar || '',
        nationalId: user.nationalId || '',
        memberCode: user.memberCode || '',
        branch: user.branch || '',
        hireDate: user.hireDate || '',
        salary: user.salary || 0
      };
      
      setProfileData(formattedData);
      setOriginalData(formattedData);
    }
  }, [userData, isUserLoading]);

  const handleSave = async () => {
    if (!authUser?.id) {
      toast({
        title: "خطأ",
        description: "لم يتم العثور على معرف المستخدم",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const updateData = {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        position: profileData.position,
        department: profileData.department,
        address: profileData.address,
        bio: profileData.bio,
        nationalId: profileData.nationalId,
        memberCode: profileData.memberCode,
        branch: profileData.branch,
        hireDate: profileData.hireDate,
        salary: profileData.salary
      };

      await updateUser({
        id: authUser.id,
        data: updateData
      }).unwrap();

      setOriginalData(profileData);
      setIsEditing(false);
      
      toast({
        title: "نجح",
        description: "تم تحديث الملف الشخصي بنجاح"
      });
      
      // Refetch user data to get latest updates
      refetchUser();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "خطأ",
        description: error?.data?.message || error?.message || "فشل تحديث الملف الشخصي",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (originalData) {
      setProfileData(originalData);
    }
    setIsEditing(false);
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && authUser?.id) {
      setIsLoading(true);
      try {
        // First, show preview
        const reader = new FileReader();
        reader.onload = (e) => {
          setProfileData(prev => ({
            ...prev,
            avatar: e.target?.result as string
          }));
        };
        reader.readAsDataURL(file);

        // Upload to server
        await uploadAvatar({
          userId: authUser.id,
          file: file
        }).unwrap();

        toast({
          title: "نجح",
          description: "تم تحديث الصورة الشخصية بنجاح"
        });

        // Refetch user data to get latest avatar
        refetchUser();
      } catch (error: any) {
        console.error('Error uploading avatar:', error);
        toast({
          title: "خطأ",
          description: error?.data?.message || error?.message || "فشل رفع الصورة",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {isUserLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">الملف الشخصي</h1>
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} className="gap-2" disabled={isLoading}>
                <Edit className="w-4 h-4" />
                تحرير الملف
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={handleSave} className="gap-2" disabled={isLoading || isUpdating}>
                  {isLoading || isUpdating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  حفظ التغييرات
                </Button>
                <Button onClick={handleCancel} variant="outline" className="gap-2" disabled={isLoading}>
                  <X className="w-4 h-4" />
                  إلغاء
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* صورة الملف الشخصي */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-center">الصورة الشخصية</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Avatar className="w-32 h-32">
                <AvatarImage src={profileData.avatar} alt={profileData.name} />
                <AvatarFallback className="text-2xl bg-primary text-white">
                  <User className="w-16 h-16" />
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full cursor-pointer hover:bg-primary-hover transition-colors">
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                    disabled={isLoading}
                  />
                </label>
              )}
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-foreground">{profileData.name}</h3>
              <p className="text-muted-foreground">{profileData.position}</p>
              <p className="text-sm text-muted-foreground">{profileData.department}</p>
            </div>
          </CardContent>
        </Card>

        {/* معلومات شخصية */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>المعلومات الشخصية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم الكامل</Label>
                {isEditing ? (
                  <Input
                    id="name"
                    value={profileData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{profileData.name}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{profileData.email}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    value={profileData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{profileData.phone}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">المنصب</Label>
                {isEditing ? (
                  <Input
                    id="position"
                    value={profileData.position}
                    onChange={(e) => handleInputChange('position', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{profileData.position}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">القسم</Label>
                {isEditing ? (
                  <Input
                    id="department"
                    value={profileData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{profileData.department}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="joinDate">تاريخ الانضمام</Label>
                <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span>{new Date(profileData.joinDate).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">العنوان</Label>
              {isEditing ? (
                <Input
                  id="address"
                  value={profileData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{profileData.address}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">نبذة شخصية</Label>
              {isEditing ? (
                <Textarea
                  id="bio"
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  rows={3}
                />
              ) : (
                <div className="p-2 bg-muted rounded-md">
                  <span>{profileData.bio}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        </div>

          {/* إحصائيات المستخدم */}
          <Card>
            <CardHeader>
              <CardTitle>إحصائيات النشاط</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">124</div>
                  <div className="text-sm text-blue-600">العمليات المنجزة</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">45</div>
                  <div className="text-sm text-green-600">أيام النشاط</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">12</div>
                  <div className="text-sm text-orange-600">التقارير المنشأة</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">98%</div>
                  <div className="text-sm text-purple-600">معدل الأداء</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default UserProfile;