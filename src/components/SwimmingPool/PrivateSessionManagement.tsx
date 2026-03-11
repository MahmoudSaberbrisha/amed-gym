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
  Timer,
  Clock,
  MapPin,
  Filter,
  Target,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  Edit,
  Trash2
} from 'lucide-react';
import { PrivateSession } from '@/types/swimming';
import { toast } from 'sonner';
import PrivateSessionForm from './PrivateSessionForm';
import PrivateSessionDetails from './PrivateSessionDetails';

interface PrivateSessionManagementProps {
  sessions?: PrivateSession[];
  members?: any[];
  instructors?: any[];
  pools?: any[];
  onEdit?: (session: PrivateSession) => void;
  onDelete?: (sessionId: string) => void;
  onView?: (session: PrivateSession) => void;
  onAdd?: () => void;
  loading?: boolean;
}

// بيانات تجريبية للجلسات الخاصة
const mockSessions: PrivateSession[] = [
  {
    id: '1',
    memberId: 'member-1',
    instructorId: 'instructor-1',
    poolId: 'pool-1',
    type: 'private',
    status: 'scheduled',
    schedule: {
      date: '2024-01-20',
      startTime: '10:00',
      endTime: '11:00',
      duration: 60
    },
    participants: [
      {
        memberId: 'participant-1',
        name: 'محمد أحمد',
        skillLevel: 'intermediate',
        age: 14,
        specialNeeds: ''
      }
    ],
    objectives: ['تحسين تقنية الحرة', 'زيادة السرعة'],
    notes: 'الطالب متحمس ومتعاون',
    pricing: {
      basePrice: 200,
      additionalFees: 50,
      totalPrice: 250
    },
    payment: {
      status: 'paid',
      method: 'cash',
      amount: 250
    },
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    memberId: 'member-2',
    instructorId: 'instructor-2',
    poolId: 'pool-2',
    type: 'semi-private',
    status: 'completed',
    schedule: {
      date: '2024-01-18',
      startTime: '15:00',
      endTime: '16:30',
      duration: 90
    },
    participants: [
      {
        memberId: 'participant-2',
        name: 'فاطمة علي',
        skillLevel: 'beginner',
        age: 12,
        specialNeeds: 'خوف من المياه العميقة'
      },
      {
        memberId: 'participant-3',
        name: 'نورة سعود',
        skillLevel: 'beginner',
        age: 11,
        specialNeeds: ''
      }
    ],
    objectives: ['تعلم أساسيات الطفو', 'التغلب على الخوف من المياه'],
    notes: 'تحسن ملحوظ في الثقة بالنفس',
    pricing: {
      basePrice: 300,
      additionalFees: 0,
      totalPrice: 300
    },
    payment: {
      status: 'paid',
      method: 'card',
      amount: 300
    },
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z'
  },
  {
    id: '3',
    memberId: 'member-3',
    instructorId: 'instructor-3',
    poolId: 'pool-3',
    type: 'private',
    status: 'in-progress',
    schedule: {
      date: '2024-01-19',
      startTime: '16:00',
      endTime: '17:00',
      duration: 60
    },
    participants: [
      {
        memberId: 'participant-4',
        name: 'عبدالله محمد',
        skillLevel: 'advanced',
        age: 16,
        specialNeeds: ''
      }
    ],
    objectives: ['تدريب على تقنيات الانعطاف', 'تحسين الأداء التنافسي'],
    notes: 'مستوى متقدم، يحتاج إلى تركيز على التقنيات الدقيقة',
    pricing: {
      basePrice: 250,
      additionalFees: 100,
      totalPrice: 350
    },
    payment: {
      status: 'partial',
      method: 'bank-transfer',
      amount: 200
    },
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-19T00:00:00Z'
  },
  {
    id: '4',
    memberId: 'member-4',
    instructorId: 'instructor-1',
    poolId: 'pool-1',
    type: 'private',
    status: 'cancelled',
    schedule: {
      date: '2024-01-17',
      startTime: '11:00',
      endTime: '12:00',
      duration: 60
    },
    participants: [
      {
        memberId: 'participant-5',
        name: 'خالد عبدالرحمن',
        skillLevel: 'non-swimmer',
        age: 8,
        specialNeeds: 'حساسية من الكلور'
      }
    ],
    objectives: ['تعلم الطفو الأساسي', 'التغلب على الخوف'],
    notes: 'تم الإلغاء بسبب مرض الطالب',
    pricing: {
      basePrice: 180,
      additionalFees: 0,
      totalPrice: 180
    },
    payment: {
      status: 'refunded',
      method: 'online',
      amount: 180
    },
    createdAt: '2024-01-14T00:00:00Z',
    updatedAt: '2024-01-17T00:00:00Z'
  }
];

const PrivateSessionManagement: React.FC<PrivateSessionManagementProps> = ({
  sessions = mockSessions,
  members = [],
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
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedSession, setSelectedSession] = useState<PrivateSession | undefined>(undefined);
  const [sessionsList, setSessionsList] = useState<PrivateSession[]>(mockSessions);

  const filteredSessions = sessionsList.filter((session) => {
    const matchesSearch = session.participants.some(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter;
    const matchesType = typeFilter === 'all' || session.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      scheduled: { label: 'مجدول', variant: 'default' as const, icon: Calendar },
      'in-progress': { label: 'قيد التنفيذ', variant: 'secondary' as const, icon: Clock },
      completed: { label: 'مكتمل', variant: 'default' as const, icon: CheckCircle },
      cancelled: { label: 'ملغي', variant: 'destructive' as const, icon: XCircle },
      'no-show': { label: 'لم يحضر', variant: 'destructive' as const, icon: AlertCircle },
    };
    
    const { label, variant, icon: Icon } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const, icon: Calendar };
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const config = {
      private: { label: 'خاص', variant: 'default' as const },
      'semi-private': { label: 'شبه خاص', variant: 'secondary' as const },
    };
    
    const { label, variant } = config[type as keyof typeof config] || 
      { label: type, variant: 'outline' as const };
    
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getMemberName = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    return member ? member.personalInfo.name : 'غير محدد';
  };

  const getInstructorName = (instructorId: string) => {
    const instructor = instructors.find(i => i.id === instructorId);
    return instructor ? instructor.name : 'غير محدد';
  };

  const getPoolName = (poolId: string) => {
    const pool = pools.find(p => p.id === poolId);
    return pool ? pool.name : 'غير محدد';
  };

  const getPaymentStatusBadge = (status: string) => {
    const config = {
      pending: { label: 'معلق', variant: 'secondary' as const },
      paid: { label: 'مدفوع', variant: 'default' as const },
      partial: { label: 'مدفوع جزئياً', variant: 'secondary' as const },
      refunded: { label: 'مسترد', variant: 'destructive' as const },
    };
    
    const { label, variant } = config[status as keyof typeof config] || 
      { label: status, variant: 'outline' as const };
    
    return <Badge variant={variant}>{label}</Badge>;
  };

  const handleDelete = (sessionId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الجلسة؟')) {
      setSessionsList(prev => prev.filter(s => s.id !== sessionId));
      toast.success('تم حذف الجلسة بنجاح');
    }
  };

  const handleSaveSession = (session: PrivateSession) => {
    if (selectedSession) {
      // Update existing session
      setSessionsList(prev => prev.map(s => s.id === session.id ? session : s));
      toast.success('تم تحديث بيانات الجلسة بنجاح');
    } else {
      // Add new session
      setSessionsList(prev => [...prev, session]);
      toast.success('تم جدولة الجلسة بنجاح');
    }
    setShowAddForm(false);
    setShowEditForm(false);
    setSelectedSession(undefined);
  };

  const handleEditClick = (session: PrivateSession) => {
    setSelectedSession(session);
    setShowEditForm(true);
  };

  const handleViewClick = (session: PrivateSession) => {
    setSelectedSession(session);
    setShowDetails(true);
  };

  const handleAddClick = () => {
    setSelectedSession(undefined);
    setShowAddForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">إدارة الجلسات الخاصة</h2>
          <p className="text-muted-foreground">
            إدارة وتتبع جميع الجلسات الخاصة وشبه الخاصة للسباحة
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="h-4 w-4 ml-2" />
          جدولة جلسة جديدة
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
                placeholder="البحث باسم العضو..."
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
                <SelectItem value="scheduled">مجدول</SelectItem>
                <SelectItem value="in-progress">قيد التنفيذ</SelectItem>
                <SelectItem value="completed">مكتمل</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
                <SelectItem value="no-show">لم يحضر</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأنواع</SelectItem>
                <SelectItem value="private">خاص</SelectItem>
                <SelectItem value="semi-private">شبه خاص</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setTypeFilter('all');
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
            <CardTitle className="text-sm font-medium">إجمالي الجلسات</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessionsList.length}</div>
            <p className="text-xs text-muted-foreground">
              جلسة خاصة هذا الشهر
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الجلسات المجدولة</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sessionsList.filter(s => s.status === 'scheduled').length}
            </div>
            <p className="text-xs text-muted-foreground">
              جلسة مجدولة قادمة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الجلسات المكتملة</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sessionsList.filter(s => s.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              جلسة مكتملة هذا الشهر
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الإيرادات</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sessionsList
                .filter(s => s.payment.status === 'paid')
                .reduce((sum, session) => sum + session.pricing.totalPrice, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              ريال من الجلسات المدفوعة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sessions Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الجلسات الخاصة</CardTitle>
          <CardDescription>
            عرض جميع الجلسات الخاصة وشبه الخاصة المجدولة
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-8">
              <Timer className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'لا توجد جلسات مجدولة'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الجلسة</TableHead>
                    <TableHead>المدرب</TableHead>
                    <TableHead>المسبح</TableHead>
                    <TableHead>النوع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الجدول</TableHead>
                    <TableHead>المشاركون</TableHead>
                    <TableHead>الدفع</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Timer className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {session.participants.map(p => p.name).join(', ')}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {session.participants.length} مشارك
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <UserCheck className="h-4 w-4 text-blue-600" />
                          <span>{getInstructorName(session.instructorId)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-green-600" />
                          <span>{getPoolName(session.poolId)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getTypeBadge(session.type)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(session.status)}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            <span>{session.schedule.date}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="h-3 w-3" />
                            <span>{session.schedule.startTime} - {session.schedule.endTime}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {session.schedule.duration} دقيقة
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">{session.participants.length}</span>
                            <span className="text-sm text-muted-foreground">مشارك</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {session.participants.map(p => p.age).join(', ')} سنة
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {getPaymentStatusBadge(session.payment.status)}
                          <div className="text-sm font-medium">
                            {session.pricing.totalPrice} ريال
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
                            <DropdownMenuItem onClick={() => handleViewClick(session)}>
                              <Timer className="h-4 w-4 ml-2" />
                              عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditClick(session)}>
                              <Edit className="h-4 w-4 ml-2" />
                              تعديل الجلسة
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDelete(session.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف الجلسة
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
      <PrivateSessionForm
        session={selectedSession}
        isOpen={showAddForm || showEditForm}
        onClose={() => {
          setShowAddForm(false);
          setShowEditForm(false);
          setSelectedSession(undefined);
        }}
        onSave={handleSaveSession}
      />

      <PrivateSessionDetails
        session={selectedSession}
        isOpen={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedSession(undefined);
        }}
        onEdit={handleEditClick}
      />
    </div>
  );
};

export default PrivateSessionManagement;
