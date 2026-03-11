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
import { Plus, Edit, Trash2, Eye, Star, Users, Clock, DollarSign } from 'lucide-react';

interface PoolTrainer {
  id: number;
  userId: number;
  poolId: number;
  specialization?: string[];
  certification?: any;
  experience?: number;
  hourlyRate?: number;
  maxStudents?: number;
  availability?: any;
  bio?: string;
  bioAr?: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'freelance';
  hireDate?: string;
  terminationDate?: string;
  salary?: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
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

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const PoolTrainerManagement: React.FC = () => {
  const [trainers, setTrainers] = useState<PoolTrainer[]>([]);
  const [pools, setPools] = useState<SwimmingPool[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<PoolTrainer | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    poolId: '',
    specialization: '',
    certification: '',
    experience: '',
    hourlyRate: '',
    maxStudents: '',
    availability: '',
    bio: '',
    bioAr: '',
    employmentType: 'full_time' as const,
    hireDate: '',
    salary: '',
    isActive: true,
  });

  useEffect(() => {
    fetchTrainers();
    fetchPools();
    fetchUsers();
  }, []);

  const fetchTrainers = async () => {
    try {
      const response = await fetch('/api/v1/pool-trainers');
      const data = await response.json();
      setTrainers(data.data.trainers);
    } catch (error) {
      console.error('Error fetching trainers:', error);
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

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/v1/users');
      const data = await response.json();
      setUsers(data.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        userId: parseInt(formData.userId),
        poolId: parseInt(formData.poolId),
        specialization: formData.specialization ? formData.specialization.split(',').map(s => s.trim()) : [],
        certification: formData.certification ? JSON.parse(formData.certification) : {},
        experience: formData.experience ? parseInt(formData.experience) : undefined,
        hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : undefined,
        maxStudents: formData.maxStudents ? parseInt(formData.maxStudents) : undefined,
        availability: formData.availability ? JSON.parse(formData.availability) : {},
        salary: formData.salary ? parseFloat(formData.salary) : undefined,
      };

      const url = editingTrainer ? `/api/v1/pool-trainers/${editingTrainer.id}` : '/api/v1/pool-trainers';
      const method = editingTrainer ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchTrainers();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving trainer:', error);
    }
  };

  const handleEdit = (trainer: PoolTrainer) => {
    setEditingTrainer(trainer);
    setFormData({
      userId: trainer.userId.toString(),
      poolId: trainer.poolId.toString(),
      specialization: trainer.specialization?.join(', ') || '',
      certification: trainer.certification ? JSON.stringify(trainer.certification) : '',
      experience: trainer.experience?.toString() || '',
      hourlyRate: trainer.hourlyRate?.toString() || '',
      maxStudents: trainer.maxStudents?.toString() || '',
      availability: trainer.availability ? JSON.stringify(trainer.availability) : '',
      bio: trainer.bio || '',
      bioAr: trainer.bioAr || '',
      employmentType: trainer.employmentType,
      hireDate: trainer.hireDate || '',
      salary: trainer.salary?.toString() || '',
      isActive: trainer.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this trainer?')) {
      try {
        const response = await fetch(`/api/v1/pool-trainers/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          fetchTrainers();
        }
      } catch (error) {
        console.error('Error deleting trainer:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      poolId: '',
      specialization: '',
      certification: '',
      experience: '',
      hourlyRate: '',
      maxStudents: '',
      availability: '',
      bio: '',
      bioAr: '',
      employmentType: 'full_time',
      hireDate: '',
      salary: '',
      isActive: true,
    });
    setEditingTrainer(null);
  };

  const getEmploymentTypeColor = (type: string) => {
    switch (type) {
      case 'full_time': return 'bg-blue-100 text-blue-800';
      case 'part_time': return 'bg-green-100 text-green-800';
      case 'contract': return 'bg-yellow-100 text-yellow-800';
      case 'freelance': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-200 text-yellow-400" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }

    return stars;
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Pool Trainers</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Trainer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTrainer ? 'Edit Trainer' : 'Add New Trainer'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="userId">User</Label>
                  <Select value={formData.userId} onValueChange={(value) => setFormData({ ...formData, userId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {user.firstName} {user.lastName} - {user.email}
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
                  <Label htmlFor="employmentType">Employment Type</Label>
                  <Select value={formData.employmentType} onValueChange={(value: any) => setFormData({ ...formData, employmentType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">Full Time</SelectItem>
                      <SelectItem value="part_time">Part Time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="hireDate">Hire Date</Label>
                  <Input
                    id="hireDate"
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="specialization">Specialization (comma-separated)</Label>
                <Input
                  id="specialization"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g., Freestyle, Backstroke, Butterfly, Breaststroke"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="experience">Experience (years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="maxStudents">Max Students</Label>
                  <Input
                    id="maxStudents"
                    type="number"
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    step="0.01"
                    value={formData.hourlyRate}
                    onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="salary">Salary ($)</Label>
                <Input
                  id="salary"
                  type="number"
                  step="0.01"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="certification">Certification (JSON format)</Label>
                <Textarea
                  id="certification"
                  value={formData.certification}
                  onChange={(e) => setFormData({ ...formData, certification: e.target.value })}
                  placeholder='{"name": "Certification Name", "issuer": "Organization", "date": "2023-01-01", "expiry": "2025-01-01"}'
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="availability">Availability (JSON format)</Label>
                <Textarea
                  id="availability"
                  value={formData.availability}
                  onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                  placeholder='{"monday": ["09:00-12:00", "14:00-18:00"], "tuesday": ["09:00-12:00"]}'
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bio">Bio (English)</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="bioAr">Bio (Arabic)</Label>
                  <Textarea
                    id="bioAr"
                    value={formData.bioAr}
                    onChange={(e) => setFormData({ ...formData, bioAr: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingTrainer ? 'Update' : 'Create'} Trainer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pool Trainers</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Employment</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trainers.map((trainer) => (
                <TableRow key={trainer.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {trainer.user?.firstName} {trainer.user?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{trainer.user?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>{trainer.pool?.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {trainer.specialization?.slice(0, 2).map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                      {trainer.specialization && trainer.specialization.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{trainer.specialization.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getEmploymentTypeColor(trainer.employmentType)}>
                      {trainer.employmentType.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <div className="flex mr-1">
                        {renderStars(trainer.rating)}
                      </div>
                      <span className="text-sm text-gray-500">
                        ({trainer.reviewCount})
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {trainer.experience ? `${trainer.experience} years` : 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={trainer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {trainer.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(trainer)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(trainer.id)}>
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

export default PoolTrainerManagement;
