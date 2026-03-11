import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Edit, Trash2, Eye, Calendar, Clock, DollarSign, User, CheckCircle, XCircle } from 'lucide-react';

interface PoolSessionBooking {
  id: number;
  scheduleId?: number;
  memberId: number;
  poolId: number;
  bookingDate: string;
  bookingTime: string;
  duration: number;
  price: number;
  paidAmount: number;
  paymentMethod?: 'cash' | 'card' | 'bank_transfer' | 'online' | 'subscription';
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'cancelled';
  status: 'booked' | 'confirmed' | 'checked_in' | 'completed' | 'no_show' | 'cancelled';
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
  cancellationReason?: string;
  cancellationTime?: string;
  refundAmount?: number;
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
  schedule?: {
    id: number;
    title: string;
    trainer?: {
      user?: {
        firstName: string;
        lastName: string;
      };
    };
  };
}

interface SwimmingPool {
  id: number;
  name: string;
  nameAr: string;
}

interface PoolSchedule {
  id: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  currentParticipants: number;
  poolId: number;
}

interface Member {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
}

const PoolSessionBookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<PoolSessionBooking[]>([]);
  const [pools, setPools] = useState<SwimmingPool[]>([]);
  const [schedules, setSchedules] = useState<PoolSchedule[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<PoolSessionBooking | null>(null);
  const [formData, setFormData] = useState({
    scheduleId: '',
    memberId: '',
    poolId: '',
    bookingDate: '',
    bookingTime: '',
    duration: '',
    price: '',
    paidAmount: '',
    paymentMethod: 'cash' as const,
    notes: '',
  });

  useEffect(() => {
    fetchBookings();
    fetchPools();
    fetchMembers();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/v1/pool-session-bookings');
      const data = await response.json();
      setBookings(data.data.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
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

  const fetchSchedules = async (poolId: string) => {
    if (!poolId) {
      setSchedules([]);
      return;
    }
    try {
      const response = await fetch(`/api/v1/pool-schedules?poolId=${poolId}&status=scheduled`);
      const data = await response.json();
      setSchedules(data.data.schedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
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
        scheduleId: formData.scheduleId ? parseInt(formData.scheduleId) : undefined,
        memberId: parseInt(formData.memberId),
        poolId: parseInt(formData.poolId),
        duration: parseInt(formData.duration),
        price: parseFloat(formData.price),
        paidAmount: parseFloat(formData.paidAmount),
      };

      const url = editingBooking ? `/api/v1/pool-session-bookings/${editingBooking.id}` : '/api/v1/pool-session-bookings';
      const method = editingBooking ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchBookings();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving booking:', error);
    }
  };

  const handleEdit = (booking: PoolSessionBooking) => {
    setEditingBooking(booking);
    setFormData({
      scheduleId: booking.scheduleId?.toString() || '',
      memberId: booking.memberId.toString(),
      poolId: booking.poolId.toString(),
      bookingDate: booking.bookingDate,
      bookingTime: booking.bookingTime,
      duration: booking.duration.toString(),
      price: booking.price.toString(),
      paidAmount: booking.paidAmount.toString(),
      paymentMethod: booking.paymentMethod || 'cash',
      notes: booking.notes || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        const response = await fetch(`/api/v1/pool-session-bookings/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          fetchBookings();
        }
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const handleCheckIn = async (id: number) => {
    try {
      const response = await fetch(`/api/v1/pool-session-bookings/${id}/checkin`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in booking:', error);
    }
  };

  const handleCheckOut = async (id: number) => {
    try {
      const response = await fetch(`/api/v1/pool-session-bookings/${id}/checkout`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking out booking:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      scheduleId: '',
      memberId: '',
      poolId: '',
      bookingDate: '',
      bookingTime: '',
      duration: '',
      price: '',
      paidAmount: '',
      paymentMethod: 'cash',
      notes: '',
    });
    setEditingBooking(null);
    setSchedules([]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'booked': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'checked_in': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'no_show': return 'bg-orange-100 text-orange-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'refunded': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Pool Session Bookings</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBooking ? 'Edit Booking' : 'Add New Booking'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="poolId">Pool</Label>
                  <Select 
                    value={formData.poolId} 
                    onValueChange={(value) => {
                      setFormData({ ...formData, poolId: value, scheduleId: '' });
                      fetchSchedules(value);
                    }}
                  >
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
              </div>

              <div>
                <Label htmlFor="scheduleId">Schedule (Optional)</Label>
                <Select value={formData.scheduleId} onValueChange={(value) => setFormData({ ...formData, scheduleId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select schedule or create custom booking" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Custom Booking</SelectItem>
                    {schedules.map((schedule) => (
                      <SelectItem key={schedule.id} value={schedule.id.toString()}>
                        {schedule.title} - {schedule.date} {schedule.startTime}-{schedule.endTime}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="bookingDate">Booking Date</Label>
                  <Input
                    id="bookingDate"
                    type="date"
                    value={formData.bookingDate}
                    onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="bookingTime">Booking Time</Label>
                  <Input
                    id="bookingTime"
                    type="time"
                    value={formData.bookingTime}
                    onChange={(e) => setFormData({ ...formData, bookingTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price ($)</Label>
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
                  <Label htmlFor="paidAmount">Paid Amount ($)</Label>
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
                    <SelectItem value="subscription">Subscription</SelectItem>
                  </SelectContent>
                </Select>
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
                  {editingBooking ? 'Update' : 'Create'} Booking
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pool Session Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead>Booking Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      <div>
                        <div className="font-medium">
                          {booking.member?.firstName} {booking.member?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{booking.member?.phone}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{booking.pool?.name}</div>
                      {booking.schedule && (
                        <div className="text-sm text-gray-500">{booking.schedule.title}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <div>
                        <div className="text-sm">{booking.bookingDate}</div>
                        <div className="text-sm text-gray-500">{booking.bookingTime}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {booking.duration} min
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      <div>
                        <div className="font-medium">${booking.price}</div>
                        <div className="text-sm text-gray-500">Paid: ${booking.paidAmount}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPaymentStatusColor(booking.paymentStatus)}>
                      {booking.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(booking)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      {booking.status === 'booked' || booking.status === 'confirmed' ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleCheckIn(booking.id)}
                          className="text-green-600 hover:text-green-700"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      ) : booking.status === 'checked_in' ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleCheckOut(booking.id)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      ) : null}
                      <Button variant="outline" size="sm" onClick={() => handleDelete(booking.id)}>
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

export default PoolSessionBookingManagement;
