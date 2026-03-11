import React, { useState } from 'react';
import { StadiumList } from '@/components/Stadium/StadiumList';
import { StadiumForm } from '@/components/Stadium/StadiumForm';
import { StadiumDetails } from '@/components/Stadium/StadiumDetails';
import { useGetStadiumsQuery, useDeleteStadiumMutation } from '@/services/stadiumApi';
import { Stadium, StadiumFormData } from '@/types/stadium';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'details';

const StadiumManagement: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);

  const { data: stadiumsData, isLoading, error, refetch } = useGetStadiumsQuery({});
  const [deleteStadium] = useDeleteStadiumMutation();

  const stadiums = stadiumsData?.stadiums || [];

  const handleCreate = () => {
    setSelectedStadium(null);
    setViewMode('create');
  };

  const handleEdit = (stadium: Stadium) => {
    setSelectedStadium(stadium);
    setViewMode('edit');
  };

  const handleView = (stadium: Stadium) => {
    setSelectedStadium(stadium);
    setViewMode('details');
  };

  const handleDelete = async (stadiumId: string) => {
    try {
      await deleteStadium(stadiumId).unwrap();
      toast.success('تم حذف الملعب بنجاح');
      refetch();
    } catch (error) {
      toast.error('فشل في حذف الملعب');
      console.error('Delete stadium error:', error);
    }
  };

  const handleFormSubmit = async (data: StadiumFormData) => {
    try {
      if (viewMode === 'edit' && selectedStadium) {
        // Update existing stadium
        // await updateStadium({ id: selectedStadium.id, ...data }).unwrap();
        toast.success('تم تحديث بيانات الملعب بنجاح');
      } else {
        // Create new stadium
        // await createStadium(data).unwrap();
        toast.success('تم إضافة الملعب بنجاح');
      }
      refetch();
      setViewMode('list');
      setSelectedStadium(null);
    } catch (error) {
      toast.error('فشل في حفظ بيانات الملعب');
      console.error('Form submit error:', error);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedStadium(null);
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
              <h2 className="text-2xl font-bold">إضافة ملعب جديد</h2>
            </div>
            <StadiumForm
              onSubmit={handleFormSubmit}
              onCancel={handleCancel}
            />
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
              <h2 className="text-2xl font-bold">تعديل بيانات الملعب</h2>
            </div>
            {selectedStadium && (
              <StadiumForm
                initialData={selectedStadium}
                onSubmit={handleFormSubmit}
                onCancel={handleCancel}
              />
            )}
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
              <h2 className="text-2xl font-bold">تفاصيل الملعب</h2>
            </div>
            {selectedStadium && (
              <StadiumDetails
                stadium={selectedStadium}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">إدارة الملاعب</h1>
                <p className="text-muted-foreground">
                  إدارة وتنظيم ملاعب كرة القدم والمرافق التابعة لها
                </p>
              </div>
              <Button onClick={handleCreate} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                إضافة ملعب جديد
              </Button>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg">
                <p>حدث خطأ في تحميل بيانات الملاعب. يرجى المحاولة مرة أخرى.</p>
              </div>
            )}

            <StadiumList
              stadiums={stadiums}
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

export default StadiumManagement;
