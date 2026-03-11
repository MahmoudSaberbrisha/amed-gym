import React, { useState } from 'react';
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
  Users,
  Award,
  School,
  Clock,
  MapPin,
  Filter,
  Target,
  DollarSign,
  TrendingUp,
  Edit,
  Trash2
} from 'lucide-react';
import { SwimmingSchool } from '@/types/swimming';
import { toast } from 'sonner';
import SwimmingSchoolForm from './SwimmingSchoolForm';
import SwimmingSchoolDetails from './SwimmingSchoolDetails';

interface SwimmingSchoolManagementProps {
  schools?: SwimmingSchool[];
  instructors?: any[];
  pools?: any[];
  onEdit?: (school: SwimmingSchool) => void;
  onDelete?: (schoolId: string) => void;
  onView?: (school: SwimmingSchool) => void;
  onAdd?: () => void;
  loading?: boolean;
}

// بيانات تجريبية للمدارس
const mockSchools: SwimmingSchool[] = [
  {
    id: '1',
    name: 'مدرسة النخيل للسباحة',
    nameEn: 'Al Nakheel Swimming School',
    description: 'مدرسة متخصصة في تعليم السباحة لجميع الأعمار والمستويات، مع مدربين محترفين ومرافق حديثة',
    status: 'active',
    headInstructorId: 'instructor-1',
    poolId: 'pool-1',
    capacity: {
      maxStudents: 120,
      currentStudents: 95,
      waitlistCount: 15
    },
    pricing: {
      tuitionPerMonth: 300,
      registrationFee: 100,
      materialFee: 50,
      competitionFee: 200
    },
    schedule: [
      {
        id: 'sched1',
        day: 'saturday',
        startTime: '08:00',
        endTime: '20:00',
        poolId: 'pool-1',
        instructorId: 'instructor-1',
        recurring: true,
        sessionType: 'group'
      },
      {
        id: 'sched2',
        day: 'sunday',
        startTime: '08:00',
        endTime: '20:00',
        poolId: 'pool-1',
        instructorId: 'instructor-2',
        recurring: true,
        sessionType: 'group'
      },
      {
        id: 'sched3',
        day: 'monday',
        startTime: '16:00',
        endTime: '20:00',
        poolId: 'pool-1',
        instructorId: 'instructor-1',
        recurring: true,
        sessionType: 'private'
      }
    ],
    programs: [
      {
        id: 'prog1',
        name: 'برنامج المبتدئين',
        nameEn: 'Beginners Program',
        description: 'تعليم أساسيات السباحة للأطفال والكبار',
        duration: '3 أشهر',
        ageGroup: '6-12 سنة',
        skillLevel: 'beginner',
        price: 1200,
        isActive: true
      },
      {
        id: 'prog2',
        name: 'برنامج المتقدمين',
        nameEn: 'Advanced Program',
        description: 'تطوير تقنيات السباحة المتقدمة',
        duration: '6 أشهر',
        ageGroup: '13-18 سنة',
        skillLevel: 'advanced',
        price: 2400,
        isActive: true
      }
    ],
    facilities: [
      {
        id: 'fac1',
        name: 'حوض السباحة الرئيسي',
        description: 'حوض أولمبي بحجم 25x12.5 متر',
        capacity: 50,
        type: 'pool',
        isActive: true
      },
      {
        id: 'fac2',
        name: 'حوض الأطفال',
        description: 'حوض صغير للأطفال بحجم 12.5x6 متر',
        capacity: 20,
        type: 'pool',
        isActive: true
      },
      {
        id: 'fac3',
        name: 'غرف تغيير الملابس',
        description: 'غرف تغيير ملابس مجهزة للرجال والنساء',
        capacity: 30,
        type: 'changing-room',
        isActive: true
      }
    ],
    contactInfo: {
      phone: '0501234567',
      email: 'info@nakheel-swimming.com',
      address: 'الرياض، حي النخيل، شارع الملك فهد',
      website: 'https://nakheel-swimming.com'
    },
    socialMedia: {
      facebook: 'https://facebook.com/nakheel-swimming',
      twitter: '@nakheel_swimming',
      instagram: '@nakheel_swimming',
      youtube: 'https://youtube.com/nakheel-swimming'
    },
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    name: 'أكاديمية الرياض للسباحة',
    nameEn: 'Riyadh Swimming Academy',
    description: 'أكاديمية رائدة في تعليم السباحة التنافسية مع برامج متخصصة للمواهب',
    status: 'active',
    headInstructorId: 'instructor-2',
    poolId: 'pool-2',
    capacity: {
      maxStudents: 80,
      currentStudents: 65,
      waitlistCount: 8
    },
    pricing: {
      tuitionPerMonth: 450,
      registrationFee: 150,
      materialFee: 75,
      competitionFee: 300
    },
    schedule: [
      {
        id: 'sched4',
        day: 'saturday',
        startTime: '09:00',
        endTime: '18:00',
        poolId: 'pool-2',
        instructorId: 'instructor-2',
        recurring: true,
        sessionType: 'school'
      },
      {
        id: 'sched5',
        day: 'sunday',
        startTime: '09:00',
        endTime: '18:00',
        poolId: 'pool-2',
        instructorId: 'instructor-1',
        recurring: true,
        sessionType: 'school'
      }
    ],
    programs: [
      {
        id: 'prog3',
        name: 'برنامج الناشئين',
        nameEn: 'Youth Program',
        description: 'تدريب الناشئين للمسابقات المحلية',
        duration: '12 شهر',
        ageGroup: '10-16 سنة',
        skillLevel: 'intermediate',
        price: 4800,
        isActive: true
      },
      {
        id: 'prog4',
        name: 'برنامج المحترفين',
        nameEn: 'Professional Program',
        description: 'برنامج مكثف للمحترفين والمدربين',
        duration: '6 أشهر',
        ageGroup: '16+ سنة',
        skillLevel: 'competitive',
        price: 3600,
        isActive: true
      }
    ],
    facilities: [
      {
        id: 'fac4',
        name: 'حسباحة أولمبي',
        description: 'حسباحة أولمبي بحجم 50x25 متر',
        capacity: 100,
        type: 'pool',
        isActive: true
      },
      {
        id: 'fac5',
        name: 'مركز اللياقة البدنية',
        description: 'مجهز بأحدث الأجهزة الرياضية',
        capacity: 40,
        type: 'gym',
        isActive: true
      }
    ],
    contactInfo: {
      phone: '0509876543',
      email: 'info@riyadh-academy.com',
      address: 'الرياض، حي الروضة، طريق الملك عبدالله',
      website: 'https://riyadh-academy.com'
    },
    socialMedia: {
      facebook: 'https://facebook.com/riyadh-academy',
      twitter: '@riyadh_academy',
      instagram: '@riyadh_academy',
      youtube: 'https://youtube.com/riyadh-academy'
    },
    createdAt: '2023-03-20T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '3',
    name: 'مدرسة جدة للسباحة الصيفية',
    nameEn: 'Jeddah Summer Swimming School',
    description: 'مدرسة موسمية تعمل خلال فصل الصيف فقط، متخصصة في تعليم السباحة الترفيهي',
    status: 'seasonal',
    headInstructorId: 'instructor-3',
    poolId: 'pool-3',
    capacity: {
      maxStudents: 60,
      currentStudents: 0,
      waitlistCount: 0
    },
    pricing: {
      tuitionPerMonth: 200,
      registrationFee: 50,
      materialFee: 30,
      competitionFee: 0
    },
    schedule: [
      {
        id: 'sched6',
        day: 'saturday',
        startTime: '10:00',
        endTime: '14:00',
        poolId: 'pool-3',
        instructorId: 'instructor-3',
        recurring: true,
        sessionType: 'group'
      },
      {
        id: 'sched7',
        day: 'sunday',
        startTime: '10:00',
        endTime: '14:00',
        poolId: 'pool-3',
        instructorId: 'instructor-3',
        recurring: true,
        sessionType: 'group'
      }
    ],
    programs: [
      {
        id: 'prog5',
        name: 'برنامج الصيف',
        nameEn: 'Summer Program',
        description: 'برنامج ترفيهي وتعليمي لفصل الصيف',
        duration: '3 أشهر',
        ageGroup: '5-15 سنة',
        skillLevel: 'beginner',
        price: 800,
        isActive: false
      }
    ],
    facilities: [
      {
        id: 'fac6',
        name: 'حسباحة خارجي',
        description: 'حسباحة في الهواء الطلق',
        capacity: 30,
        type: 'outdoor-pool',
        isActive: false
      }
    ],
    contactInfo: {
      phone: '0505556667',
      email: 'info@jeddah-summer.com',
      address: 'جدة، شارع الملك عبدالعزيز',
      website: 'https://jeddah-summer.com'
    },
    socialMedia: {
      facebook: 'https://facebook.com/jeddah-summer',
      twitter: '@jeddah_summer',
      instagram: '@jeddah_summer',
      youtube: ''
    },
    createdAt: '2023-06-01T00:00:00Z',
    updatedAt: '2023-09-01T00:00:00Z'
  }
];

const SwimmingSchoolManagement: React.FC<SwimmingSchoolManagementProps> = ({
  schools = mockSchools,
  instructors = [],
  pools = [],
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  onAdd = () => {},
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<SwimmingSchool | undefined>(undefined);
  const [schoolsList, setSchoolsList] = useState<SwimmingSchool[]>(mockSchools);

  const filteredSchools = schoolsList.filter((school) => {
    const matchesSearch = school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         school.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         school.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || school.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const, icon: School },
      inactive: { label: 'غير نشط', variant: 'destructive' as const, icon: Clock },
      seasonal: { label: 'موسمي', variant: 'secondary' as const, icon: Calendar },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: School };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getInstructorName = (instructorId: string) => {
    const instructor = instructors.find(i => i.id === instructorId);
    return instructor ? instructor.name : 'غير محدد';
  };

  const getPoolName = (poolId: string) => {
    const pool = pools.find(p => p.id === poolId);
    return pool ? pool.name : 'غير محدد';
  };

  const getOccupancyRate = (school: SwimmingSchool) => {
    if (school.capacity.maxStudents === 0) return 0;
    return Math.round((school.capacity.currentStudents / school.capacity.maxStudents) * 100);
  };

  const handleDelete = (schoolId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المدرسة؟')) {
      setSchoolsList(prev => prev.filter(s => s.id !== schoolId));
      toast.success('تم حذف المدرسة بنجاح');
    }
  };

  const handleSaveSchool = (school: SwimmingSchool) => {
    if (selectedSchool) {
      // Update existing school
      setSchoolsList(prev => prev.map(s => s.id === school.id ? school : s));
      toast.success('تم تحديث بيانات المدرسة بنجاح');
    } else {
      // Add new school
      setSchoolsList(prev => [...prev, school]);
      toast.success('تم إضافة المدرسة بنجاح');
    }
    setShowAddForm(false);
    setShowEditForm(false);
    setSelectedSchool(undefined);
  };

  const handleEditClick = (school: SwimmingSchool) => {
    setSelectedSchool(school);
    setShowEditForm(true);
  };

  const handleViewClick = (school: SwimmingSchool) => {
    setSelectedSchool(school);
    setShowDetails(true);
  };

  const handleAddClick = () => {
    setSelectedSchool(undefined);
    setShowAddForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">إدارة مدارس السباحة</h2>
          <p className="text-muted-foreground">
            إدارة وتتبع جميع مدارس السباحة وبرامج التدريب
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة مدرسة جديدة
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">البحث والتصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم أو الوصف..."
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
                <SelectItem value="seasonal">موسمي</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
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
            <CardTitle className="text-sm font-medium">إجمالي المدارس</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schoolsList.length}</div>
            <p className="text-xs text-muted-foreground">
              مدرسة سباحة مسجلة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدارس النشطة</CardTitle>
            <School className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {schoolsList.filter(s => s.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              مدرسة نشطة حالياً
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الطلاب</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {schoolsList.reduce((sum, school) => sum + school.capacity.currentStudents, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              طالب في جميع المدارس
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط الإشغال</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {schoolsList.length > 0 
                ? Math.round(schoolsList.reduce((sum, school) => sum + getOccupancyRate(school), 0) / schoolsList.length)
                : 0
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              متوسط نسبة الإشغال
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Schools Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة مدارس السباحة</CardTitle>
          <CardDescription>
            عرض جميع مدارس السباحة وبرامج التدريب المسجلة في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredSchools.length === 0 ? (
            <div className="text-center py-8">
              <School className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all'
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'لا توجد مدارس مسجلة'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>المدرسة</TableHead>
                    <TableHead>المدرب الرئيسي</TableHead>
                    <TableHead>المسبح</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الطلاب</TableHead>
                    <TableHead>الإشغال</TableHead>
                    <TableHead>الرسوم</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSchools.map((school) => (
                    <TableRow key={school.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <School className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{school.name}</p>
                            <p className="text-sm text-muted-foreground">{school.nameEn}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-48">
                              {school.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-blue-600" />
                          <span>{getInstructorName(school.headInstructorId)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-green-600" />
                          <span>{getPoolName(school.poolId)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(school.status)}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">{school.capacity.currentStudents}</span>
                            <span className="text-sm text-muted-foreground">/ {school.capacity.maxStudents}</span>
                          </div>
                          {school.capacity.waitlistCount > 0 && (
                            <div className="text-xs text-orange-600">
                              {school.capacity.waitlistCount} في قائمة الانتظار
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${getOccupancyRate(school)}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getOccupancyRate(school)}% إشغال
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-green-600" />
                            <span className="font-medium">{school.pricing.tuitionPerMonth}</span>
                            <span className="text-sm text-muted-foreground">/شهر</span>
                          </div>
                          {school.pricing.registrationFee > 0 && (
                            <div className="text-xs text-muted-foreground">
                              رسوم تسجيل: {school.pricing.registrationFee}
                            </div>
                          )}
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
                            <DropdownMenuItem onClick={() => handleViewClick(school)}>
                              <School className="h-4 w-4 ml-2" />
                              عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditClick(school)}>
                              <Edit className="h-4 w-4 ml-2" />
                              تعديل البيانات
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDelete(school.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف المدرسة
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
      <SwimmingSchoolForm
        school={selectedSchool}
        isOpen={showAddForm || showEditForm}
        onClose={() => {
          setShowAddForm(false);
          setShowEditForm(false);
          setSelectedSchool(undefined);
        }}
        onSave={handleSaveSchool}
      />

      <SwimmingSchoolDetails
        school={selectedSchool}
        isOpen={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedSchool(undefined);
        }}
        onEdit={handleEditClick}
      />
    </div>
  );
};

export default SwimmingSchoolManagement;
