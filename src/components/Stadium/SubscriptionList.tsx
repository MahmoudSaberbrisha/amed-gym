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
import { Search, Plus, MoreHorizontal, Users, Calendar, DollarSign, Clock } from 'lucide-react';
import { Subscription, subscriptionTypes } from '@/types/stadium';
import { toast } from 'sonner';

interface SubscriptionListProps {
  subscriptions?: Subscription[];
  onEdit?: (subscription: Subscription) => void;
  onDelete?: (subscriptionId: string) => void;
  onView?: (subscription: Subscription) => void;
  loading?: boolean;
}

const SubscriptionList: React.FC<SubscriptionListProps> = ({
  subscriptions = [],
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredSubscriptions = subscriptions.filter((subscription) => {
    const matchesSearch = subscription.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subscription.stadiumId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || subscription.status.current === statusFilter;
    const matchesType = typeFilter === 'all' || subscription.type.id === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const },
      expired: { label: 'منتهي', variant: 'destructive' as const },
      suspended: { label: 'معلق', variant: 'secondary' as const },
      cancelled: { label: 'ملغي', variant: 'destructive' as const },
      pending: { label: 'معلق', variant: 'secondary' as const },
    };
    
    const { label, variant } = config[status as keyof typeof config];
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getTypeBadge = (type: any) => {
    return (
      <Badge variant="outline">
        {type.name}
      </Badge>
    );
  };

  const getProgressPercentage = (used: number, total: number) => {
    return Math.round((used / total) * 100);
  };

  const handleDelete = (subscriptionId: string, customerId: string) => {
    if (window.confirm(`هل أنت متأكد من حذف اشتراك العميل "${customerId}"؟`)) {
      onDelete(subscriptionId);
      toast.success('تم حذف الاشتراك بنجاح');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>قائمة الاشتراكات</CardTitle>
            <CardDescription>إدارة وتتبع اشتراكات الملاعب</CardDescription>
          </div>
          <Button onClick={() => {}} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            إضافة اشتراك جديد
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث عن اشتراك..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="active">نشط</SelectItem>
              <SelectItem value="expired">منتهي</SelectItem>
              <SelectItem value="suspended">معلق</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
              <SelectItem value="pending">معلق</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="النوع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأنواع</SelectItem>
              {subscriptionTypes.map((type) => (
                <SelectItem key={type.id} value={type.id}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الاشتراك</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>الملعب</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>المدة</TableHead>
                <TableHead>الجلسات</TableHead>
                <TableHead>السعر</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-left">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubscriptions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">لا توجد اشتراكات</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubscriptions.map((subscription) => (
                  <TableRow key={subscription.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      #{subscription.id.slice(-6)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {subscription.customerId}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {subscription.stadiumId}
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(subscription.type)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(subscription.duration.startDate).toLocaleDateString('ar-SA')}</div>
                        <div className="text-muted-foreground">إلى {new Date(subscription.duration.endDate).toLocaleDateString('ar-SA')}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span>{subscription.duration.usedSessions}/{subscription.duration.totalSessions}</span>
                          <span>{getProgressPercentage(subscription.duration.usedSessions, subscription.duration.totalSessions)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{
                              width: `${getProgressPercentage(subscription.duration.usedSessions, subscription.duration.totalSessions)}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {subscription.pricing.totalAmount} ريال
                      </div>
                      <div className="text-xs text-muted-foreground">
                        مدفوع: {subscription.pricing.paidAmount}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(subscription.status.current)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onView(subscription)}>
                            عرض التفاصيل
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(subscription)}>
                            تعديل
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(subscription.id, subscription.customerId)}
                            className="text-destructive"
                          >
                            حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {filteredSubscriptions.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            عرض {filteredSubscriptions.length} من {subscriptions.length} اشتراك
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SubscriptionList;
