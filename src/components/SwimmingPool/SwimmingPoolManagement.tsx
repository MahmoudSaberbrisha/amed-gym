import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Plus, Edit, Trash2, Eye, Users, Calendar, MapPin, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface SwimmingPool {
  id: number;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  poolTypeId: number;
  branchId: number;
  capacity: number;
  area: number;
  depth?: number;
  length?: number;
  width?: number;
  temperature?: number;
  isActive: boolean;
  openingTime: string;
  closingTime: string;
  maintenanceDays?: number[];
  facilities?: string[];
  rules?: string[];
  image?: string;
  status: 'active' | 'maintenance' | 'closed';
  poolType?: {
    id: number;
    name: string;
    nameAr: string;
    basePrice: number;
  };
  branch?: {
    id: number;
    name: string;
    nameAr: string;
  };
}

interface PoolType {
  id: number;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  basePrice: number;
  maxDuration: number;
  ageRestriction?: { min: number; max: number };
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'all';
  isActive: boolean;
}

const SwimmingPoolManagement: React.FC = () => {
  const { t } = useLanguage();
  const [pools, setPools] = useState<SwimmingPool[]>([]);
  const [poolTypes, setPoolTypes] = useState<PoolType[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPool, setEditingPool] = useState<SwimmingPool | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    nameAr: '',
    description: '',
    descriptionAr: '',
    poolTypeId: '',
    branchId: '',
    capacity: '',
    area: '',
    depth: '',
    length: '',
    width: '',
    temperature: '',
    openingTime: '',
    closingTime: '',
    facilities: '',
    rules: '',
    status: 'active' as 'active' | 'maintenance' | 'closed'
  });

  useEffect(() => {
    fetchPools();
    fetchPoolTypes();
    fetchBranches();
  }, []);

  const fetchPools = async () => {
    try {
      const response = await fetch('/api/v1/pools');
      const data = await response.json();
      setPools(data.data.pools);
    } catch (error) {
      console.error('Error fetching pools:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPoolTypes = async () => {
    try {
      const response = await fetch('/api/v1/pool-types?isActive=true');
      const data = await response.json();
      setPoolTypes(data.data.poolTypes);
    } catch (error) {
      console.error('Error fetching pool types:', error);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch('/api/v1/branches');
      const data = await response.json();
      setBranches(data.data);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        capacity: parseInt(formData.capacity),
        area: parseFloat(formData.area),
        depth: formData.depth ? parseFloat(formData.depth) : undefined,
        length: formData.length ? parseFloat(formData.length) : undefined,
        width: formData.width ? parseFloat(formData.width) : undefined,
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        facilities: formData.facilities ? formData.facilities.split(',').map(f => f.trim()) : [],
        rules: formData.rules ? formData.rules.split(',').map(r => r.trim()) : [],
      };

      const url = editingPool ? `/api/v1/pools/${editingPool.id}` : '/api/v1/pools';
      const method = editingPool ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchPools();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving pool:', error);
    }
  };

  const handleEdit = (pool: SwimmingPool) => {
    setEditingPool(pool);
    setFormData({
      name: pool.name,
      nameAr: pool.nameAr,
      description: pool.description || '',
      descriptionAr: pool.descriptionAr || '',
      poolTypeId: pool.poolTypeId.toString(),
      branchId: pool.branchId.toString(),
      capacity: pool.capacity.toString(),
      area: pool.area.toString(),
      depth: pool.depth?.toString() || '',
      length: pool.length?.toString() || '',
      width: pool.width?.toString() || '',
      temperature: pool.temperature?.toString() || '',
      openingTime: pool.openingTime,
      closingTime: pool.closingTime,
      facilities: pool.facilities?.join(', ') || '',
      rules: pool.rules?.join(', ') || '',
      status: pool.status,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this pool?')) {
      try {
        const response = await fetch(`/api/v1/pools/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          fetchPools();
        }
      } catch (error) {
        console.error('Error deleting pool:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      poolTypeId: '',
      branchId: '',
      capacity: '',
      area: '',
      depth: '',
      length: '',
      width: '',
      temperature: '',
      openingTime: '',
      closingTime: '',
      facilities: '',
      rules: '',
      status: 'active',
    });
    setEditingPool(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Swimming Pool Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Pool
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPool ? 'Edit Pool' : 'Add New Pool'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name (English)</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="nameAr">Name (Arabic)</Label>
                  <Input
                    id="nameAr"
                    value={formData.nameAr}
                    onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="poolTypeId">Pool Type</Label>
                  <Select value={formData.poolTypeId} onValueChange={(value) => setFormData({ ...formData, poolTypeId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pool type" />
                    </SelectTrigger>
                    <SelectContent>
                      {poolTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.name} / {type.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="branchId">Branch</Label>
                  <Select value={formData.branchId} onValueChange={(value) => setFormData({ ...formData, branchId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id.toString()}>
                          {branch.name} / {branch.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="area">Area (m²)</Label>
                  <Input
                    id="area"
                    type="number"
                    step="0.01"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="depth">Depth (m)</Label>
                  <Input
                    id="depth"
                    type="number"
                    step="0.01"
                    value={formData.depth}
                    onChange={(e) => setFormData({ ...formData, depth: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="length">Length (m)</Label>
                  <Input
                    id="length"
                    type="number"
                    step="0.01"
                    value={formData.length}
                    onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="width">Width (m)</Label>
                  <Input
                    id="width"
                    type="number"
                    step="0.01"
                    value={formData.width}
                    onChange={(e) => setFormData({ ...formData, width: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="openingTime">Opening Time</Label>
                  <Input
                    id="openingTime"
                    type="time"
                    value={formData.openingTime}
                    onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="closingTime">Closing Time</Label>
                  <Input
                    id="closingTime"
                    type="time"
                    value={formData.closingTime}
                    onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="facilities">Facilities (comma-separated)</Label>
                <Textarea
                  id="facilities"
                  value={formData.facilities}
                  onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
                  placeholder="e.g., Showers, Lockers, Towels, Parking"
                />
              </div>

              <div>
                <Label htmlFor="rules">Rules (comma-separated)</Label>
                <Textarea
                  id="rules"
                  value={formData.rules}
                  onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                  placeholder="e.g., No running, Proper swimwear required, Shower before entering"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingPool ? 'Update' : 'Create'} Pool
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Swimming Pools</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pools.map((pool) => (
                <TableRow key={pool.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{pool.name}</div>
                      <div className="text-sm text-gray-500">{pool.nameAr}</div>
                    </div>
                  </TableCell>
                  <TableCell>{pool.poolType?.name}</TableCell>
                  <TableCell>{pool.branch?.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {pool.capacity}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {pool.area} m²
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(pool.status)}>
                      {pool.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(pool)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(pool.id)}>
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

export default SwimmingPoolManagement;
