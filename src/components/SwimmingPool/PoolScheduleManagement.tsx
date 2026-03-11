import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Plus, Edit, Trash2, Eye, Calendar, Clock, Users, MapPin } from 'lucide-react';

interface PoolSchedule {
  id: number;
  poolId: number;
  trainerId?: number;
  title: string;
  titleAr: string;
  description?: string;
  descriptionAr?: string;
  sessionType: 'class' | 'private' | 'competition' | 'maintenance' | 'training';
  date: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  currentParticipants: number;
  price?: number;
  isRecurring: boolean;
  recurringPattern?: any;
  recurringEndDate?: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'all';
  ageGroup?: any;
  equipment?: string[];
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  notes?: string;
  pool?: {
    id: number;
    name: string;
    nameAr: string;
  };
  trainer?: {
    id: number;
    user?: {
      id: number;
      firstName: string;
      lastName: string;
    };
  };
}

interface SwimmingPool {
  id: number;
  name: string;
  nameAr: string;
}

interface PoolTrainer {
  id: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
  };
}

const PoolScheduleManagement: React.FC = () => {
  const [schedules, setSchedules] = useState<PoolSchedule[]>([]);
  const [pools, setPools] = useState<SwimmingPool[]>([]);
  const [trainers, setTrainers] = useState<PoolTrainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<PoolSchedule | null>(null);
  const [formData, setFormData] = useState({
    poolId: '',
    trainerId: '',
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    sessionType: 'class' as const,
    date: '',
    startTime: '',
    endTime: '',
    maxParticipants: '',
    price: '',
    isRecurring: false,
    recurringPattern: '',
    recurringEndDate: '',
    skillLevel: 'all' as const,
    equipment: '',
    notes: '',
  });

  useEffect(() => {
    fetchSchedules();
    fetchPools();
    fetchTrainers();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await fetch('/api/v1/pool-schedules');
      const data = await response.json();
      setSchedules(data.data.schedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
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

  const fetchTrainers = async () => {
    try {
      const response = await fetch('/api/v1/pool-trainers?isActive=true');
      const data = await response.json();
      setTrainers(data.data.trainers);
    } catch (error) {
      console.error('Error fetching trainers:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        poolId: parseInt(formData.poolId),
        trainerId: formData.trainerId ? parseInt(formData.trainerId) : undefined,
        maxParticipants: parseInt(formData.maxParticipants),
        price: formData.price ? parseFloat(formData.price) : undefined,
        recurringPattern: formData.recurringPattern ? JSON.parse(formData.recurringPattern) : undefined,
        equipment: formData.equipment ? formData.equipment.split(',').map(e => e.trim()) : [],
      };

      const url = editingSchedule ? `/api/v1/pool-schedules/${editingSchedule.id}` : '/api/v1/pool-schedules';
      const method = editingSchedule ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchSchedules();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const handleEdit = (schedule: PoolSchedule) => {
    setEditingSchedule(schedule);
    setFormData({
      poolId: schedule.poolId.toString(),
      trainerId: schedule.trainerId?.toString() || '',
      title: schedule.title,
      titleAr: schedule.titleAr,
      description: schedule.description || '',
      descriptionAr: schedule.descriptionAr || '',
      sessionType: schedule.sessionType,
      date: schedule.date,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      maxParticipants: schedule.maxParticipants.toString(),
      price: schedule.price?.toString() || '',
      isRecurring: schedule.isRecurring,
      recurringPattern: schedule.recurringPattern ? JSON.stringify(schedule.recurringPattern) : '',
      recurringEndDate: schedule.recurringEndDate || '',
      skillLevel: schedule.skillLevel,
      equipment: schedule.equipment?.join(', ') || '',
      notes: schedule.notes || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this schedule?')) {
      try {
        const response = await fetch(`/api/v1/pool-schedules/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          fetchSchedules();
        }
      } catch (error) {
        console.error('Error deleting schedule:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      poolId: '',
      trainerId: '',
      title: '',
      titleAr: '',
      description: '',
      descriptionAr: '',
      sessionType: 'class',
      date: '',
      startTime: '',
      endTime: '',
      maxParticipants: '',
      price: '',
      isRecurring: false,
      recurringPattern: '',
      recurringEndDate: '',
      skillLevel: 'all',
      equipment: '',
      notes: '',
    });
    setEditingSchedule(null);
  };

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'class': return 'bg-blue-100 text-blue-800';
      case 'private': return 'bg-purple-100 text-purple-800';
      case 'competition': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-gray-100 text-gray-800';
      case 'training': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'ongoing': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSkillLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      case 'all': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Pool Schedules</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <Label htmlFor="trainerId">Trainer (Optional)</Label>
                  <Select value={formData.trainerId} onValueChange={(value) => setFormData({ ...formData, trainerId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select trainer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No trainer</SelectItem>
                      {trainers.map((trainer) => (
                        <SelectItem key={trainer.id} value={trainer.id.toString()}>
                          {trainer.user?.firstName} {trainer.user?.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title (English)</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="titleAr">Title (Arabic)</Label>
                  <Input
                    id="titleAr"
                    value={formData.titleAr}
                    onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sessionType">Session Type</Label>
                  <Select value={formData.sessionType} onValueChange={(value: any) => setFormData({ ...formData, sessionType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="class">Class</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="competition">Competition</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="training">Training</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="skillLevel">Skill Level</Label>
                  <Select value={formData.skillLevel} onValueChange={(value: any) => setFormData({ ...formData, skillLevel: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="all">All Levels</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxParticipants">Max Participants</Label>
                  <Input
                    id="maxParticipants"
                    type="number"
                    value={formData.maxParticipants}
                    onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="description">Description (English)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="descriptionAr">Description (Arabic)</Label>
                  <Textarea
                    id="descriptionAr"
                    value={formData.descriptionAr}
                    onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="equipment">Equipment (comma-separated)</Label>
                <Input
                  id="equipment"
                  value={formData.equipment}
                  onChange={(e) => setFormData({ ...formData, equipment: e.target.value })}
                  placeholder="e.g., Kickboard, Pull buoy, Paddles, Fins"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                />
                <Label htmlFor="isRecurring">Recurring Schedule</Label>
              </div>

              {formData.isRecurring && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="recurringPattern">Recurring Pattern (JSON)</Label>
                    <Textarea
                      id="recurringPattern"
                      value={formData.recurringPattern}
                      onChange={(e) => setFormData({ ...formData, recurringPattern: e.target.value })}
                      placeholder='{"frequency": "weekly", "days": ["monday", "wednesday", "friday"]}'
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label htmlFor="recurringEndDate">Recurring End Date</Label>
                    <Input
                      id="recurringEndDate"
                      type="date"
                      value={formData.recurringEndDate}
                      onChange={(e) => setFormData({ ...formData, recurringEndDate: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSchedule ? 'Update' : 'Create'} Schedule
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pool Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Skill Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedules.map((schedule) => (
                <TableRow key={schedule.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{schedule.title}</div>
                      <div className="text-sm text-gray-500">{schedule.titleAr}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {schedule.pool?.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getSessionTypeColor(schedule.sessionType)}>
                      {schedule.sessionType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <div>
                        <div className="text-sm">{schedule.date}</div>
                        <div className="text-sm text-gray-500">
                          {schedule.startTime} - {schedule.endTime}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      <div>
                        <div className="font-medium">
                          {schedule.currentParticipants}/{schedule.maxParticipants}
                        </div>
                        <div className="text-sm text-gray-500">
                          {schedule.maxParticipants - schedule.currentParticipants} available
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getSkillLevelColor(schedule.skillLevel)}>
                      {schedule.skillLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(schedule.status)}>
                      {schedule.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(schedule)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(schedule.id)}>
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

export default PoolScheduleManagement;
