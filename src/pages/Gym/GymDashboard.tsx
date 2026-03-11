import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Users, TrendingUp, Activity, Calendar, DollarSign,
  BarChart3, CreditCard, Award, Star, CheckCircle, TrendingDown,
  Filter, Download, AlertCircle, Clock, MapPin, ShoppingCart,
  Package, UserPlus, FileText, PieChart, Target, Zap
} from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfDay, endOfDay, isToday } from "date-fns";

// Import APIs
import { useGetAllMembersQuery, useGetMemberStatisticsQuery } from "@/services/membersApi";
import { useGetAllSubscriptionsQuery, useGetSubscriptionStatisticsQuery, useGetTimeBasedSpecialSubscriptionStatisticsQuery } from "@/services/subscriptionsApi";
import { useGetAllClassesQuery, useGetClassStatisticsQuery } from "@/services/classesApi";
import { useGetAllTrainersQuery } from "@/services/trainersApi";
import { useGetAllBranchesQuery } from "@/services/branchesApi";
import { useGetAttendanceStatisticsQuery } from "@/services/memberAttendanceApi";
import { useGetRevenueStatisticsQuery } from "@/store/revenuesApi";
import { useGetExpenseStatisticsQuery } from "@/store/expensesApi";
import { useGetAllServicesQuery } from "@/services/serviceApi";
import { useGetAllSpaInvoicesQuery, useGetSpaInvoiceStatisticsQuery } from "@/services/spaInvoicesApi";
import { useGetAllInbodyInvoicesQuery, useGetInbodyInvoiceStatisticsQuery } from "@/services/inbodyInvoicesApi";
import { useGetAllGroupsQuery, useGetGroupStatisticsQuery } from "@/services/groupsApi";
import { useGetAllQuickSalesQuery, useGetQuickSaleStatsQuery } from "@/services/quickSaleApi";
import { useGetCampaignsQuery } from "@/services/campaignsApi";
import { useGetAllLockersQuery, useGetLockerStatisticsQuery } from "@/services/lockersApi";

const GymDashboard = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const now = new Date();
  const startOfCurrentMonth = startOfMonth(now);
  const endOfCurrentMonth = endOfMonth(now);
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  // Fetch data from APIs
  const { data: membersData, isLoading: loadingMembers } = useGetAllMembersQuery({ limit: 10000 });
  const { data: memberStats, isLoading: loadingMemberStats } = useGetMemberStatisticsQuery({});
  const { data: subscriptionsData, isLoading: loadingSubscriptions } = useGetAllSubscriptionsQuery({ limit: 10000 });
  const { data: normalSubStats } = useGetSubscriptionStatisticsQuery({ isSpecial: false });
  const { data: specialSubStats } = useGetSubscriptionStatisticsQuery({ isSpecial: true });
  const { data: timeBasedSubStats } = useGetTimeBasedSpecialSubscriptionStatisticsQuery({});
  const { data: classesData, isLoading: loadingClasses } = useGetAllClassesQuery({ limit: 10000 });
  const { data: classStats, isLoading: loadingClassStats } = useGetClassStatisticsQuery({});
  const { data: trainersData, isLoading: loadingTrainers } = useGetAllTrainersQuery({});
  const { data: branchesData, isLoading: loadingBranches } = useGetAllBranchesQuery({});
  const { data: attendanceStats, isLoading: loadingAttendance } = useGetAttendanceStatisticsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  const { data: revenueStats, isLoading: loadingRevenue } = useGetRevenueStatisticsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  const { data: expenseStats, isLoading: loadingExpenses } = useGetExpenseStatisticsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  
  // Additional APIs for comprehensive gym statistics
  const { data: servicesData, isLoading: loadingServices } = useGetAllServicesQuery({});
  const { data: spaInvoicesData, isLoading: loadingSpaInvoices } = useGetAllSpaInvoicesQuery({ limit: 10000 });
  const { data: spaInvoiceStats } = useGetSpaInvoiceStatisticsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  const { data: inbodyInvoicesData, isLoading: loadingInbodyInvoices } = useGetAllInbodyInvoicesQuery({ limit: 10000 });
  const { data: inbodyInvoiceStats } = useGetInbodyInvoiceStatisticsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  const { data: groupsData, isLoading: loadingGroups } = useGetAllGroupsQuery({ limit: 10000 });
  const { data: groupStats } = useGetGroupStatisticsQuery({});
  const { data: quickSalesData, isLoading: loadingQuickSales } = useGetAllQuickSalesQuery({ limit: 10000 });
  const { data: quickSaleStats } = useGetQuickSaleStatsQuery({
    startDate: startOfCurrentMonth.toISOString().split('T')[0],
    endDate: endOfCurrentMonth.toISOString().split('T')[0]
  });
  const { data: campaignsData, isLoading: loadingCampaigns } = useGetCampaignsQuery({});
  const { data: lockersData, isLoading: loadingLockers } = useGetAllLockersQuery({ limit: 10000 });
  const { data: lockerStats } = useGetLockerStatisticsQuery({});

  // Extract data from API responses
  const members = membersData?.data?.members || membersData?.members || membersData?.data || [];
  const subscriptions = subscriptionsData?.data?.subscriptions || subscriptionsData?.subscriptions || subscriptionsData?.data || [];
  const classes = classesData?.data?.classes || classesData?.classes || classesData?.data || [];
  const trainers = trainersData?.data?.trainers || trainersData?.trainers || trainersData?.data || [];
  const branches = branchesData?.data?.branches || branchesData?.branches || branchesData?.data || [];
  const services = servicesData?.data?.services?.services || servicesData?.data?.services || servicesData?.services || servicesData?.data || [];
  const spaInvoices = spaInvoicesData?.data?.invoices || spaInvoicesData?.invoices || spaInvoicesData?.data || [];
  const inbodyInvoices = inbodyInvoicesData?.data?.invoices || inbodyInvoicesData?.invoices || inbodyInvoicesData?.data || [];
  const groups = groupsData?.data?.groups || groupsData?.groups || groupsData?.data || [];
  const quickSales = quickSalesData?.data?.sales || quickSalesData?.sales || quickSalesData?.data || [];
  const campaigns = campaignsData?.data || campaignsData || [];
  const lockers = lockersData?.data?.lockers || lockersData?.lockers || lockersData?.data || [];

  // Calculate statistics from real data
  const stats = useMemo(() => {
    // Members statistics
    const totalMembers = members.length;
    const activeMembers = members.filter((m: any) => m.status === 'active' || m.isActive).length;
    const inactiveMembers = totalMembers - activeMembers;
    
    // New members this month
    const newMembersThisMonth = members.filter((m: any) => {
      if (!m.createdAt) return false;
      const memberDate = new Date(m.createdAt);
      return memberDate >= startOfCurrentMonth && memberDate <= endOfCurrentMonth;
    }).length;

    // Expired subscriptions
    const expiredSubscriptions = subscriptions.filter((s: any) => {
      if (!s.endDate) return false;
      const endDate = new Date(s.endDate);
      return endDate < now && (s.status === 'active' || s.isActive);
    }).length;

    // Pending renewals (expiring in next 7 days)
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const pendingRenewals = subscriptions.filter((s: any) => {
      if (!s.endDate) return false;
      const endDate = new Date(s.endDate);
      return endDate >= now && endDate <= sevenDaysFromNow && (s.status === 'active' || s.isActive);
    }).length;

    // Classes statistics from API
    const classStatsData = classStats?.data || classStats || {};
    
    // Use API statistics if available, otherwise calculate from data
    const classesToday = classStatsData.classesToday || classStatsData.todayClasses || classes.filter((c: any) => {
      if (!c.date) return false;
      const classDate = new Date(c.date);
      return isToday(classDate);
    }).length;

    // Booked classes today
    const bookedClassesToday = classStatsData.bookedClassesToday || classStatsData.todayBooked || classes.filter((c: any) => {
      if (!c.date) return false;
      const classDate = new Date(c.date);
      if (!isToday(classDate)) return false;
      const enrolledCount = c.enrolledMembers?.length || c.enrolledCount || 0;
      return enrolledCount > 0;
    }).length;

    // Available slots today
    const availableSlotsToday = classStatsData.availableSlotsToday || classStatsData.todayAvailable || classes.filter((c: any) => {
      if (!c.date) return false;
      const classDate = new Date(c.date);
      if (!isToday(classDate)) return false;
      const enrolledCount = c.enrolledMembers?.length || c.enrolledCount || 0;
      const maxCapacity = c.maxCapacity || 0;
      return enrolledCount < maxCapacity;
    }).reduce((sum: number, c: any) => {
      const enrolledCount = c.enrolledMembers?.length || c.enrolledCount || 0;
      const maxCapacity = c.maxCapacity || 0;
      return sum + (maxCapacity - enrolledCount);
    }, 0);

    // Upcoming classes (next 24 hours)
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const upcomingClasses = classStatsData.upcomingClasses || classes.filter((c: any) => {
      if (!c.date) return false;
      const classDate = new Date(c.date);
      return classDate > now && classDate <= tomorrow;
    }).length;

    // Active trainers
    const activeTrainers = trainers.filter((t: any) => t.status === 'active' || t.isActive).length;

    // Revenue from subscriptions (using API statistics)
    const normalStatsData = normalSubStats?.data || normalSubStats || {};
    const specialStatsData = specialSubStats?.data || specialSubStats || {};
    const timeBasedStatsData = timeBasedSubStats?.data || timeBasedSubStats || {};
    
    // Calculate subscription revenue from API statistics (totalPaid is the amount paid)
    const subscriptionRevenue = (parseFloat(normalStatsData.totalPaid) || 0) + 
                                (parseFloat(specialStatsData.totalPaid) || 0) + 
                                (parseFloat(timeBasedStatsData.totalPaid) || 0);
    
    // For monthly revenue, we need to filter subscriptions created this month
    // But we'll use totalPaid from statistics as it represents all paid subscriptions
    // If we need monthly only, we can calculate from subscriptions array
    const subscriptionsThisMonth = subscriptions.filter((s: any) => {
      if (!s.createdAt && !s.subscriptionStartDate) return false;
      const subDate = new Date(s.createdAt || s.subscriptionStartDate);
      return subDate >= startOfCurrentMonth && subDate <= endOfCurrentMonth;
    });
    
    const monthlySubscriptionRevenue = subscriptionsThisMonth.reduce((sum: number, s: any) => {
      return sum + (parseFloat(s.paidAmount || s.totalPaid || s.subscriptionValue || 0));
    }, 0);
    
    // Use monthly subscription revenue if available, otherwise use total subscription revenue
    const monthlyRevenue = monthlySubscriptionRevenue > 0 ? monthlySubscriptionRevenue : subscriptionRevenue;
    
    // Get expenses from API statistics - use totalAmount (value) not totalExpenses (count)
    const expenseStatsData = expenseStats?.data || expenseStats || {};
    // totalAmount is the sum of all expenses, totalExpenses is the count
    const monthlyExpenses = parseFloat(expenseStatsData.totalAmount || 0);
    const netProfit = monthlyRevenue - monthlyExpenses;

    // Attendance rate
    const attendanceRate = attendanceStats?.data?.attendanceRate || attendanceStats?.attendanceRate || 0;

    // Retention rate (from member stats if available)
    const retentionRate = memberStats?.data?.retentionRate || memberStats?.retentionRate || 0;

    // Average monthly membership
    const activeSubscriptions = subscriptions.filter((s: any) => s.status === 'active' || s.isActive);
    const totalSubscriptionValue = activeSubscriptions.reduce((sum: number, s: any) => {
      return sum + (parseFloat(s.totalPaid || s.price || 0));
    }, 0);
    const avgMonthlyMembership = activeSubscriptions.length > 0 
      ? totalSubscriptionValue / activeSubscriptions.length 
      : 0;

    // Subscription distribution
    const monthly = subscriptions.filter((s: any) => {
      const type = s.subscriptionType || s.type;
      return type?.duration === 1 || type?.nameAr?.includes('شهري') || type?.nameEn?.includes('Monthly');
    }).length;
    const quarterly = subscriptions.filter((s: any) => {
      const type = s.subscriptionType || s.type;
      return type?.duration === 3 || type?.nameAr?.includes('ربع') || type?.nameEn?.includes('Quarterly');
    }).length;
    const semiAnnual = subscriptions.filter((s: any) => {
      const type = s.subscriptionType || s.type;
      return type?.duration === 6 || type?.nameAr?.includes('نصف') || type?.nameEn?.includes('Semi');
    }).length;
    const annual = subscriptions.filter((s: any) => {
      const type = s.subscriptionType || s.type;
      return type?.duration === 12 || type?.nameAr?.includes('سنوي') || type?.nameEn?.includes('Annual');
    }).length;
    
    const totalSubs = monthly + quarterly + semiAnnual + annual || 1;
    const subscriptionDistribution = [
      { name: "شهري", count: monthly, percentage: (monthly / totalSubs) * 100, color: "bg-blue-500" },
      { name: "ربع سنوي", count: quarterly, percentage: (quarterly / totalSubs) * 100, color: "bg-green-500" },
      { name: "نصف سنوي", count: semiAnnual, percentage: (semiAnnual / totalSubs) * 100, color: "bg-purple-500" },
      { name: "سنوي", count: annual, percentage: (annual / totalSubs) * 100, color: "bg-orange-500" }
    ];

    // Services statistics
    const totalServices = services.length;
    const activeServices = services.filter((s: any) => s.status === 'active' || s.isActive).length;

    // SPA Invoices statistics
    const totalSpaInvoices = spaInvoices.length;
    const spaRevenueThisMonth = spaInvoiceStats?.data?.totalRevenue || spaInvoiceStats?.totalRevenue || 0;
    const spaInvoicesThisMonth = spaInvoices.filter((inv: any) => {
      if (!inv.createdAt) return false;
      const invDate = new Date(inv.createdAt);
      return invDate >= startOfCurrentMonth && invDate <= endOfCurrentMonth;
    }).length;

    // InBody Invoices statistics
    const totalInbodyInvoices = inbodyInvoices.length;
    const inbodyRevenueThisMonth = inbodyInvoiceStats?.data?.totalRevenue || inbodyInvoiceStats?.totalRevenue || 0;
    const inbodyInvoicesThisMonth = inbodyInvoices.filter((inv: any) => {
      if (!inv.createdAt) return false;
      const invDate = new Date(inv.createdAt);
      return invDate >= startOfCurrentMonth && invDate <= endOfCurrentMonth;
    }).length;

    // Groups statistics
    const totalGroups = groups.length;
    const activeGroups = groups.filter((g: any) => g.status === 'active' || g.isActive).length;

    // Quick Sales statistics
    const totalQuickSales = quickSales.length;
    const quickSalesRevenue = quickSaleStats?.data?.totalRevenue || quickSaleStats?.totalRevenue || 0;
    const quickSalesThisMonth = quickSales.filter((sale: any) => {
      if (!sale.createdAt && !sale.date) return false;
      const saleDate = new Date(sale.createdAt || sale.date);
      return saleDate >= startOfCurrentMonth && saleDate <= endOfCurrentMonth;
    }).length;

    // Campaigns statistics
    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter((c: any) => {
      if (!c.startDate || !c.endDate) return false;
      const start = new Date(c.startDate);
      const end = new Date(c.endDate);
      return now >= start && now <= end;
    }).length;

    // Lockers statistics
    const totalLockers = lockers.length;
    const availableLockers = lockers.filter((l: any) => l.status === 'available' || !l.isOccupied).length;
    const occupiedLockers = totalLockers - availableLockers;

    // Total revenue including all sources (use subscription revenue from API)
    const totalRevenueAllSources = subscriptionRevenue + spaRevenueThisMonth + inbodyRevenueThisMonth + quickSalesRevenue;

    return {
      totalMembers,
      activeMembers,
      inactiveMembers,
      newMembersThisMonth,
      expiredMembers: expiredSubscriptions,
      monthlyRevenue,
      monthlyExpenses,
      netProfit,
      classesToday,
      bookedClasses: bookedClassesToday,
      availableSlots: availableSlotsToday,
      trainers: trainers.length,
      activeTrainers,
      facilities: branches.length,
      attendanceRate: Math.round(attendanceRate * 10) / 10,
      retentionRate: Math.round(retentionRate * 10) / 10,
      customerSatisfaction: 4.8, // This would need a separate API
      avgMonthlyMembership: Math.round(avgMonthlyMembership),
      pendingRenewals,
      upcomingClasses,
      subscriptionDistribution,
      // New statistics
      totalServices,
      activeServices,
      totalSpaInvoices,
      spaRevenueThisMonth,
      spaInvoicesThisMonth,
      totalInbodyInvoices,
      inbodyRevenueThisMonth,
      inbodyInvoicesThisMonth,
      totalGroups,
      activeGroups,
      totalQuickSales,
      quickSalesRevenue,
      quickSalesThisMonth,
      totalCampaigns,
      activeCampaigns,
      totalLockers,
      availableLockers,
      occupiedLockers,
      totalRevenueAllSources
    };
  }, [
    members, subscriptions, classes, trainers, branches, services,
    spaInvoices, inbodyInvoices, groups, quickSales, campaigns, lockers,
    memberStats, attendanceStats, revenueStats, expenseStats,
    spaInvoiceStats, inbodyInvoiceStats, groupStats, quickSaleStats, lockerStats,
    normalSubStats, specialSubStats, timeBasedSubStats, classStats,
    startOfCurrentMonth, endOfCurrentMonth, now
  ]);

  // Recent activities
  const recentActivities = useMemo(() => {
    const activities: any[] = [];
    
    // Recent members
    const recentMembers = [...members]
      .sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 2);
    
    recentMembers.forEach((member: any) => {
      activities.push({
        id: `member-${member.id}`,
        type: "عضوية",
        member: member.arabicName || member.englishName || member.name || "عضو جديد",
        action: "تم تسجيل عضو جديد",
        date: format(new Date(member.createdAt), "yyyy-MM-dd"),
        time: format(new Date(member.createdAt), "HH:mm"),
        icon: UserPlus,
        color: "bg-green-100",
        iconColor: "text-green-600"
      });
    });

    // Recent subscriptions/payments
    const recentSubscriptions = [...subscriptions]
      .sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || a.startDate || 0);
        const dateB = new Date(b.createdAt || b.startDate || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 2);
    
    recentSubscriptions.forEach((sub: any) => {
      activities.push({
        id: `sub-${sub.id}`,
        type: "دفعة",
        member: sub.member?.arabicName || sub.member?.englishName || sub.member?.name || "عضو",
        action: `تم استلام دفعة ${sub.totalPaid || sub.price || 0} ج.م`,
        date: format(new Date(sub.createdAt || sub.startDate), "yyyy-MM-dd"),
        time: format(new Date(sub.createdAt || sub.startDate), "HH:mm"),
        icon: CreditCard,
        color: "bg-blue-100",
        iconColor: "text-blue-600"
      });
    });

    return activities.slice(0, 4);
  }, [members, subscriptions]);

  const isLoading = loadingMembers || loadingSubscriptions || loadingClasses || 
                   loadingTrainers || loadingBranches || loadingAttendance || 
                   loadingRevenue || loadingExpenses || loadingServices || 
                   loadingSpaInvoices || loadingInbodyInvoices || loadingGroups ||
                   loadingQuickSales || loadingCampaigns || loadingLockers;

  const quickActions = [
    {
      title: language === "ar" ? "إدارة العضوية" : "Membership Management",
      description: language === "ar" ? "عرض وإدارة الأعضاء" : "View and manage members",
      icon: Users,
      color: "bg-blue-500",
      path: "/gym/memberships"
    },
    {
      title: language === "ar" ? "الاشتراكات" : "Subscriptions",
      description: language === "ar" ? "إدارة الاشتراكات والمدفوعات" : "Manage subscriptions and payments",
      icon: CreditCard,
      color: "bg-green-500",
      path: "/gym/subscriptions"
    },
    {
      title: language === "ar" ? "البرامج التدريبية" : "Training Programs",
      description: language === "ar" ? "إدارة البرامج والتمارين" : "Manage programs and exercises",
      icon: Activity,
      color: "bg-purple-500",
      path: "/gym/workout-programs"
    },
    {
      title: language === "ar" ? "الجدولة" : "Scheduling",
      description: language === "ar" ? "جدولة الحصص والبيع" : "Schedule classes and bookings",
      icon: Calendar,
      color: "bg-orange-500",
      path: "/gym/scheduling"
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/20 p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-gray-600">{language === "ar" ? "جاري تحميل البيانات..." : "Loading data..."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* العنوان الرئيسي */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("gymDashboard.title")}</h1>
            <p className="text-gray-600 mt-1">{t("gymDashboard.subtitle")}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              {t("gymDashboard.filter")}
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              {t("gymDashboard.export")}
            </Button>
            <Badge variant="outline" className="text-lg px-4 py-2">
              <Activity className="w-5 h-5 mr-2" />
              {t("gymDashboard.active")}
            </Badge>
          </div>
        </div>

        {/* الإحصائيات الرئيسية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.totalMembers")}</span>
                <Users className="w-5 h-5 text-blue-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {stats.totalMembers.toLocaleString()}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.activeMembers} {t("gymDashboard.activeMembers")}</Badge>
                <Badge variant="outline">{stats.inactiveMembers} {t("gymDashboard.inactiveMembers")}</Badge>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <TrendingUp className="w-3 h-3 inline ml-1" />
                {stats.newMembersThisMonth} {t("gymDashboard.newMembersThisMonth")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.monthlyRevenue")}</span>
                <DollarSign className="w-5 h-5 text-green-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {stats.monthlyRevenue.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}
              </div>
              <p className="text-sm text-gray-500 mt-1">{t("gymDashboard.currentMonth")}</p>
              <p className="text-xs text-gray-500 mt-2">
                <TrendingUp className="w-3 h-3 inline ml-1 text-green-500" />
                {t("gymDashboard.increaseFromLastMonth")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.classesToday")}</span>
                <Calendar className="w-5 h-5 text-purple-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {stats.classesToday}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.bookedClasses} {t("gymDashboard.booked")}</Badge>
                <Badge className="bg-amber-500">{stats.availableSlots} {t("gymDashboard.available")}</Badge>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <Clock className="w-3 h-3 inline ml-1" />
                {stats.upcomingClasses} {t("gymDashboard.upcomingClasses")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.attendanceRate")}</span>
                <CheckCircle className="w-5 h-5 text-orange-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {stats.attendanceRate}%
              </div>
              <div className="mt-3">
                <Progress value={stats.attendanceRate} className="h-2" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <TrendingUp className="w-3 h-3 inline ml-1" />
                {t("gymDashboard.increaseFromPreviousMonth")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* بطاقات إضافية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-emerald-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.netProfit")}</span>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{stats.netProfit.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</div>
              <p className="text-sm text-gray-500 mt-1">{t("gymDashboard.thisMonth")}</p>
              <div className="mt-2">
                <Progress value={stats.monthlyRevenue > 0 ? (stats.netProfit / stats.monthlyRevenue) * 100 : 0} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.trainers")}</span>
                <Award className="w-5 h-5 text-indigo-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indigo-600">{stats.trainers}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.activeTrainers} {t("gymDashboard.activeMembers")}</Badge>
                <Badge variant="outline">{stats.trainers - stats.activeTrainers} {t("gymDashboard.inactiveMembers")}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-pink-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.facilities")}</span>
                <MapPin className="w-5 h-5 text-pink-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-pink-600">{stats.facilities}</div>
              <p className="text-sm text-gray-500 mt-1">{t("gymDashboard.activeFacility")}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-cyan-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.avgMonthlyMembership")}</span>
                <CreditCard className="w-5 h-5 text-cyan-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-600">{stats.avgMonthlyMembership.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</div>
              <p className="text-sm text-gray-500 mt-1">{t("gymDashboard.monthly")}</p>
            </CardContent>
          </Card>
        </div>

        {/* إحصائيات الخدمات والفواتير */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-teal-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.services")}</span>
                <Activity className="w-5 h-5 text-teal-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-teal-600">{stats.totalServices}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.activeServices} {t("gymDashboard.activeMembers")}</Badge>
                <Badge variant="outline">{stats.totalServices - stats.activeServices} {t("gymDashboard.inactiveMembers")}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-rose-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.spaInvoices")}</span>
                <ShoppingCart className="w-5 h-5 text-rose-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-rose-600">{stats.totalSpaInvoices}</div>
              <p className="text-sm text-gray-500 mt-1">{stats.spaInvoicesThisMonth} {t("gymDashboard.invoicesThisMonth")}</p>
              <p className="text-xs text-gray-500 mt-1">
                <DollarSign className="w-3 h-3 inline ml-1" />
                {stats.spaRevenueThisMonth.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"} {t("gymDashboard.revenue")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-violet-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.inbodyInvoices")}</span>
                <Target className="w-5 h-5 text-violet-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-violet-600">{stats.totalInbodyInvoices}</div>
              <p className="text-sm text-gray-500 mt-1">{stats.inbodyInvoicesThisMonth} {t("gymDashboard.invoicesThisMonth")}</p>
              <p className="text-xs text-gray-500 mt-1">
                <DollarSign className="w-3 h-3 inline ml-1" />
                {stats.inbodyRevenueThisMonth.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"} {t("gymDashboard.revenue")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.quickSales")}</span>
                <Zap className="w-5 h-5 text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{stats.totalQuickSales}</div>
              <p className="text-sm text-gray-500 mt-1">{stats.quickSalesThisMonth} {t("gymDashboard.transactionsThisMonth")}</p>
              <p className="text-xs text-gray-500 mt-1">
                <DollarSign className="w-3 h-3 inline ml-1" />
                {stats.quickSalesRevenue.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"} {t("gymDashboard.revenue")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* إحصائيات الجروبات والحملات والخزائن */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-sky-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.groups")}</span>
                <Users className="w-5 h-5 text-sky-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-sky-600">{stats.totalGroups}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.activeGroups} {t("gymDashboard.activeMembers")}</Badge>
                <Badge variant="outline">{stats.totalGroups - stats.activeGroups} {t("gymDashboard.inactiveMembers")}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-fuchsia-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.marketingCampaigns")}</span>
                <Star className="w-5 h-5 text-fuchsia-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-fuchsia-600">{stats.totalCampaigns}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.activeCampaigns} {t("gymDashboard.activeMembers")}</Badge>
                <Badge variant="outline">{stats.totalCampaigns - stats.activeCampaigns} {t("gymDashboard.inactiveMembers")}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-lime-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.lockers")}</span>
                <Package className="w-5 h-5 text-lime-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-lime-600">{stats.totalLockers}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-500">{stats.availableLockers} {t("gymDashboard.available")}</Badge>
                <Badge className="bg-orange-500">{stats.occupiedLockers} {t("gymDashboard.occupied")}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
                <span>{t("gymDashboard.totalRevenue")}</span>
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{stats.totalRevenueAllSources.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</div>
              <p className="text-sm text-gray-500 mt-1">{t("gymDashboard.fromAllSources")}</p>
              <p className="text-xs text-gray-500 mt-1">
                {t("gymDashboard.subscriptionsPlusSpa")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* إحصائيات الأداء */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                {t("gymDashboard.financialStatus")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.subscriptionRevenue")}</span>
                <span className="font-bold text-green-600">{stats.monthlyRevenue.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.spaRevenue")}</span>
                <span className="font-bold text-rose-600">{stats.spaRevenueThisMonth.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.inbodyRevenue")}</span>
                <span className="font-bold text-violet-600">{stats.inbodyRevenueThisMonth.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.quickSalesRevenue")}</span>
                <span className="font-bold text-amber-600">{stats.quickSalesRevenue.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-gray-900 font-semibold">{t("gymDashboard.totalRevenue")}</span>
                <span className="font-bold text-green-700">{stats.totalRevenueAllSources.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.expenses")}</span>
                <span className="font-bold text-red-600">{stats.monthlyExpenses.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-gray-900 font-semibold">{t("gymDashboard.netProfit")}</span>
                <span className="font-bold text-blue-600">{stats.netProfit.toLocaleString()} {language === "ar" ? "ج.م" : "EGP"}</span>
              </div>
              <Progress value={stats.totalRevenueAllSources > 0 ? ((stats.totalRevenueAllSources - stats.monthlyExpenses) / stats.totalRevenueAllSources) * 100 : 0} className="h-2 mt-2" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                {t("gymDashboard.performanceIndicators")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.retentionRate")}</span>
                <Badge className="bg-blue-500">{stats.retentionRate}%</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.customerSatisfaction")}</span>
                <Badge className="bg-purple-500">{stats.customerSatisfaction}/5</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.newMembers")}</span>
                <Badge className="bg-green-500">{stats.newMembersThisMonth} {language === "ar" ? "عضو" : "member"}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.activeServices")}</span>
                <Badge className="bg-teal-500">{stats.activeServices}/{stats.totalServices}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t("gymDashboard.activeGroups")}</span>
                <Badge className="bg-sky-500">{stats.activeGroups}/{stats.totalGroups}</Badge>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-gray-600">{t("gymDashboard.pendingRenewals")}</span>
                <Badge variant="destructive">{stats.pendingRenewals}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-500" />
                {t("gymDashboard.alerts")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-2 rounded-lg bg-red-50">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-gray-600">{t("gymDashboard.expiredSubscriptions")}</span>
                </div>
                <Badge variant="destructive">{stats.expiredMembers}</Badge>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-amber-50">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-gray-600">{t("gymDashboard.pendingRenewals")}</span>
                </div>
                <Badge className="bg-amber-500">{stats.pendingRenewals}</Badge>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-green-50">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-green-500" />
                  <span className="text-gray-600">{t("gymDashboard.newMembers")}</span>
                </div>
                <Badge className="bg-green-500">{stats.newMembersThisMonth}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* الإجراءات السريعة */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>{t("gymDashboard.quickActions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start hover:bg-gray-50"
                  onClick={() => navigate(action.path)}
                >
                  <div className={`${action.color} p-3 rounded-lg mb-3`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right w-full">
                    <div className="font-semibold">{action.title}</div>
                    <div className="text-sm text-gray-500 mt-1">{action.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* الأنشطة الأخيرة */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                {t("gymDashboard.recentActivities")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity) => {
                    const ActivityIcon = activity.icon;
                    return (
                      <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.color}`}>
                          <ActivityIcon className={`w-5 h-5 ${activity.iconColor}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm">{activity.member}</span>
                            <span className="text-xs text-gray-500">{activity.date} {activity.time}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{activity.action}</p>
                          <Badge variant="outline" className="mt-1 text-xs">{activity.type}</Badge>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">{t("gymDashboard.noRecentActivities")}</p>
                )}
              </div>
              <Button variant="outline" className="w-full mt-4">{t("gymDashboard.viewAllActivities")}</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-blue-500" />
                {t("gymDashboard.subscriptionDistribution")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.subscriptionDistribution.map((plan, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${plan.color}`}></div>
                        <span className="font-medium">{plan.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{plan.count}</span>
                        <span className="text-gray-500 text-xs">({Math.round(plan.percentage * 10) / 10}%)</span>
                      </div>
                    </div>
                    <Progress value={plan.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default GymDashboard;

