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
  Building,
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  Activity,
  Clock,
  MapPin,
  Star,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Stadium, Coach, Subscription } from '@/types/stadium';

interface StadiumDashboardProps {
  stadiums?: Stadium[];
  coaches?: Coach[];
  subscriptions?: Subscription[];
  onNavigate?: (section: string) => void;
}

export const StadiumDashboard: React.FC<StadiumDashboardProps> = ({
  stadiums = [],
  coaches = [],
  subscriptions = [],
  onNavigate = () => {},
}) => {
  // Calculate statistics
  const totalStadiums = stadiums.length;
  const activeStadiums = stadiums.filter(s => s.status === 'active').length;
  const totalCoaches = coaches.length;
  const activeCoaches = coaches.filter(c => c.status === 'active').length;
  const totalSubscriptions = subscriptions.length;
  const activeSubscriptions = subscriptions.filter(s => s.status.current === 'active').length;
  
  // Calculate revenue
  const totalRevenue = subscriptions.reduce((sum, sub) => sum + sub.pricing.paidAmount, 0);
  const pendingRevenue = subscriptions.reduce((sum, sub) => sum + sub.pricing.remainingAmount, 0);
  
  // Calculate occupancy
  const averageOccupancy = subscriptions.length > 0 
    ? Math.round((subscriptions.reduce((sum, sub) => 
        sum + (sub.duration.usedSessions / sub.duration.totalSessions) * 100, 0) / subscriptions.length))
    : 0;

  // Recent activities (mock data)
  const recentActivities = [
    { id: 1, type: 'booking', title: 'حجز جديد في ملعب المملكة', time: 'منذ 10 دقائق', status: 'success' },
    { id: 2, type: 'subscription', title: 'تجديد اشتراك العميل أحمد محمد', time: 'منذ 30 دقيقة', status: 'success' },
    { id: 3, type: 'maintenance', title: 'صيانة ملعب النخيل', time: 'منذ ساعة', status: 'warning' },
    { id: 4, type: 'payment', title: 'استلام دفعة اشتراك', time: 'منذ ساعتين', status: 'success' },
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
        <h1 className="text-3xl font-bold">لوحة تحكم إدارة الملاعب</h1>
        <p className="text-muted-foreground">
          نظرة عامة على إدارة ملاعب كرة القدم والاشتراكات والمدربين
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الملاعب</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStadiums}</div>
            <p className="text-xs text-muted-foreground">
              {activeStadiums} نشط من {totalStadiums} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalStadiums > 0 ? (activeStadiums / totalStadiums) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدربون</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoaches}</div>
            <p className="text-xs text-muted-foreground">
              {activeCoaches} نشط من {totalCoaches} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalCoaches > 0 ? (activeCoaches / totalCoaches) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الاشتراكات</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSubscriptions}</div>
            <p className="text-xs text-muted-foreground">
              {activeSubscriptions} نشط من {totalSubscriptions} إجمالي
            </p>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${totalSubscriptions > 0 ? (activeSubscriptions / totalSubscriptions) * 100 : 0}%` }}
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
              <span className="text-sm">متوسط الإشغال</span>
              <span className="font-semibold">{averageOccupancy}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full"
                style={{ width: `${averageOccupancy}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">متوسط تقييم المدربين</span>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">4.5</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">الحجوزات اليوم</span>
              <span className="font-semibold">12</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">العملاء النشطين</span>
              <span className="font-semibold">156</span>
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
              onClick={() => onNavigate('stadiums')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Building className="h-6 w-6" />
              <span>إدارة الملاعب</span>
            </Button>
            <Button
              onClick={() => onNavigate('coaches')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Users className="h-6 w-6" />
              <span>إدارة المدربين</span>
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
              onClick={() => onNavigate('bookings')}
              variant="outline"
              className="flex flex-col gap-2 h-auto py-4"
            >
              <Clock className="h-6 w-6" />
              <span>الحجوزات</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Stadiums */}
      <Card>
        <CardHeader>
          <CardTitle>أفضل الملاعب أداءً</CardTitle>
          <CardDescription>الملاعب الأكثر حجزاً وإيرادات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stadiums.slice(0, 5).map((stadium, index) => (
              <div key={stadium.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{stadium.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {stadium.location.city}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{stadium.pricing.hourlyRate} ريال/ساعة</p>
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

 
