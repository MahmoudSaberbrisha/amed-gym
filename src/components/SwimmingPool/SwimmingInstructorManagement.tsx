import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Phone, 
  Mail, 
  Star, 
  Calendar,
  Award,
  UserCheck,
  Clock,
  MapPin,
  Filter,
  Edit,
  Trash2
} from 'lucide-react';
import { SwimmingInstructor, instructorSpecializations } from '@/types/swimming';
import { toast } from 'sonner';
import SwimmingInstructorForm from './SwimmingInstructorForm';
import SwimmingInstructorDetails from './SwimmingInstructorDetails';

interface SwimmingInstructorManagementProps {
  instructors?: SwimmingInstructor[];
  onEdit?: (instructor: SwimmingInstructor) => void;
  onDelete?: (instructorId: string) => void;
  onView?: (instructor: SwimmingInstructor) => void;
  onAdd?: () => void;
  loading?: boolean;
}

// بيانات تجريبية للمدربين
const mockInstructors: SwimmingInstructor[] = [
  {
    id: '1',
    name: 'أحمد محمد',
    nameEn: 'Ahmed Mohamed',
    nationalId: '1234567890',
    phone: '0501234567',
    email: 'ahmed.mohamed@example.com',
    specialization: [
      { 
        id: 'beginner', 
        name: 'المبتدئين', 
        nameEn: 'Beginner',
        category: 'beginner',
        ageGroups: ['children', 'adult'],
        description: 'تدريب المبتدئين في السباحة'
      },
      { 
        id: 'advanced', 
        name: 'المتقدمين', 
        nameEn: 'Advanced',
        category: 'advanced',
        ageGroups: ['teen', 'adult'],
        description: 'تدريب المتقدمين والمحترفين'
      }
    ],
    status: 'active',
    rating: 4.5,
    experience: 8,
    hourlyRate: 150,
    certifications: [
      {
        id: '1',
        name: 'CPR',
        issuingOrganization: 'Red Cross',
        issueDate: '2020-01-01',
        expiryDate: '2025-01-01',
        level: 'Professional',
        valid: true
      },
      {
        id: '2',
        name: 'Lifeguard',
        issuingOrganization: 'American Red Cross',
        issueDate: '2020-06-01',
        expiryDate: '2024-06-01',
        level: 'Advanced',
        valid: true
      }
    ],
    availability: [
      { day: 'saturday', startTime: '08:00', endTime: '12:00', status: 'available' },
      { day: 'saturday', startTime: '16:00', endTime: '20:00', status: 'available' },
      { day: 'sunday', startTime: '08:00', endTime: '12:00', status: 'available' }
    ],
    assignedPools: ['pool-1', 'pool-2'],
    bio: 'مدرب محترف مع خبرة 8 سنوات في تدريب السباحة',
    joinDate: '2020-01-15',
    emergencyContact: {
      name: 'محمد أحمد',
      phone: '0501111111',
      relation: 'أب'
    },
    createdAt: '2020-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    name: 'فاطمة علي',
    nameEn: 'Fatima Ali',
    nationalId: '9876543210',
    phone: '0507654321',
    email: 'fatima.ali@example.com',
    specialization: [
      { 
        id: 'children', 
        name: 'الأطفال', 
        nameEn: 'Children',
        category: 'children',
        ageGroups: ['toddler', 'children'],
        description: 'متخصصة في تدريب الأطفال'
      },
      { 
        id: 'intermediate', 
        name: 'المتوسطين', 
        nameEn: 'Intermediate',
        category: 'intermediate',
        ageGroups: ['children', 'teen'],
        description: 'تدريب المستوى المتوسط'
      }
    ],
    status: 'active',
    rating: 4.8,
    experience: 5,
    hourlyRate: 120,
    certifications: [
      {
        id: '3',
        name: 'WSI',
        issuingOrganization: 'American Red Cross',
        issueDate: '2021-01-01',
        expiryDate: '2026-01-01',
        level: 'Instructor',
        valid: true
      },
      {
        id: '4',
        name: 'First Aid',
        issuingOrganization: 'Red Cross',
        issueDate: '2021-03-01',
        expiryDate: '2025-03-01',
        level: 'Basic',
        valid: true
      }
    ],
    availability: [
      { day: 'saturday', startTime: '14:00', endTime: '18:00', status: 'available' },
      { day: 'sunday', startTime: '14:00', endTime: '18:00', status: 'available' },
      { day: 'monday', startTime: '16:00', endTime: '20:00', status: 'available' }
    ],
    assignedPools: ['pool-1'],
    bio: 'متخصصة في تدريب الأطفال والشباب',
    joinDate: '2021-03-20',
    emergencyContact: {
      name: 'علي فاطمة',
      phone: '0502222222',
      relation: 'زوج'
    },
    createdAt: '2021-03-20T00:00:00Z',
    updatedAt: '2024-03-20T00:00:00Z'
  },
  {
    id: '3',
    name: 'محمد عبدالله',
    nameEn: 'Mohamed Abdullah',
    nationalId: '5556667770',
    phone: '0509876543',
    email: 'mohamed.abdullah@example.com',
    specialization: [
      { 
        id: 'competitive', 
        name: 'السباحة التنافسية', 
        nameEn: 'Competitive',
        category: 'competitive',
        ageGroups: ['teen', 'adult'],
        description: 'متخصص في السباحة التنافسية'
      }
    ],
    status: 'on-leave',
    rating: 4.9,
    experience: 12,
    hourlyRate: 200,
    certifications: [
      {
        id: '5',
        name: 'USAS',
        issuingOrganization: 'USA Swimming',
        issueDate: '2018-01-01',
        expiryDate: '2025-01-01',
        level: 'Level 4',
        valid: true
      },
      {
        id: '6',
        name: 'CPR',
        issuingOrganization: 'Red Cross',
        issueDate: '2018-06-01',
        expiryDate: '2024-06-01',
        level: 'Professional',
        valid: true
      },
      {
        id: '7',
        name: 'First Aid',
        issuingOrganization: 'Red Cross',
        issueDate: '2018-06-01',
        expiryDate: '2024-06-01',
        level: 'Advanced',
        valid: true
      }
    ],
    availability: [
      { day: 'saturday', startTime: '06:00', endTime: '10:00', status: 'available' },
      { day: 'sunday', startTime: '06:00', endTime: '10:00', status: 'available' }
    ],
    assignedPools: ['pool-2', 'pool-3'],
    bio: 'مدرب فرق وطنية سابق متخصص في السباحة التنافسية',
    joinDate: '2018-06-10',
    emergencyContact: {
      name: 'عبدالله محمد',
      phone: '0503333333',
      relation: 'أب'
    },
    createdAt: '2018-06-10T00:00:00Z',
    updatedAt: '2024-06-10T00:00:00Z'
  }
];

const SwimmingInstructorManagement: React.FC<SwimmingInstructorManagementProps> = ({
  instructors = mockInstructors,
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  onAdd = () => {},
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<SwimmingInstructor | undefined>(undefined);
  const [instructorsList, setInstructorsList] = useState<SwimmingInstructor[]>(mockInstructors);

  const handleDelete = (instructorId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المدرب؟')) {
      setInstructorsList(prev => prev.filter(i => i.id !== instructorId));
      toast.success('تم حذف المدرب بنجاح');
    }
  };

  const handleSaveInstructor = (instructor: SwimmingInstructor) => {
    if (selectedInstructor) {
      // Update existing instructor
      setInstructorsList(prev => prev.map(i => i.id === instructor.id ? instructor : i));
      toast.success('تم تحديث بيانات المدرب بنجاح');
    } else {
      // Add new instructor
      setInstructorsList(prev => [...prev, instructor]);
      toast.success('تم إضافة المدرب بنجاح');
    }
    setShowAddForm(false);
    setShowEditForm(false);
    setSelectedInstructor(undefined);
  };

  const handleEditClick = (instructor: SwimmingInstructor) => {
    setSelectedInstructor(instructor);
    setShowEditForm(true);
  };

  const handleViewClick = (instructor: SwimmingInstructor) => {
    setSelectedInstructor(instructor);
    setShowDetails(true);
  };

  const handleAddClick = () => {
    setSelectedInstructor(undefined);
    setShowAddForm(true);
  };

  const filteredInstructors = instructorsList.filter((instructor) => {
    const matchesSearch = instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         instructor.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         instructor.phone.includes(searchTerm) ||
                         instructor.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || instructor.status === statusFilter;
    const matchesSpecialization = specializationFilter === 'all' || 
      instructor.specialization.some(spec => spec.id === specializationFilter);
    
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: UserCheck },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: Clock },
      'on-leave': { label: 'في إجازة', variant: 'secondary' as const, icon: Calendar },
      suspended: { label: 'موقوف', variant: 'destructive' as const, icon: Clock },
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

  const getSpecializationNames = (specializations: any[]) => {
    return specializations.map(spec => spec.name).join(', ');
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">إدارة مدربي السباحة</h2>
          <p className="text-muted-foreground">
            إدارة وتتبع جميع مدربي السباحة في النظام
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة مدرب جديد
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">البحث والتصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم، الهاتف، أو الإيميل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="inactive">غير نشط</SelectItem>
                <SelectItem value="on-leave">في إجازة</SelectItem>
                <SelectItem value="suspended">موقوف</SelectItem>
              </SelectContent>
            </Select>
            <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
              <SelectTrigger>
                <SelectValue placeholder="التخصص" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التخصصات</SelectItem>
                {instructorSpecializations.map((spec) => (
                  <SelectItem key={spec.id} value={spec.id}>
                    {spec.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setSpecializationFilter('all');
              }}
            >
              <Filter className="h-4 w-4 ml-2" />
              مسح الفلاتر
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المدربين</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{instructorsList.length}</div>
            <p className="text-xs text-muted-foreground">
              مدرب مسجل في النظام
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدربون النشطون</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {instructorsList.filter(i => i.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              مدرب نشط حالياً
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط التقييم</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {instructorsList.length > 0 
                ? (instructorsList.reduce((sum, i) => sum + i.rating, 0) / instructorsList.length).toFixed(1)
                : '0.0'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              من 5 نجوم
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط الخبرة</CardTitle>
            <Award className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {instructorsList.length > 0 
                ? Math.round(instructorsList.reduce((sum, i) => sum + i.experience, 0) / instructorsList.length)
                : 0
              } سنوات
            </div>
            <p className="text-xs text-muted-foreground">
              متوسط سنوات الخبرة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Instructors Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة المدربين</CardTitle>
          <CardDescription>
            عرض جميع مدربي السباحة المسجلين في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredInstructors.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || specializationFilter !== 'all'
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'لا يوجد مدربون مسجلون'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>المدرب</TableHead>
                    <TableHead>التخصصات</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التقييم</TableHead>
                    <TableHead>الخبرة</TableHead>
                    <TableHead>الساعة/ريال</TableHead>
                    <TableHead>بيانات الاتصال</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInstructors.map((instructor) => (
                    <TableRow key={instructor.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <UserCheck className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{instructor.name}</p>
                            <p className="text-sm text-muted-foreground">{instructor.nameEn}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-48">
                          <p className="text-sm truncate" title={getSpecializationNames(instructor.specialization)}>
                            {getSpecializationNames(instructor.specialization)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(instructor.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {getRatingStars(instructor.rating)}
                          <span className="text-sm text-muted-foreground ml-1">
                            ({instructor.rating})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-blue-600" />
                          <span>{instructor.experience} سنوات</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{instructor.hourlyRate}</span>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3" />
                            <span>{instructor.phone}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Mail className="h-3 w-3" />
                            <span className="truncate max-w-32">{instructor.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewClick(instructor)}>
                              <UserCheck className="h-4 w-4 ml-2" />
                              عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditClick(instructor)}>
                              <Edit className="h-4 w-4 ml-2" />
                              تعديل البيانات
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDelete(instructor.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف المدرب
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Forms */}
      <SwimmingInstructorForm
        instructor={selectedInstructor}
        isOpen={showAddForm || showEditForm}
        onClose={() => {
          setShowAddForm(false);
          setShowEditForm(false);
          setSelectedInstructor(undefined);
        }}
        onSave={handleSaveInstructor}
      />

      <SwimmingInstructorDetails
        instructor={selectedInstructor}
        isOpen={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedInstructor(undefined);
        }}
        onEdit={handleEditClick}
      />
    </div>
  );
};

export default SwimmingInstructorManagement;
