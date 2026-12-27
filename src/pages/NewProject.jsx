import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createPageUrl } from '../utils';
import { useSession } from '@/lib/SessionContext';

export default function NewProject() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { platformUser, isAdmin } = useSession();
  const [formData, setFormData] = useState({
    projectName: '',
    clientName: '',
    projectType: 'ERP / Finance Platform',
    currentPhase: 'Discovery',
    status: 'Active',
    projectOwner: '',
    totalBudgetEurM: '',
    startDate: '',
    targetCompletion: '',
    healthScore: 75,
    notes: '',
    org_id: ''
  });

  // Admins can place a project into any client domain; regular users always
  // create inside their own domain, so we only need the list for admins.
  const { data: orgs = [] } = useQuery({
    queryKey: ['orgs'],
    queryFn: () => base44.entities.Organization.list(),
    enabled: isAdmin,
  });

  const createProjectMutation = useMutation({
    // Stamp the new project with a domain (org_id) so it lands in the right
    // client workspace and is scoped correctly for everyone else.
    mutationFn: (data) => {
      const org_id = data.org_id || platformUser?.org_id || undefined;
      return base44.entities.Project.create({ ...data, org_id });
    },
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate(createPageUrl(`ProjectDashboard?id=${newProject.id}`));
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createProjectMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #1E2761 0%, #0F172A 100%)' }}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl('Home'))}
          className="mb-6 hover:bg-opacity-10"
          style={{ color: '#CADCFC' }}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>

        <Card style={{ background: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(202, 220, 252, 0.1)' }}>
          <CardHeader>
            <CardTitle style={{ color: '#CADCFC' }}>Create New Project</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projectName" style={{ color: '#94A3B8' }}>Project Name *</Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                    required
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientName" style={{ color: '#94A3B8' }}>Client Name *</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    required
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>
              </div>

              {isAdmin && (
                <div className="space-y-2">
                  <Label style={{ color: '#94A3B8' }}>Client Domain</Label>
                  <Select
                    value={formData.org_id}
                    onValueChange={(value) => setFormData({ ...formData, org_id: value })}
                  >
                    <SelectTrigger style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}>
                      <SelectValue placeholder="Select the client domain this project belongs to" />
                    </SelectTrigger>
                    <SelectContent>
                      {orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projectType" style={{ color: '#94A3B8' }}>Solution type *</Label>
                  <Select
                    value={formData.projectType}
                    onValueChange={(value) => setFormData({ ...formData, projectType: value })}
                  >
                    <SelectTrigger style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["ERP / Finance Platform","CRM & Sales Platform","E-commerce & Marketplace","Spare Parts Catalogue","Truck Configurator","Dealer & Branch Portal","Data & Analytics Platform","Integration & API Platform","Cloud & Infrastructure","Mobile Application","Cybersecurity & Compliance","Other"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentPhase" style={{ color: '#94A3B8' }}>Current Phase *</Label>
                  <Select
                    value={formData.currentPhase}
                    onValueChange={(value) => setFormData({ ...formData, currentPhase: value })}
                  >
                    <SelectTrigger style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Discovery">Discovery</SelectItem>
                      <SelectItem value="Business Case">Business Case</SelectItem>
                      <SelectItem value="Solution Design">Solution Design</SelectItem>
                      <SelectItem value="Solution Approval">Solution Approval</SelectItem>
                      <SelectItem value="Setup & Resourcing">Setup & Resourcing</SelectItem>
                      <SelectItem value="Build & Configure">Build & Configure</SelectItem>
                      <SelectItem value="Integrate & Migrate">Integrate & Migrate</SelectItem>
                      <SelectItem value="Test & Validate">Test & Validate</SelectItem>
                      <SelectItem value="Deploy & Hypercare">Deploy & Hypercare</SelectItem>
                      <SelectItem value="Live Operations">Live Operations</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projectOwner" style={{ color: '#94A3B8' }}>Project Owner *</Label>
                  <Input
                    id="projectOwner"
                    value={formData.projectOwner}
                    onChange={(e) => setFormData({ ...formData, projectOwner: e.target.value })}
                    required
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="totalBudgetEurM" style={{ color: '#94A3B8' }}>Total Budget (€M)</Label>
                  <Input
                    id="totalBudgetEurM"
                    type="number"
                    step="0.1"
                    value={formData.totalBudgetEurM}
                    onChange={(e) => setFormData({ ...formData, totalBudgetEurM: parseFloat(e.target.value) || '' })}
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate" style={{ color: '#94A3B8' }}>Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetCompletion" style={{ color: '#94A3B8' }}>Target Completion</Label>
                  <Input
                    id="targetCompletion"
                    type="date"
                    value={formData.targetCompletion}
                    onChange={(e) => setFormData({ ...formData, targetCompletion: e.target.value })}
                    style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" style={{ color: '#94A3B8' }}>Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  style={{ background: 'rgba(30, 39, 97, 0.5)', borderColor: 'rgba(202, 220, 252, 0.2)', color: '#F8FAFC' }}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" style={{ background: 'linear-gradient(135deg, #028090 0%, #00A896 100%)', color: '#F8FAFC' }} className="hover:opacity-90">
                  Create Project
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl('Home'))}
                  style={{ borderColor: 'rgba(202, 220, 252, 0.3)', color: '#CADCFC' }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}