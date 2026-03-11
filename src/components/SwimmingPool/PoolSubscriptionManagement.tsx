import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Edit, Trash2, Eye, Calendar, DollarSign, User, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface PoolSubscription {
  id: number;
  memberId: number;
  poolId: number;
  subscriptionType: 'monthly' | 'quarterly' | 'yearly' | 'session' | 'package';
  sessionsCount?: number;
  sessionsUsed: number;
  startDate: string;
  endDate: string;
  price: number;
  paidAmount: number;
  remainingAmount: number;
  paymentMethod?: 'cash' | 'card' | 'bank_transfer' | 'online';
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  status: 'active' | 'expired' | 'suspended' | 'cancelled';
  autoRenew: boolean;
  notes?: string;
  medicalCertificate: boolean;
  emergencyContact?: any;
  member?: {
    id: number;
    firstName: string;
    lastName: string;
    phone: string;
  };
  pool?: {
    id: number;
    name: string;
    nameAr: string;
  };
}

interface SwimmingPool {
  id: number;
  name: string;
  nameAr: string;
}

interface Member {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
}

const PoolSubscriptionManagement: React.FC = () => {
  const { t } = useLanguage();
  const [subscriptions, setSubscriptions] = useState<PoolSubscription[]>([]);
  const [pools, setPools] = useState<SwimmingPool[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<PoolSubscription | null>(null);
  const [formData, setFormData] = useState({
    memberId: '',
    poolId: '',
    subscriptionType: 'monthly' as const,
    sessionsCount: '',
    startDate: '',
    endDate: '',
    price: '',
    paidAmount: '',
    paymentMethod: 'cash' as const,
    autoRenew: false,
    notes: '',
    medicalCertificate: false,
  });

  useEffect(() => {
    fetchSubscriptions();
    fetchPools();
    fetchMembers();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/v1/pool-subscriptions');
      const data = await response.json();
      setSubscriptions(data.data.subscriptions);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPools = async () => {
    try {
      const response = await fetch('/api/v1/pools?status=active');
      const data = await response.json();
      setPools(data.data.pools);
    } catch (error) {
      console.error('Error fetching pools:', error);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/v1/gym/members');
      const data = await response.json();
      setMembers(data.data.members || []);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        memberId: parseInt(formData.memberId),
        poolId: parseInt(formData.poolId),
        sessionsCount: formData.sessionsCount ? parseInt(formData.sessionsCount) : undefined,
        price: parseFloat(formData.price),
        paidAmount: parseFloat(formData.paidAmount),
      };

      const url = editingSubscription ? `/api/v1/pool-subscriptions/${editingSubscription.id}` : '/api/v1/pool-subscriptions';
      const method = editingSubscription ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchSubscriptions();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving subscription:', error);
    }
  };

  const handleEdit = (subscription: PoolSubscription) => {
    setEditingSubscription(subscription);
    setFormData({
      memberId: subscription.memberId.toString(),
      poolId: subscription.poolId.toString(),
      subscriptionType: subscription.subscriptionType,
      sessionsCount: subscription.sessionsCount?.toString() || '',
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      price: subscription.price.toString(),
      paidAmount: subscription.paidAmount.toString(),
      paymentMethod: subscription.paymentMethod || 'cash',
      autoRenew: subscription.autoRenew,
      notes: subscription.notes || '',
      medicalCertificate: subscription.medicalCertificate,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      try {
        const response = await fetch(`/api/v1/pool-subscriptions/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          fetchSubscriptions();
        }
      } catch (error) {
        console.error('Error deleting subscription:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      memberId: '',
      poolId: '',
      subscriptionType: 'monthly',
      sessionsCount: '',
      startDate: '',
      endDate: '',
      price: '',
      paidAmount: '',
      paymentMethod: 'cash',
      autoRenew: false,
      notes: '',
      medicalCertificate: false,
    });
    setEditingSubscription(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'refunded': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateEndDate = (startDate: string, type: string) => {
    const start = new Date(startDate);
    let end = new Date(start);
    
    switch (type) {
      case 'monthly':
        end.setMonth(end.getMonth() + 1);
        break;
      case 'quarterly':
        end.setMonth(end.getMonth() + 3);
        break;
      case 'yearly':
        end.setFullYear(end.getFullYear() + 1);
        break;
      default:
        break;
    }
    
    return end.toISOString().split('T')[0];
  };

  useEffect(() => {
    if (formData.startDate && formData.subscriptionType) {
      const endDate = calculateEndDate(formData.startDate, formData.subscriptionType);
      setFormData(prev => ({ ...prev, endDate }));
    }
  }, [formData.startDate, formData.subscriptionType]);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Pool Subscriptions</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Subscription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingSubscription ? 'Edit Subscription' : 'Add New Subscription'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="memberId">Member</Label>
                  <Select value={formData.memberId} onValueChange={(value) => setFormData({ ...formData, memberId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select member" />
                    </SelectTrigger>
                    <SelectContent>
                      {members.map((member) => (
                        <SelectItem key={member.id} value={member.id.toString()}>
                          {member.firstName} {member.lastName} - {member.phone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="poolId">Pool</Label>
                  <Select value={formData.poolId} onValueChange={(value) => setFormData({ ...formData, poolId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pool" />
                    </SelectTrigger>
                    <SelectContent>
                      {pools.map((pool) => (
                        <SelectItem key={pool.id} value={pool.id.toString()}>
                          {pool.name} / {pool.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subscriptionType">Subscription Type</Label>
                  <Select value={formData.subscriptionType} onValueChange={(value: any) => setFormData({ ...formData, subscriptionType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                      <SelectItem value="session">Session</SelectItem>
                      <SelectItem value="package">Package</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(formData.subscriptionType === 'session' || formData.subscriptionType === 'package') && (
                  <div>
                    <Label htmlFor="sessionsCount">Sessions Count</Label>
                    <Input
                      id="sessionsCount"
                      type="number"
                      value={formData.sessionsCount}
                      onChange={(e) => setFormData({ ...formData, sessionsCount: e.target.value })}
                      placeholder="Number of sessions"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="paidAmount">Paid Amount</Label>
                  <Input
                    id="paidAmount"
                    type="number"
                    step="0.01"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select value={formData.paymentMethod} onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="online">Online</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="autoRenew"
                  checked={formData.autoRenew}
                  onChange={(e) => setFormData({ ...formData, autoRenew: e.target.checked })}
                />
                <Label htmlFor="autoRenew">Auto Renew</Label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="medicalCertificate"
                  checked={formData.medicalCertificate}
                  onChange={(e) => setFormData({ ...formData, medicalCertificate: e.target.checked })}
                />
                <Label htmlFor="medicalCertificate">Medical Certificate Provided</Label>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  className="w-full p-2 border rounded"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSubscription ? 'Update' : 'Create'} Subscription
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pool Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscriptions.map((subscription) => (
                <TableRow key={subscription.id}>
                  <TableCell>
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      <div>
                        <div className="font-medium">
                          {subscription.member?.firstName} {subscription.member?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{subscription.member?.phone}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{subscription.pool?.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {subscription.subscriptionType}
                      {(subscription.subscriptionType === 'session' || subscription.subscriptionType === 'package') && (
                        <span className="ml-1">
                          ({subscription.sessionsUsed}/{subscription.sessionsCount})
                        </span>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <div>
                        <div className="text-sm">{subscription.startDate}</div>
                        <div className="text-sm text-gray-500">to {subscription.endDate}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      <div>
                        <div className="font-medium">${subscription.price}</div>
                        <div className="text-sm text-gray-500">Paid: ${subscription.paidAmount}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPaymentStatusColor(subscription.paymentStatus)}>
                      {subscription.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(subscription.status)}>
                      {subscription.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(subscription)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(subscription.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PoolSubscriptionManagement;
