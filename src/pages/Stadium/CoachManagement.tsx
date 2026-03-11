import React, { useState } from 'react';
import { CoachList } from '@/components/Stadium/CoachList';
import { useGetCoachesQuery, useDeleteCoachMutation } from '@/services/stadiumApi';
import { Coach } from '@/types/stadium';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'details';

const CoachManagement: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);

  const { data: coachesData, isLoading, error, refetch } = useGetCoachesQuery({});
  const [deleteCoach] = useDeleteCoachMutation();

  const coaches = coachesData?.coaches || [];

  const handleCreate = () => {
    setSelectedCoach(null);
    setViewMode('create');
  };

  const handleEdit = (coach: Coach) => {
    setSelectedCoach(coach);
    setViewMode('edit');
  };

  const handleView = (coach: Coach) => {
    setSelectedCoach(coach);
    setViewMode('details');
  };

  const handleDelete = async (coachId: string) => {
    try {
      await deleteCoach(coachId).unwrap();
      toast.success('تم حذف المدرب بنجاح');
      refetch();
    } catch (error) {
      toast.error('فشل في حذف المدرب');
      console.error('Delete coach error:', error);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedCoach(null);
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'create':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                العودة للقائمة
              </Button>
              <h2 className="text-2xl font-bold">إضافة مدرب جديد</h2>
            </div>
            <div className="text-center py-8">
              <p className="text-muted-foreground">نموذج إضافة مدرب جديد سيتم تطويره</p>
            </div>
          </div>
        );

      case 'edit':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                العودة للقائمة
              </Button>
              <h2 className="text-2xl font-bold">تعديل بيانات المدرب</h2>
            </div>
            <div className="text-center py-8">
              <p className="text-muted-foreground">نموذج تعديل المدرب سيتم تطويره</p>
            </div>
          </div>
        );

      case 'details':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                العودة للقائمة
              </Button>
              <h2 className="text-2xl font-bold">تفاصيل المدرب</h2>
            </div>
            {selectedCoach && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">صفحة تفاصيل المدرب سيتم تطويرها</p>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">إدارة المدربين</h1>
                <p className="text-muted-foreground">
                  إدارة وتنظيم مدربي كرة القدم والبيانات الخاصة بهم
                </p>
              </div>
              <Button onClick={handleCreate} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                إضافة مدرب جديد
              </Button>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg">
                <p>حدث خطأ في تحميل بيانات المدربين. يرجى المحاولة مرة أخرى.</p>
              </div>
            )}

            <CoachList
              coaches={coaches}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
              loading={isLoading}
            />
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto py-6">
      {renderContent()}
    </div>
  );
};

export default CoachManagement;
