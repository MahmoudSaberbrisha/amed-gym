import React, { useState, useEffect } from 'react';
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
import { Search, Plus, MoreHorizontal, MapPin, Users, Calendar } from 'lucide-react';
import { Stadium, stadiumTypes, stadiumStatuses } from '@/types/stadium';
import { toast } from 'sonner';

interface StadiumListProps {
  stadiums?: Stadium[];
  onEdit?: (stadium: Stadium) => void;
  onDelete?: (stadiumId: string) => void;
  onView?: (stadium: Stadium) => void;
  loading?: boolean;
}

const StadiumList: React.FC<StadiumListProps> = ({
  stadiums = [],
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredStadiums = stadiums.filter((stadium) => {
    const matchesSearch = stadium.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stadium.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stadium.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || stadium.status === statusFilter;
    const matchesType = typeFilter === 'all' || stadium.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = stadiumStatuses.find(s => s.id === status);
    const variant = status === 'active' ? 'default' : 
                   status === 'maintenance' ? 'secondary' : 'destructive';
    
    return (
      <Badge variant={variant}>
        {statusConfig?.name}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const typeConfig = stadiumTypes.find(t => t.id === type);
    return (
      <Badge variant="outline">
        {typeConfig?.name}
      </Badge>
    );
  };

  const handleDelete = (stadiumId: string, stadiumName: string) => {
    if (window.confirm(`هل أنت متأكد من حذف ملعب "${stadiumName}"؟`)) {
      onDelete(stadiumId);
      toast.success('تم حذف الملعب بنجاح');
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
            <CardTitle>قائمة الملاعب</CardTitle>
            <CardDescription>إدارة وتنظيم ملاعب كرة القدم</CardDescription>
          </div>
          <Button onClick={() => {}} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            إضافة ملعب جديد
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث عن ملعب..."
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
              {stadiumStatuses.map((status) => (
                <SelectItem key={status.id} value={status.id}>
                  {status.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="النوع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأنواع</SelectItem>
              {stadiumTypes.map((type) => (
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
                <TableHead>الكود</TableHead>
                <TableHead>اسم الملعب</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>السعة</TableHead>
                <TableHead>المساحة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الموقع</TableHead>
                <TableHead>السعر/ساعة</TableHead>
                <TableHead className="text-left">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStadiums.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">لا توجد ملاعب</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStadiums.map((stadium) => (
                  <TableRow key={stadium.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{stadium.code}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {stadium.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {stadium.nameEn}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(stadium.type)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {stadium.capacity.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>{stadium.area.toLocaleString()} م²</TableCell>
                    <TableCell>{getStatusBadge(stadium.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin className="h-4 w-4" />
                        {stadium.location.city}
                      </div>
                    </TableCell>
                    <TableCell>{stadium.pricing.hourlyRate} ريال</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onView(stadium)}>
                            عرض التفاصيل
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(stadium)}>
                            تعديل
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(stadium.id, stadium.name)}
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
        
        {filteredStadiums.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            عرض {filteredStadiums.length} من {stadiums.length} ملعب
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StadiumList;
