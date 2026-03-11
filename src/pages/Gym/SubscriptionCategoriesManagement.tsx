import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Folder, 
  FolderOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  ChevronRight, 
  ChevronDown,
  Save,
  X,
  BarChart3,
  Users,
  Tag
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  useGetAllCategoriesQuery,
  useGetRootCategoriesQuery,
  useGetCategoriesStatsQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
} from '@/services/subscriptionCategoriesApi';

interface Category {
  id: string;
  name: string;
  parentId?: string;
  level: number;
  description?: string;
  icon?: string;
  color?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  fullPath?: string;
  depth?: number;
}

const SubscriptionCategoriesManagement: React.FC = () => {
  const { toast } = useToast();
  
  // Queries
  const { data: categories = [], isLoading: categoriesLoading, refetch } = useGetAllCategoriesQuery();
  const { data: rootCategories = [], isLoading: rootLoading } = useGetRootCategoriesQuery();
  const { data: stats, isLoading: statsLoading } = useGetCategoriesStatsQuery();
  
  // Mutations
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    parentId: '',
    description: '',
    icon: 'folder',
    color: '#3B82F6',
    sortOrder: 0,
    isActive: true
  });

  // Toggle category expansion
  const toggleCategoryExpansion = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // Filter categories
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Open dialog for create/edit
  const openDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        parentId: category.parentId || '',
        description: category.description || '',
        icon: category.icon || 'folder',
        color: category.color || '#3B82F6',
        sortOrder: category.sortOrder,
        isActive: category.isActive
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        parentId: '',
        description: '',
        icon: 'folder',
        color: '#3B82F6',
        sortOrder: 0,
        isActive: true
      });
    }
    setIsDialogOpen(true);
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast({
        title: 'خطأ',
        description: 'يرجى إدخال اسم الفئة',
        variant: 'destructive'
      });
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory({
          id: editingCategory.id,
          ...formData,
          parentId: formData.parentId || undefined
        }).unwrap();
        toast({
          title: 'تم التحديث',
          description: 'تم تحديث الفئة بنجاح'
        });
      } else {
        await createCategory({
          ...formData,
          parentId: formData.parentId || undefined
        }).unwrap();
        toast({
          title: 'تم الإضافة',
          description: 'تم إضافة الفئة بنجاح'
        });
      }
      
      setIsDialogOpen(false);
      refetch();
    } catch (error: any) {
      toast({
        title: 'خطأ',
        description: error.message || 'حدث خطأ أثناء حفظ الفئة',
        variant: 'destructive'
      });
    }
  };

  // Handle delete
  const handleDelete = async (category: Category) => {
    if (!window.confirm(`هل أنت متأكد من حذف فئة "${category.name}"؟`)) {
      return;
    }

    try {
      await deleteCategory(category.id).unwrap();
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الفئة بنجاح'
      });
      refetch();
    } catch (error: any) {
      toast({
        title: 'خطأ',
        description: error.message || 'حدث خطأ أثناء حذف الفئة',
        variant: 'destructive'
      });
    }
  };

  // Render category tree
  const renderCategoryTree = (categories: Category[], level: number = 0): JSX.Element[] => {
    const elements: JSX.Element[] = [];
    
    categories.forEach(category => {
      const isExpanded = expandedCategories.has(category.id);
      const hasChildren = categories.some(cat => cat.parentId === category.id);
      const indent = level * 24;
      
      elements.push(
        <div key={category.id} style={{ marginLeft: `${indent}px` }}>
          <div className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg">
            {hasChildren && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleCategoryExpansion(category.id)}
                className="h-6 w-6 p-0"
              >
                {isExpanded ? 
                  <ChevronDown className="h-4 w-4" /> : 
                  <ChevronRight className="h-4 w-4" />
                }
              </Button>
            )}
            {!hasChildren && <div className="w-6" />}
            
            <div 
              className="w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: category.color || '#3B82F6' }}
            >
              {hasChildren ? 
                (isExpanded ? 
                  <FolderOpen className="h-3 w-3 text-white" /> : 
                  <Folder className="h-3 w-3 text-white" />
                ) : 
                <div className="w-2 h-2 bg-white rounded-full" />
              }
            </div>
            
            <span className="font-medium">{category.name}</span>
            
            <Badge variant={category.isActive ? 'default' : 'secondary'}>
              {category.isActive ? 'نشط' : 'غير نشط'}
            </Badge>
            
            <div className="flex-1" />
            
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openDialog(category)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(category)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      );
      
      if (isExpanded) {
        const children = categories.filter(cat => cat.parentId === category.id);
        elements.push(...renderCategoryTree(children, level + 1));
      }
    });
    
    return elements;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">إدارة فئات الاشتراكات</h1>
          <p className="text-muted-foreground">إدارة وتنظيم فئات الاشتراكات بشكل هرمي</p>
        </div>
        <Button onClick={() => openDialog()}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة فئة جديدة
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفئات</CardTitle>
            <Folder className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
            <p className="text-xs text-muted-foreground">فئة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفئات الرئيسية</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.root || 0}</div>
            <p className="text-xs text-muted-foreground">فئة رئيسية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفئات الفرعية</CardTitle>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.children || 0}</div>
            <p className="text-xs text-muted-foreground">فئة فرعية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط العمق</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.byLevel?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">مستوى</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            البحث والتصفية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="ابحث عن فئة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <Button variant="outline" onClick={() => setSearchTerm('')}>
              <Filter className="h-4 w-4 ml-2" />
              مسح البحث
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Categories Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            شجرة الفئات
          </CardTitle>
          <CardDescription>
            عرض {filteredCategories.length} من {categories.length} فئة
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categoriesLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">جاري تحميل الفئات...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-8">
              <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchTerm ? 'لا توجد نتائج للبحث' : 'لا توجد فئات'}
              </p>
              {!searchTerm && (
                <Button onClick={() => openDialog()} className="mt-4">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة فئة جديدة
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              {renderCategoryTree(
                filteredCategories.filter(cat => !cat.parentId)
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'تعديل الفئة' : 'إضافة فئة جديدة'}
            </DialogTitle>
            <DialogDescription>
              {editingCategory ? 'تعديل معلومات الفئة الموجودة' : 'إضافة فئة جديدة إلى النظام'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">اسم الفئة *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="أدخل اسم الفئة"
                />
              </div>
              
              <div>
                <Label htmlFor="parentId">الفئة الأصل</Label>
                <Select
                  value={formData.parentId}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, parentId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الفئة الأصل (اختياري)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">لا يوجد (فئة رئيسية)</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {'  '.repeat(category.depth || 0)}{category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="أدخل وصف الفئة (اختياري)"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="icon">الأيقونة</Label>
                <Select
                  value={formData.icon}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, icon: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="folder">مجلد</SelectItem>
                    <SelectItem value="star">نجمة</SelectItem>
                    <SelectItem value="heart">قلب</SelectItem>
                    <SelectItem value="tag">وسم</SelectItem>
                    <SelectItem value="users">مستخدمين</SelectItem>
                    <SelectItem value="crown">تاج</SelectItem>
                    <SelectItem value="shield">درع</SelectItem>
                    <SelectItem value="zap">برق</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="color">اللون</Label>
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  className="h-10"
                />
              </div>

              <div>
                <Label htmlFor="sortOrder">ترتيب الفرز</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive">فئة نشطة</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSubmit}>
              <Save className="h-4 w-4 ml-2" />
              {editingCategory ? 'حفظ التعديلات' : 'إضافة الفئة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubscriptionCategoriesManagement;
