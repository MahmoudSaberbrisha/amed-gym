import { useState, useMemo } from "react";
import {
  Calendar,
  BarChart3,
  PieChart,
  Home,
  Loader2,
  TrendingUp,
  TrendingDown,
  Users,
  CreditCard,
  Receipt,
  DollarSign,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell } from 'recharts';
import { Pie } from 'recharts';
import { format, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { ar } from "date-fns/locale";

// Import APIs
import { useGetSubscriptionStatisticsQuery } from "@/services/subscriptionsApi";
import { useGetTimeBasedSpecialSubscriptionStatisticsQuery } from "@/services/subscriptionsApi";
import { useGetSpaInvoiceStatisticsQuery } from "@/services/spaInvoicesApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";
import { useGetAllMembersQuery } from "@/services/membersApi";
import { useGetAllJournalEntriesQuery } from "@/services/accountingApi";
import { useGetAllAccountsQuery } from "@/services/accountingApi";

export default function Dashboard() {
  console.log("🎯 Dashboard component is loading...");
  
  // تعيين التاريخ والوقت الحالي
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59);
  
  const [startDateTime, setStartDateTime] = useState<string>(
    startOfDay.toISOString().slice(0, 16)
  );
  const [endDateTime, setEndDateTime] = useState<string>(
    endOfDay.toISOString().slice(0, 16)
  );

  // Fetch real data from APIs
  const { data: normalSubStats, isLoading: loadingNormalSubs } = useGetSubscriptionStatisticsQuery({ isSpecial: false });
  const { data: specialSubStats, isLoading: loadingSpecialSubs } = useGetSubscriptionStatisticsQuery({ isSpecial: true });
  const { data: timeBasedSubStats, isLoading: loadingTimeBasedSubs } = useGetTimeBasedSpecialSubscriptionStatisticsQuery({});
  const { data: spaInvoiceStats, isLoading: loadingSpaInvoices } = useGetSpaInvoiceStatisticsQuery({});
  const { data: branchesData, isLoading: loadingBranches } = useGetAllBranchesQuery({});
  const { data: membersData, isLoading: loadingMembers } = useGetAllMembersQuery({ limit: 1000 });
  const { data: journalEntriesData, isLoading: loadingJournalEntries } = useGetAllJournalEntriesQuery({
    status: 'posted',
    startDate: startOfMonth(now).toISOString().split('T')[0],
    endDate: endOfMonth(now).toISOString().split('T')[0],
    limit: 1000,
  });
  const { data: accountsData, isLoading: loadingAccounts } = useGetAllAccountsQuery({ limit: 1000 });

  // Extract data from API responses
  const normalStats = normalSubStats?.data || {};
  const specialStats = specialSubStats?.data || {};
  const timeBasedStats = timeBasedSubStats?.data || {};
  const spaStats = spaInvoiceStats?.data || {};
  const branches = branchesData?.data?.branches || branchesData?.branches || branchesData?.data || [];
  const members = membersData?.data?.members || membersData?.members || membersData?.data || [];
  const journalEntries = journalEntriesData?.data || [];
  const accounts = accountsData?.data?.flat || accountsData?.data || [];

  // Calculate total subscriptions
  const totalSubscriptions = (normalStats.total || 0) + (specialStats.total || 0) + (timeBasedStats.total || 0);
  const activeSubscriptions = (normalStats.active || 0) + (specialStats.active || 0) + (timeBasedStats.active || 0);
  const expiredSubscriptions = (normalStats.expired || 0) + (specialStats.expired || 0) + (timeBasedStats.expired || 0);

  // Calculate total revenue from subscriptions
  const totalSubscriptionRevenue = (normalStats.totalPaid || 0) + (specialStats.totalPaid || 0) + (timeBasedStats.totalPaid || 0);
  const totalSpaRevenue = spaStats.totalRevenue || 0;
  const totalRevenue = totalSubscriptionRevenue + totalSpaRevenue;

  // Calculate expenses from journal entries (expense accounts)
  const expenses = useMemo(() => {
    if (!journalEntries || journalEntries.length === 0) return 0;
    
    let totalExpenses = 0;
    journalEntries.forEach((entry: any) => {
      if (entry.items && Array.isArray(entry.items)) {
        entry.items.forEach((item: any) => {
          if (item.account && item.account.type === 'expense') {
            totalExpenses += parseFloat(item.debit || 0);
          }
        });
      }
    });
    return totalExpenses;
  }, [journalEntries]);

  // Calculate revenue from journal entries (revenue accounts)
  const revenueFromEntries = useMemo(() => {
    if (!journalEntries || journalEntries.length === 0) return 0;
    
    let totalRevenue = 0;
    journalEntries.forEach((entry: any) => {
      if (entry.items && Array.isArray(entry.items)) {
        entry.items.forEach((item: any) => {
          if (item.account && item.account.type === 'revenue') {
            totalRevenue += parseFloat(item.credit || 0);
          }
        });
      }
    });
    return totalRevenue;
  }, [journalEntries]);

  // Calculate revenue by branch
  const revenueByBranch = useMemo(() => {
    const branchRevenue: { [key: number]: number } = {};
    
    if (journalEntries && journalEntries.length > 0) {
      journalEntries.forEach((entry: any) => {
        if (entry.items && Array.isArray(entry.items)) {
          entry.items.forEach((item: any) => {
            if (item.account && item.account.type === 'revenue') {
              const branchId = entry.branchId || 0;
              branchRevenue[branchId] = (branchRevenue[branchId] || 0) + parseFloat(item.credit || 0);
            }
          });
        }
      });
    }
    
    return branches.map((branch: any) => ({
      name: branch.arabicName || branch.englishName || branch.name || 'غير محدد',
      value: branchRevenue[branch.id] || 0,
      color: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'][branches.indexOf(branch) % 5],
    }));
  }, [journalEntries, branches]);

  // Calculate daily revenue for the last 7 days
  const dailyRevenueData = useMemo(() => {
    const days = [];
    const dayNames = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    
    for (let i = 6; i >= 0; i--) {
      const date = subDays(now, i);
      const dayName = dayNames[date.getDay()];
      const dateStr = format(date, 'yyyy-MM-dd');
      
      // Calculate revenue for this day from journal entries
      let dayRevenue = 0;
      if (journalEntries && journalEntries.length > 0) {
        journalEntries.forEach((entry: any) => {
          const entryDate = entry.entryDate ? format(new Date(entry.entryDate), 'yyyy-MM-dd') : '';
          if (entryDate === dateStr && entry.items) {
            entry.items.forEach((item: any) => {
              if (item.account && item.account.type === 'revenue') {
                dayRevenue += parseFloat(item.credit || 0);
              }
            });
          }
        });
      }
      
      days.push({
        name: dayName,
        revenue: dayRevenue,
        subscriptions: 0, // Can be calculated from subscription data if needed
      });
    }
    
    return days;
  }, [journalEntries, now]);

  // Calculate subscription types distribution
  const subscriptionTypesData = useMemo(() => {
    return [
      { name: 'اشتراكات عادية', value: normalStats.total || 0, color: '#3b82f6' },
      { name: 'اشتراكات خاصة', value: specialStats.total || 0, color: '#10b981' },
      { name: 'اشتراكات خاصة بوقت', value: timeBasedStats.total || 0, color: '#8b5cf6' },
    ].filter(item => item.value > 0);
  }, [normalStats, specialStats, timeBasedStats]);

  // Calculate payment methods distribution (from journal entries)
  const paymentMethodsData = useMemo(() => {
    const methods: { [key: string]: number } = {};
    
    if (journalEntries && journalEntries.length > 0) {
      journalEntries.forEach((entry: any) => {
        if (entry.description) {
          const desc = entry.description.toLowerCase();
          if (desc.includes('cash') || desc.includes('نقدي')) {
            methods['نقدي'] = (methods['نقدي'] || 0) + parseFloat(entry.totalDebit || 0);
          } else if (desc.includes('bank') || desc.includes('تحويل بنكي')) {
            methods['تحويل بنكي'] = (methods['تحويل بنكي'] || 0) + parseFloat(entry.totalDebit || 0);
          } else if (desc.includes('card') || desc.includes('بطاقة') || desc.includes('فيزا')) {
            methods['بطاقة'] = (methods['بطاقة'] || 0) + parseFloat(entry.totalDebit || 0);
          } else if (desc.includes('online') || desc.includes('أونلاين') || desc.includes('فوري')) {
            methods['دفع إلكتروني'] = (methods['دفع إلكتروني'] || 0) + parseFloat(entry.totalDebit || 0);
          }
        }
      });
    }
    
    return Object.entries(methods).map(([name, value], index) => ({
      name,
      value,
      color: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'][index % 4],
    }));
  }, [journalEntries]);

  const isLoading = loadingNormalSubs || loadingSpecialSubs || loadingTimeBasedSubs || loadingSpaInvoices || 
                    loadingBranches || loadingMembers || loadingJournalEntries || loadingAccounts;

  return (
    <div className="space-y-6">
      {/* Enhanced Tabs with Advanced Visual Effects */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-gradient-to-r from-background/80 via-muted/60 to-background/80 backdrop-blur-md shadow-elegant border border-border/40 rounded-2xl p-2 gap-1 overflow-hidden">
          <TabsTrigger 
            value="overview" 
            className="group relative flex items-center gap-2 text-sm px-3 py-2 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-glow transition-all duration-500 hover:scale-105 data-[state=active]:scale-105 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 group-data-[state=active]:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-data-[state=active]:translate-x-full transition-transform duration-1000"></div>
            <div className="absolute top-1 right-1 w-1 h-1 bg-blue-400/60 rounded-full opacity-0 group-data-[state=active]:opacity-100 group-data-[state=active]:animate-ping"></div>
            <Home className="w-4 h-4 relative z-10 group-data-[state=active]:animate-pulse" />
            <span className="relative z-10">نظرة عامة</span>
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 scale-x-0 group-data-[state=active]:scale-x-100 transition-transform duration-500 origin-center"></div>
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="group relative flex items-center gap-2 text-sm px-3 py-2 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-glow transition-all duration-500 hover:scale-105 data-[state=active]:scale-105 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 group-data-[state=active]:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-data-[state=active]:translate-x-full transition-transform duration-1000"></div>
            <div className="absolute top-1 right-1 w-1 h-1 bg-green-400/60 rounded-full opacity-0 group-data-[state=active]:opacity-100 group-data-[state=active]:animate-ping"></div>
            <BarChart3 className="w-4 h-4 relative z-10 group-data-[state=active]:animate-pulse" />
            <span className="relative z-10">التحليلات</span>
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500 scale-x-0 group-data-[state=active]:scale-x-100 transition-transform duration-500 origin-center"></div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} ج.م</div>
                    <p className="text-xs text-muted-foreground">
                      من الاشتراكات وخدمات SPA
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">إجمالي الاشتراكات</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalSubscriptions}</div>
                    <p className="text-xs text-muted-foreground">
                      {activeSubscriptions} نشطة، {expiredSubscriptions} منتهية
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">المصروفات</CardTitle>
                    <TrendingDown className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{expenses.toLocaleString()} ج.م</div>
                    <p className="text-xs text-muted-foreground">
                      لهذا الشهر
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">صافي الربح</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{(totalRevenue - expenses).toLocaleString()} ج.م</div>
                    <p className="text-xs text-muted-foreground">
                      الإيرادات - المصروفات
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Grid */}
              <div className="grid gap-6 lg:grid-cols-3">
                {/* توزيع أنواع الاشتراكات */}
                <Card className="group shadow-card hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-primary/5 border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <PieChart className="w-4 h-4 text-primary" />
                      </div>
                      توزيع أنواع الاشتراكات
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">
                      إجمالي: {totalSubscriptions} اشتراك
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {subscriptionTypesData.length > 0 ? (
                      <div className="h-48 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={subscriptionTypesData}
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={70}
                              dataKey="value"
                            >
                              {subscriptionTypesData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value) => [`${value} اشتراك`, 'العدد']}
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center text-muted-foreground">
                        <Users className="h-16 w-16 mb-4 opacity-50" />
                        <p className="text-sm text-center">لا توجد اشتراكات</p>
                      </div>
                    )}
                    <div className="mt-4 grid grid-cols-1 gap-2">
                      {subscriptionTypesData.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-muted-foreground">{item.name}</span>
                          <span className="mr-auto font-semibold">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* الإيرادات الشهرية */}
                <Card className="group shadow-card hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-secondary-blue/5 border-l-4 border-l-secondary-blue">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-secondary-blue/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <PieChart className="w-4 h-4 text-secondary-blue" />
                      </div>
                      الإيرادات الشهرية
                    </CardTitle>
                    <CardDescription className="text-center text-sm font-bold text-primary">
                      {format(now, 'MMM yyyy', { locale: ar })}: {revenueFromEntries.toLocaleString()} ج.م
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {paymentMethodsData.length > 0 ? (
                      <div className="h-48 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={paymentMethodsData}
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={70}
                              dataKey="value"
                            >
                              {paymentMethodsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value) => [`${Number(value).toLocaleString()} ج.م`, 'المبلغ']}
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center text-muted-foreground">
                        <CreditCard className="h-16 w-16 mb-4 opacity-50" />
                        <p className="text-sm text-center">لا توجد بيانات</p>
                      </div>
                    )}
                    <div className="mt-2 grid grid-cols-1 gap-1">
                      {paymentMethodsData.map((item, index) => (
                        <div key={index} className="flex items-center gap-1 text-xs">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* المبيعات حسب الفرع */}
                <Card className="group shadow-card hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-success/5 border-l-4 border-l-success">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <BarChart3 className="w-4 h-4 text-success" />
                      </div>
                      المبيعات حسب الفرع
                    </CardTitle>
                    <CardDescription className="text-center text-sm font-bold text-success">
                      {revenueByBranch.reduce((sum, b) => sum + b.value, 0).toLocaleString()} ج.م
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {revenueByBranch.length > 0 ? (
                      <div className="h-48 flex items-center justify-center">
                        <div className="h-full w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={revenueByBranch}
                              margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                              <YAxis tick={{ fontSize: 10 }} />
                              <Tooltip 
                                formatter={(value) => [`${Number(value).toLocaleString()} جنيه`, 'المبيعات']}
                                labelStyle={{ textAlign: 'right' }}
                                contentStyle={{
                                  backgroundColor: 'hsl(var(--card))',
                                  border: '1px solid hsl(var(--border))',
                                  borderRadius: '8px',
                                  fontSize: '12px'
                                }}
                              />
                              <Bar 
                                dataKey="value" 
                                fill="#10b981"
                                radius={[2, 2, 0, 0]}
                                className="hover:opacity-80 transition-opacity duration-200"
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center text-muted-foreground">
                        <BarChart3 className="h-16 w-16 mb-4 opacity-50" />
                        <p className="text-sm text-center">لا توجد بيانات</p>
                      </div>
                    )}
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      {revenueByBranch.slice(0, 4).map((item, index) => (
                        <div key={index} className="flex items-center justify-between text-xs p-1 rounded bg-muted/30">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                            <span className="text-muted-foreground text-[10px]">{item.name}</span>
                          </div>
                          <span className="font-medium text-[10px]">{item.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* التحليلات */}
        <TabsContent value="analytics" className="space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Charts Section */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* المبيعات اليومية */}
                <Card className="group shadow-card hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-primary/5 border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <BarChart3 className="w-4 h-4 text-primary" />
                      </div>
                      المبيعات اليومية (آخر 7 أيام)
                    </CardTitle>
                    <CardDescription>إيرادات المبيعات الأسبوعية</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={dailyRevenueData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            formatter={(value) => [`${Number(value).toLocaleString()} جنيه`, 'الإيرادات']}
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="hsl(var(--primary))" 
                            strokeWidth={3}
                            dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* المبيعات حسب الفرع */}
                <Card className="group shadow-card hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-secondary-blue/5 border-l-4 border-l-secondary-blue">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-secondary-blue/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <BarChart3 className="w-4 h-4 text-secondary-blue" />
                      </div>
                      المبيعات حسب الفرع
                    </CardTitle>
                    <CardDescription>توزيع المبيعات حسب الفروع</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueByBranch}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                          <XAxis dataKey="name" className="text-xs" angle={-45} textAnchor="end" height={80} />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            formatter={(value) => [`${Number(value).toLocaleString()} جنيه`, 'المبيعات']}
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px'
                            }}
                          />
                          <Bar 
                            dataKey="value" 
                            fill="hsl(var(--secondary-blue))" 
                            radius={[4, 4, 0, 0]}
                            className="hover:opacity-80 transition-opacity duration-200"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Statistics Table and Pie Chart */}
              <div className="grid gap-6 lg:grid-cols-3">
                {/* Statistics Table */}
                <Card className="shadow-card lg:col-span-2">
                  <CardHeader>
                    <CardTitle>إحصائيات مفصلة</CardTitle>
                    <CardDescription>إحصائيات الاشتراكات والإيرادات</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-right py-2">النوع</th>
                            <th className="text-right py-2">الإيرادات</th>
                            <th className="text-right py-2">عدد الاشتراكات</th>
                            <th className="text-right py-2">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b hover:bg-muted/50">
                            <td className="py-3 font-medium">اشتراكات عادية</td>
                            <td className="py-3 font-semibold text-primary">{(normalStats.totalPaid || 0).toLocaleString()} جنيه</td>
                            <td className="py-3">{normalStats.total || 0}</td>
                            <td className="py-3">
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                {normalStats.active || 0} نشطة
                              </span>
                            </td>
                          </tr>
                          <tr className="border-b hover:bg-muted/50">
                            <td className="py-3 font-medium">اشتراكات خاصة</td>
                            <td className="py-3 font-semibold text-primary">{(specialStats.totalPaid || 0).toLocaleString()} جنيه</td>
                            <td className="py-3">{specialStats.total || 0}</td>
                            <td className="py-3">
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                {specialStats.active || 0} نشطة
                              </span>
                            </td>
                          </tr>
                          <tr className="border-b hover:bg-muted/50">
                            <td className="py-3 font-medium">اشتراكات خاصة بوقت</td>
                            <td className="py-3 font-semibold text-primary">{(timeBasedStats.totalPaid || 0).toLocaleString()} جنيه</td>
                            <td className="py-3">{timeBasedStats.total || 0}</td>
                            <td className="py-3">
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                {timeBasedStats.active || 0} نشطة
                              </span>
                            </td>
                          </tr>
                          <tr className="border-b hover:bg-muted/50">
                            <td className="py-3 font-medium">خدمات SPA</td>
                            <td className="py-3 font-semibold text-primary">{(spaStats.totalRevenue || 0).toLocaleString()} جنيه</td>
                            <td className="py-3">{spaStats.totalInvoices || 0}</td>
                            <td className="py-3">
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                نشط
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                {/* Pie Chart - توزيع المبيعات حسب الفرع */}
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-primary" />
                      توزيع المبيعات
                    </CardTitle>
                    <CardDescription>توزيع المبيعات حسب الفروع</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {revenueByBranch.length > 0 ? (
                      <>
                        <div className="h-80">
                          <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                              <Pie
                                data={revenueByBranch}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={100}
                                dataKey="value"
                              >
                                {revenueByBranch.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                formatter={(value) => [`${Number(value).toLocaleString()} ج.م`, 'المبيعات']}
                              />
                            </RechartsPieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="mt-4 space-y-2">
                          {revenueByBranch.map((item, index) => {
                            const total = revenueByBranch.reduce((sum, b) => sum + b.value, 0);
                            const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
                            return (
                              <div key={index} className="flex items-center gap-2 text-sm">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                <span>{item.name}</span>
                                <span className="mr-auto font-semibold">{percentage}%</span>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="h-80 flex flex-col items-center justify-center text-muted-foreground">
                        <PieChart className="h-16 w-16 mb-4 opacity-50" />
                        <p className="text-sm text-center">لا توجد بيانات</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
