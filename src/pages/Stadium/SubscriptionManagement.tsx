import React, { useState } from 'react';
import { SubscriptionList } from '@/components/Stadium/SubscriptionList';
import { useGetSubscriptionsQuery, useDeleteSubscriptionMutation } from '@/services/stadiumApi';
import { Subscription } from '@/types/stadium';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'details';

const SubscriptionManagement: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  const { data: subscriptionsData, isLoading, error, refetch } = useGetSubscriptionsQuery({});
  const [deleteSubscription] = useDeleteSubscriptionMutation();

  const subscriptions = subscriptionsData?.subscriptions || [];

  const handleCreate = () => {
    setSelectedSubscription(null);
    setViewMode('create');
  };

  const handleEdit = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setViewMode('edit');
  };

  const handleView = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setViewMode('details');
  };

  const handleDelete = async (subscriptionId: string) => {
    try {
      await deleteSubscription(subscriptionId).unwrap();
      toast.success('تم حذف الاشتراك بنجاح');
      refetch();
    } catch (error) {
      toast.error('فشل في حذف الاشتراك');
      console.error('Delete subscription error:', error);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedSubscription(null);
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
              <h2 className="text-2xl font-bold">إضافة اشتراك جديد</h2>
            </div>
            <div className="text-center py-8">
              <p className="text-muted-foreground">نموذج إضافة اشتراك جديد سيتم تطويره</p>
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
              <h2 className="text-2xl font-bold">تعديل بيانات الاشتراك</h2>
            </div>
            <div className="text-center py-8">
              <p className="text-muted-foreground">نموذج تعديل الاشتراك سيتم تطويره</p>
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
              <h2 className="text-2xl font-bold">تفاصيل الاشتراك</h2>
            </div>
            {selectedSubscription && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">صفحة تفاصيل الاشتراك سيتم تطويرها</p>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">إدارة الاشتراكات</h1>
                <p className="text-muted-foreground">
                  إدارة وتتبع اشتراكات الملاعب والعملاء
                </p>
              </div>
              <Button onClick={handleCreate} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                إضافة اشتراك جديد
              </Button>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg">
                <p>حدث خطأ في تحميل بيانات الاشتراكات. يرجى المحاولة مرة أخرى.</p>
              </div>
            )}

            <SubscriptionList
              subscriptions={subscriptions}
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

export default SubscriptionManagement;
