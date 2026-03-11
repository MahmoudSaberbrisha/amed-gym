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
  Calendar,
  Users,
  Award,
  UserCheck,
  Clock,
  MapPin,
  Filter,
  Star,
  Target,
  Heart,
  Edit,
  Trash2
} from 'lucide-react';
import { SwimmingMember, skillLevels, ageGroups } from '@/types/swimming';
import { toast } from 'sonner';
import SwimmingMemberForm from './SwimmingMemberForm';
import SwimmingMemberDetails from './SwimmingMemberDetails';

interface SwimmingMemberManagementProps {
  members?: SwimmingMember[];
  onEdit?: (member: SwimmingMember) => void;
  onDelete?: (memberId: string) => void;
  onView?: (member: SwimmingMember) => void;
  onAdd?: () => void;
  loading?: boolean;
}

// بيانات تجريبية للأعضاء
const mockMembers: SwimmingMember[] = [
  {
    id: '1',
    memberId: 'MEM001',
    swimmerId: 'SW001',
    personalInfo: {
      name: 'محمد أحمد',
      nameEn: 'Mohamed Ahmed',
      nationalId: '1234567890',
      dateOfBirth: '2010-05-15',
      age: 14,
      gender: 'male',
      phone: '0501234567',
      email: 'mohamed.ahmed@example.com',
      address: 'الرياض، حي النخيل'
    },
    swimmingInfo: {
      skillLevel: 'intermediate',
      medicalConditions: 'لا يوجد',
      emergencyContact: {
        name: 'أحمد محمد',
        phone: '0501111111',
        relation: 'أب'
      },
      allergies: ['حساسية من الفول السوداني'],
      swimmingGoals: ['تحسين التقنية', 'المشاركة في المسابقات']
    },
    membership: {
      type: 'student',
      status: 'active',
      joinDate: '2023-01-15',
      expiryDate: '2024-01-15',
      schoolId: 'school-1',
      programId: 'program-1',
      instructorId: 'instructor-1'
    },
    subscriptions: [
      {
        id: 'sub1',
        memberId: '1',
        type: {
          id: 'monthly',
          name: 'شهري',
          nameEn: 'Monthly',
          category: 'monthly',
          includedServices: ['general-access'],
          validityPeriod: 30,
          basePrice: 300,
          isActive: true
        },
        category: 'general',
        status: {
          current: 'active',
          lastUpdated: '2024-01-01T00:00:00Z'
        },
        duration: {
          startDate: '2024-01-01',
          endDate: '2024-01-31',
          totalSessions: 30,
          usedSessions: 15,
          remainingSessions: 15
        },
        pricing: {
          totalAmount: 300,
          paidAmount: 300,
          remainingAmount: 0,
          currency: 'SAR'
        },
        schedule: [],
        paymentMethod: 'cash',
        autoRenewal: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    attendance: [
      {
        id: 'att1',
        memberId: '1',
        date: '2024-01-15',
        checkIn: '16:00',
        checkOut: '17:30',
        status: 'present',
        notes: 'أداء ممتاز'
      }
    ],
    progress: [
      {
        id: 'prog1',
        memberId: '1',
        instructorId: 'instructor-1',
        reportDate: '2024-01-15',
        period: {
          startDate: '2024-01-01',
          endDate: '2024-01-15'
        },
        skillAssessment: [],
        overallProgress: 'good',
        recommendations: ['التركيز على تقنية الحرة'],
        nextGoals: ['تحسين السرعة'],
        instructorComments: 'تحسن ملحوظ في تقنية الحرة'
      }
    ],
    documents: {
      medicalForm: 'medical-form-1.pdf',
      liabilityWaiver: 'waiver-1.pdf',
      photo: 'photo-1.jpg'
    },
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    memberId: 'MEM002',
    swimmerId: 'SW002',
    personalInfo: {
      name: 'فاطمة علي',
      nameEn: 'Fatima Ali',
      nationalId: '9876543210',
      dateOfBirth: '2012-08-20',
      age: 12,
      gender: 'female',
      phone: '0507654321',
      email: 'fatima.ali@example.com',
      address: 'الرياض، حي الروضة'
    },
    swimmingInfo: {
      skillLevel: 'beginner',
      medicalConditions: 'ربو خفيف',
      emergencyContact: {
        name: 'علي فاطمة',
        phone: '0502222222',
        relation: 'أب'
      },
      allergies: [],
      swimmingGoals: ['تعلم السباحة الأساسية']
    },
    membership: {
      type: 'student',
      status: 'active',
      joinDate: '2023-06-10',
      expiryDate: '2024-06-10',
      schoolId: 'school-1',
      programId: 'program-2',
      instructorId: 'instructor-2'
    },
    subscriptions: [
      {
        id: 'sub2',
        memberId: '2',
        type: {
          id: 'monthly',
          name: 'شهري',
          nameEn: 'Monthly',
          category: 'monthly',
          includedServices: ['general-access'],
          validityPeriod: 30,
          basePrice: 250,
          isActive: true
        },
        category: 'general',
        status: {
          current: 'active',
          lastUpdated: '2024-01-01T00:00:00Z'
        },
        duration: {
          startDate: '2024-01-01',
          endDate: '2024-01-31',
          totalSessions: 30,
          usedSessions: 12,
          remainingSessions: 18
        },
        pricing: {
          totalAmount: 250,
          paidAmount: 250,
          remainingAmount: 0,
          currency: 'SAR'
        },
        schedule: [],
        paymentMethod: 'cash',
        autoRenewal: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    attendance: [
      {
        id: 'att2',
        memberId: '2',
        date: '2024-01-15',
        checkIn: '15:00',
        checkOut: '16:30',
        status: 'present',
        notes: 'تحسن جيد'
      }
    ],
    progress: [
      {
        id: 'prog2',
        memberId: '2',
        instructorId: 'instructor-2',
        reportDate: '2024-01-15',
        period: {
          startDate: '2024-01-01',
          endDate: '2024-01-15'
        },
        skillAssessment: [],
        overallProgress: 'satisfactory',
        recommendations: ['التركيز على التقنيات الأساسية'],
        nextGoals: ['تعلم التنفس الصحيح'],
        instructorComments: 'متعاونة ومجتهدة'
      }
    ],
    documents: {
      medicalForm: 'medical-form-2.pdf',
      liabilityWaiver: 'waiver-2.pdf',
      photo: 'photo-2.jpg'
    },
    createdAt: '2023-06-10T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '3',
    memberId: 'MEM003',
    swimmerId: 'SW003',
    personalInfo: {
      name: 'عبدالله محمد',
      nameEn: 'Abdullah Mohamed',
      nationalId: '5556667770',
      dateOfBirth: '2008-03-10',
      age: 16,
      gender: 'male',
      phone: '0509876543',
      email: 'abdullah.mohamed@example.com',
      address: 'الرياض، حي الملز'
    },
    swimmingInfo: {
      skillLevel: 'advanced',
      medicalConditions: 'لا يوجد',
      emergencyContact: {
        name: 'محمد عبدالله',
        phone: '0503333333',
        relation: 'أب'
      },
      allergies: [],
      swimmingGoals: ['السباحة التنافسية', 'المشاركة في المسابقات الوطنية']
    },
    membership: {
      type: 'member',
      status: 'active',
      joinDate: '2022-09-01',
      expiryDate: '2024-09-01',
      schoolId: 'school-1',
      programId: 'program-3',
      instructorId: 'instructor-1'
    },
    subscriptions: [
      {
        id: 'sub3',
        memberId: '3',
        type: {
          id: 'yearly',
          name: 'سنوي',
          nameEn: 'Yearly',
          category: 'yearly',
          includedServices: ['general-access', 'competitive-training'],
          validityPeriod: 365,
          basePrice: 2400,
          isActive: true
        },
        category: 'general',
        status: {
          current: 'active',
          lastUpdated: '2024-01-01T00:00:00Z'
        },
        duration: {
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          totalSessions: 365,
          usedSessions: 50,
          remainingSessions: 315
        },
        pricing: {
          totalAmount: 2400,
          paidAmount: 2400,
          remainingAmount: 0,
          currency: 'SAR'
        },
        schedule: [],
        paymentMethod: 'card',
        autoRenewal: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    attendance: [
      {
        id: 'att3',
        memberId: '3',
        date: '2024-01-15',
        checkIn: '17:00',
        checkOut: '19:00',
        status: 'present',
        notes: 'تدريب متقدم'
      }
    ],
    progress: [
      {
        id: 'prog3',
        memberId: '3',
        instructorId: 'instructor-1',
        reportDate: '2024-01-15',
        period: {
          startDate: '2024-01-01',
          endDate: '2024-01-15'
        },
        skillAssessment: [],
        overallProgress: 'excellent',
        recommendations: ['التحضير للمسابقات'],
        nextGoals: ['المشاركة في البطولة'],
        instructorComments: 'مستوى تنافسي ممتاز'
      }
    ],
    documents: {
      medicalForm: 'medical-form-3.pdf',
      liabilityWaiver: 'waiver-3.pdf',
      photo: 'photo-3.jpg'
    },
    createdAt: '2022-09-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  }
];

const SwimmingMemberManagement: React.FC<SwimmingMemberManagementProps> = ({
  members = mockMembers,
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  onAdd = () => {},
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [skillLevelFilter, setSkillLevelFilter] = useState<string>('all');
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedMember, setSelectedMember] = useState<SwimmingMember | undefined>(undefined);
  const [membersList, setMembersList] = useState<SwimmingMember[]>(mockMembers);

  const filteredMembers = membersList.filter((member) => {
    const matchesSearch = member.personalInfo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.personalInfo.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.personalInfo.phone.includes(searchTerm) ||
                         member.personalInfo.nationalId.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || member.membership.status === statusFilter;
    const matchesSkillLevel = skillLevelFilter === 'all' || member.swimmingInfo.skillLevel === skillLevelFilter;
    
    // Calculate age group
    const memberAge = member.personalInfo.age;
    const memberAgeGroup = ageGroups.find(group => 
      memberAge >= group.minAge && memberAge <= group.maxAge
    );
    const matchesAgeGroup = ageGroupFilter === 'all' || 
      (memberAgeGroup && memberAgeGroup.id === ageGroupFilter);
    
    return matchesSearch && matchesStatus && matchesSkillLevel && matchesAgeGroup;
  });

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

  const getAgeGroup = (age: number) => {
    const group = ageGroups.find(g => age >= g.minAge && age <= g.maxAge);
    return group ? group.name : 'غير محدد';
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

  const getActiveSubscriptions = (member: SwimmingMember) => {
    return member.subscriptions.filter(sub => sub.status.current === 'active').length;
  };

  const handleDelete = (memberId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العضو؟')) {
      setMembersList(prev => prev.filter(m => m.id !== memberId));
      toast.success('تم حذف العضو بنجاح');
    }
  };

  const handleSaveMember = (member: SwimmingMember) => {
    if (selectedMember) {
      // Update existing member
      setMembersList(prev => prev.map(m => m.id === member.id ? member : m));
      toast.success('تم تحديث بيانات العضو بنجاح');
    } else {
      // Add new member
      setMembersList(prev => [...prev, member]);
      toast.success('تم إضافة العضو بنجاح');
    }
    setShowAddForm(false);
    setShowEditForm(false);
    setSelectedMember(undefined);
  };

  const handleEditClick = (member: SwimmingMember) => {
    setSelectedMember(member);
    setShowEditForm(true);
  };

  const handleViewClick = (member: SwimmingMember) => {
    setSelectedMember(member);
    setShowDetails(true);
  };

  const handleAddClick = () => {
    setSelectedMember(undefined);
    setShowAddForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">إدارة أعضاء السباحة</h2>
          <p className="text-muted-foreground">
            إدارة وتتبع جميع أعضاء وطلاب السباحة في النظام
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة عضو جديد
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">البحث والتصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث بالاسم، الهاتف، أو الرقم الوطني..."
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
                <SelectItem value="suspended">موقوف</SelectItem>
                <SelectItem value="graduated">متخرج</SelectItem>
              </SelectContent>
            </Select>
            <Select value={skillLevelFilter} onValueChange={setSkillLevelFilter}>
              <SelectTrigger>
                <SelectValue placeholder="المستوى" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المستويات</SelectItem>
                {skillLevels.map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={ageGroupFilter} onValueChange={setAgeGroupFilter}>
              <SelectTrigger>
                <SelectValue placeholder="الفئة العمرية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الفئات</SelectItem>
                {ageGroups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setSkillLevelFilter('all');
                setAgeGroupFilter('all');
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
            <CardTitle className="text-sm font-medium">إجمالي الأعضاء</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{membersList.length}</div>
            <p className="text-xs text-muted-foreground">
              عضو مسجل في النظام
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الأعضاء النشطون</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {membersList.filter(m => m.membership.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              عضو نشط حالياً
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الطلاب</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {membersList.filter(m => m.membership.type === 'student').length}
            </div>
            <p className="text-xs text-muted-foreground">
              طالب في مدارس السباحة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المتخرجون</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {membersList.filter(m => m.membership.status === 'graduated').length}
            </div>
            <p className="text-xs text-muted-foreground">
              متخرج من البرامج
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الأعضاء</CardTitle>
          <CardDescription>
            عرض جميع أعضاء وطلاب السباحة المسجلين في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || skillLevelFilter !== 'all' || ageGroupFilter !== 'all'
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'لا يوجد أعضاء مسجلون'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>العضو</TableHead>
                    <TableHead>النوع</TableHead>
                    <TableHead>المستوى</TableHead>
                    <TableHead>العمر</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الاشتراكات</TableHead>
                    <TableHead>بيانات الاتصال</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{member.personalInfo.name}</p>
                            <p className="text-sm text-muted-foreground">{member.personalInfo.nameEn}</p>
                            <p className="text-xs text-muted-foreground">{member.personalInfo.nationalId}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getMembershipTypeBadge(member.membership.type)}
                      </TableCell>
                      <TableCell>
                        {getSkillLevelBadge(member.swimmingInfo.skillLevel)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          <span>{member.personalInfo.age} سنة</span>
                          <div className="text-xs text-muted-foreground">
                            ({getAgeGroup(member.personalInfo.age)})
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(member.membership.status)}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Heart className="h-4 w-4 text-red-500" />
                            <span className="font-medium">{getActiveSubscriptions(member)}</span>
                            <span className="text-sm text-muted-foreground">نشط</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {member.subscriptions.length} إجمالي
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3" />
                            <span>{member.personalInfo.phone}</span>
                          </div>
                          {member.personalInfo.email && (
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3" />
                              <span className="truncate max-w-32">{member.personalInfo.email}</span>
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
                            <DropdownMenuItem onClick={() => handleViewClick(member)}>
                              <Users className="h-4 w-4 ml-2" />
                              عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditClick(member)}>
                              <Edit className="h-4 w-4 ml-2" />
                              تعديل البيانات
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDelete(member.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف العضو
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
      <SwimmingMemberForm
        member={selectedMember}
        isOpen={showAddForm || showEditForm}
        onClose={() => {
          setShowAddForm(false);
          setShowEditForm(false);
          setSelectedMember(undefined);
        }}
        onSave={handleSaveMember}
      />

      <SwimmingMemberDetails
        member={selectedMember}
        isOpen={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedMember(undefined);
        }}
        onEdit={handleEditClick}
      />
    </div>
  );
};

export default SwimmingMemberManagement;
