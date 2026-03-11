import React, { useState } from 'react';
import { StadiumDashboard } from '@/components/Stadium/StadiumDashboard';
import { StadiumManagement } from './StadiumManagement';
import { CoachManagement } from './CoachManagement';
import { SubscriptionManagement } from './SubscriptionManagement';
import { useGetStadiumsQuery, useGetCoachesQuery, useGetSubscriptionsQuery } from '@/services/stadiumApi';
import { Stadium, Coach, Subscription } from '@/types/stadium';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Users, Calendar, Clock, BarChart3, Settings } from 'lucide-react';

type ViewMode = 'dashboard' | 'stadiums' | 'coaches' | 'subscriptions' | 'bookings' | 'reports' | 'settings';

const StadiumMain: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');

  // Fetch data for dashboard
  const { data: stadiumsData } = useGetStadiumsQuery({});
  const { data: coachesData } = useGetCoachesQuery({});
  const { data: subscriptionsData } = useGetSubscriptionsQuery({});

  const stadiums: Stadium[] = stadiumsData?.stadiums || [];
  const coaches: Coach[] = coachesData?.coaches || [];
  const subscriptions: Subscription[] = subscriptionsData?.subscriptions || [];

  const handleNavigate = (section: string) => {
    setCurrentView(section as ViewMode);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <StadiumDashboard
            stadiums={stadiums}
            coaches={coaches}
            subscriptions={subscriptions}
            onNavigate={handleNavigate}
          />
        );
      case 'stadiums':
        return <StadiumManagement />;
      case 'coaches':
        return <CoachManagement />;
      case 'subscriptions':
        return <SubscriptionManagement />;
      case 'bookings':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">إدارة الحجوزات</h1>
              <p className="text-muted-foreground">
                إدارة وتنظيم حجوزات الملاعب والجلسات التدريبية
              </p>
            </div>
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">إدارة الحجوزات</h3>
                  <p className="text-muted-foreground mb-4">
                    سيتم تطوير صفحة إدارة الحجوزات قريباً
                  </p>
                  <Button onClick={() => setCurrentView('dashboard')}>
                    العودة للوحة التحكم
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'reports':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">التقارير والإحصائيات</h1>
              <p className="text-muted-foreground">
                عرض وتحليل تقارير أداء الملاعب والاشتراكات
              </p>
            </div>
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">التقارير والإحصائيات</h3>
                  <p className="text-muted-foreground mb-4">
                    سيتم تطوير صفحة التقارير والإحصائيات قريباً
                  </p>
                  <Button onClick={() => setCurrentView('dashboard')}>
                    العودة للوحة التحكم
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">إعدادات النظام</h1>
              <p className="text-muted-foreground">
                إعدادات وتكوينات نظام إدارة الملاعب
              </p>
            </div>
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">إعدادات النظام</h3>
                  <p className="text-muted-foreground mb-4">
                    سيتم تطوير صفحة الإعدادات قريباً
                  </p>
                  <Button onClick={() => setCurrentView('dashboard')}>
                    العودة للوحة التحكم
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return <StadiumDashboard stadiums={stadiums} coaches={coaches} subscriptions={subscriptions} onNavigate={handleNavigate} />;
    }
  };

  const navigationItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: BarChart3 },
    { id: 'stadiums', label: 'الملاعب', icon: Building },
    { id: 'coaches', label: 'المدربون', icon: Users },
    { id: 'subscriptions', label: 'الاشتراكات', icon: Calendar },
    { id: 'bookings', label: 'الحجوزات', icon: Clock },
    { id: 'reports', label: 'التقارير', icon: BarChart3 },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">نظام إدارة الملاعب</h1>
              <p className="text-sm text-muted-foreground">
                إدارة شاملة لملاعب كرة القدم والاشتراكات والمدربين
              </p>
            </div>
            <div className="flex items-center gap-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={currentView === item.id ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView(item.id as ViewMode)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-6">
        {renderContent()}
      </div>
    </div>
  );
};

export default StadiumMain;
