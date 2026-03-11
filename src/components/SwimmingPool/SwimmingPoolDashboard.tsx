import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Waves,
  Users,
  School,
  Calendar,
  DollarSign,
  TrendingUp,
  Activity,
  Clock,
  MapPin,
  Star,
  AlertCircle,
  CheckCircle,
  UserCheck,
  Award,
  Target,
  Timer,
  Heart,
  Shield,
} from 'lucide-react';
import { 
  SwimmingPool, 
  SwimmingInstructor, 
  SwimmingSchool, 
  SwimmingMember,
  PrivateSession,
  GroupClass 
} from '@/types/swimming';

interface SwimmingPoolDashboardProps {
  pools?: SwimmingPool[];
  instructors?: SwimmingInstructor[];
  schools?: SwimmingSchool[];
  members?: SwimmingMember[];
  privateSessions?: PrivateSession[];
  groupClasses?: GroupClass[];
  onNavigate?: (section: string) => void;
}

export const SwimmingPoolDashboard: React.FC<SwimmingPoolDashboardProps> = ({
  pools = [],
  instructors = [],
  schools = [],
  members = [],
  privateSessions = [],
  groupClasses = [],
  onNavigate = () => {},
}) => {
  // Calculate statistics
  const totalPools = pools.length;
  const activePools = pools.filter(p => p.status === 'active').length;
  const totalInstructors = instructors.length;
  const activeInstructors = instructors.filter(i => i.status === 'active').length;
  const totalSchools = schools.length;
  const activeSchools = schools.filter(s => s.status === 'active').length;
  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.membership.status === 'active').length;
  
  // Calculate revenue
  const totalRevenue = members.reduce((sum, member) => 
    sum + member.subscriptions.reduce((subSum, sub) => subSum + sub.pricing.paidAmount, 0), 0);
  const pendingRevenue = members.reduce((sum, member) => 
    sum + member.subscriptions.reduce((subSum, sub) => subSum + sub.pricing.remainingAmount, 0), 0);
  
  // Calculate occupancy
  const averageOccupancy = pools.length > 0 
    ? Math.round((pools.reduce((sum, pool) => 
        sum + (pool.capacity.currentOccupancy / pool.capacity.maxSwimmers) * 100, 0) / pools.length))
    : 0;

  // Recent activities (mock data)
  const recentActivities = [
    { id: 1, type: 'session', title: 'جلسة خاصة جديدة في حمام السباحة الأولمبي', time: 'منذ 10 دقائق', status: 'success' },
    { id: 2, type: 'enrollment', title: 'تسجيل طالب جديد في مدرسة السباحة', time: 'منذ 30 دقيقة', status: 'success' },
    { id: 3, type: 'maintenance', title: 'صيانة حمام السباحة التدريبي', time: 'منذ ساعة', status: 'warning' },
    { id: 4, type: 'payment', title: 'استلام دفعة اشتراك مدرسة', time: 'منذ ساعتين', status: 'success' },
    { id: 5, type: 'certification', title: 'شهادة إنجاز جديدة لطالب متقدم', time: 'منذ 3 ساعات', status: 'success' },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">لوحة تحكم إدارة السباحة</h1>
        <p className="text-muted-foreground">
          نظرة عامة على إدارة السباحة ومدارس السباحة والمدربين والأعضاء
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">السباحة</CardTitle>
            <Waves className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPools}</div>
            <p className="text-xs text-muted-foreground">
              {activePools} نشط من {totalPools} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalPools > 0 ? (activePools / totalPools) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدربون</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInstructors}</div>
            <p className="text-xs text-muted-foreground">
              {activeInstructors} نشط من {totalInstructors} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalInstructors > 0 ? (activeInstructors / totalInstructors) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الأعضاء</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              {activeMembers} نشط من {totalMembers} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalMembers > 0 ? (activeMembers / totalMembers) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الإيرادات</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} ريال</div>
            <p className="text-xs text-muted-foreground">
              {pendingRevenue.toLocaleString()} ريال مستحق
            </p>
            <div className="mt-2 flex items-center gap-1">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-xs text-green-600">موجب الإيرادات</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مدارس السباحة</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSchools}</div>
            <p className="text-xs text-muted-foreground">
              {activeSchools} نشط من {totalSchools} إجمالي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الجلسات الخاصة</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{privateSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              جلسات خاصة هذا الشهر
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفصول الدراسية</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{groupClasses.length}</div>
            <p className="text-xs text-muted-foreground">
              فصول جماعية نشطة
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط الإشغال</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageOccupancy}%</div>
            <p className="text-xs text-muted-foreground">
              متوسط إشغال السباحة
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>الأنشطة الحديثة</CardTitle>
            <CardDescription>آخر التحديثات والعمليات في النظام</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  {getStatusIcon(activity.status)}
                  <div className="flex-1">
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.time}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {activity.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>إحصائيات سريعة</CardTitle>
            <CardDescription>نظرة عامة على الأداء</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">متوسط تقييم المدربين</span>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">4.7</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">الجلسات اليوم</span>
              <span className="font-semibold">24</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">الطلاب النشطون</span>
              <span className="font-semibold">{activeMembers}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">شهادات الإناز</span>
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4 text-yellow-600" />
                <span className="font-semibold">156</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">جودة المياه</span>
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4 text-blue-600" />
                <span className="font-semibold">ممتازة</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>إجراءات سريعة</CardTitle>
          <CardDescription>الوصول السريع للوظائف الشائعة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              onClick={() => onNavigate('pools')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Waves className="h-6 w-6" />
              <span>إدارة السباحة</span>
            </Button>
            <Button
              onClick={() => onNavigate('instructors')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <UserCheck className="h-6 w-6" />
              <span>المدربون</span>
            </Button>
            <Button
              onClick={() => onNavigate('schools')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <School className="h-6 w-6" />
              <span>مدارس السباحة</span>
            </Button>
            <Button
              onClick={() => onNavigate('members')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Users className="h-6 w-6" />
              <span>الأعضاء</span>
            </Button>
            <Button
              onClick={() => onNavigate('private-sessions')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Timer className="h-6 w-6" />
              <span>جلسات خاصة</span>
            </Button>
            <Button
              onClick={() => onNavigate('group-classes')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Target className="h-6 w-6" />
              <span>فصول جماعية</span>
            </Button>
            <Button
              onClick={() => onNavigate('subscriptions')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Calendar className="h-6 w-6" />
              <span>الاشتراكات</span>
            </Button>
            <Button
              onClick={() => onNavigate('safety')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Shield className="h-6 w-6" />
              <span>السلامة</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Pools */}
      <Card>
        <CardHeader>
          <CardTitle>أفضل السباحة أداءً</CardTitle>
          <CardDescription>السباحة الأكثر استخداماً وإيرادات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pools.slice(0, 5).map((pool, index) => (
              <div key={pool.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{pool.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {pool.location.building} - {pool.location.floor}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{pool.pricing.hourlyRate} ريال/ساعة</p>
                  <p className="text-sm text-muted-foreground">سعر الساعة</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
