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
import { Search, Plus, MoreHorizontal, Phone, Mail, Star, Calendar } from 'lucide-react';
import { Coach, coachSpecializations } from '@/types/stadium';
import { toast } from 'sonner';

interface CoachListProps {
  coaches: Coach[];
  onEdit: (coach: Coach) => void;
  onDelete: (coachId: string) => void;
  onView: (coach: Coach) => void;
  loading?: boolean;
}

const CoachList: React.FC<CoachListProps> = ({
  coaches,
  onEdit,
  onDelete,
  onView,
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');

  const filteredCoaches = coaches.filter((coach) => {
    const matchesSearch = coach.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coach.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coach.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || coach.status === statusFilter;
    const matchesSpecialization = specializationFilter === 'all' || coach.specialization.id === specializationFilter;
    
    return matchesSearch && matchesStatus && matchesSpecialization;
  });

  const getStatusBadge = (status: string) => {
    const config = {
      active: { label: 'نشط', variant: 'default' as const },
      inactive: { label: 'غير نشط', variant: 'destructive' as const },
      'on-leave': { label: 'في إجازة', variant: 'secondary' as const },
    };
    
    const { label, variant } = config[status as keyof typeof config];
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getSpecializationBadge = (specialization: any) => {
    return (
      <Badge variant="outline">
        {specialization.name}
      </Badge>
    );
  };

  const getRatingStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm text-muted-foreground ml-1">({rating})</span>
      </div>
    );
  };

  const handleDelete = (coachId: string, coachName: string) => {
    if (window.confirm(`هل أنت متأكد من حذف المدرب "${coachName}"؟`)) {
      onDelete(coachId);
      toast.success('تم حذف المدرب بنجاح');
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
            <CardTitle>قائمة المدربين</CardTitle>
            <CardDescription>إدارة وتنظيم مدربي كرة القدم</CardDescription>
          </div>
          <Button onClick={() => {}} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            إضافة مدرب جديد
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث عن مدرب..."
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
              <SelectItem value="inactive">غير نشط</SelectItem>
              <SelectItem value="on-leave">في إجازة</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="التخصص" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع التخصصات</SelectItem>
              {coachSpecializations.map((spec) => (
                <SelectItem key={spec.id} value={spec.id}>
                  {spec.name}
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
                <TableHead>الاسم</TableHead>
                <TableHead>التخصص</TableHead>
                <TableHead>الخبرة</TableHead>
                <TableHead>التقييم</TableHead>
                <TableHead>السعر/ساعة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الاتصال</TableHead>
                <TableHead className="text-left">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCoaches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">لا يوجد مدربون</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCoaches.map((coach) => (
                  <TableRow key={coach.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{coach.name}</div>
                        <div className="text-sm text-muted-foreground">{coach.nameEn}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getSpecializationBadge(coach.specialization)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {coach.experience} سنوات
                      </div>
                    </TableCell>
                    <TableCell>{getRatingStars(coach.rating)}</TableCell>
                    <TableCell>{coach.hourlyRate} ريال</TableCell>
                    <TableCell>{getStatusBadge(coach.status)}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3" />
                          {coach.phone}
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3" />
                          {coach.email}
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
                          <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onView(coach)}>
                            عرض التفاصيل
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(coach)}>
                            تعديل
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(coach.id, coach.name)}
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
        
        {filteredCoaches.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            عرض {filteredCoaches.length} من {coaches.length} مدرب
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CoachList;
