import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DEFAULT_PROJECT_TYPES } from '@/lib/projectTypes';

const ADD_NEW = '__add_new_type__';

const triggerStyle = {
  background: 'rgba(30, 39, 97, 0.5)',
  borderColor: 'rgba(202, 220, 252, 0.2)',
  color: '#F8FAFC',
};

/**
 * Solution / project type picker backed by the ProjectType list, with an inline
 * "add new type" flow so the list can grow (battery, data center, rail, ...).
 */
export default function ProjectTypeSelect({ value, onChange }) {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: types = [] } = useQuery({
    queryKey: ['projectTypes'],
    queryFn: async () => {
      const page = await base44.entities.ProjectType.filter(
        { is_active: true },
        { sort: 'sortOrder', limit: 200 }
      );
      return page?.items || page || [];
    },
  });

  const names = (types.length ? types.map((t) => t.name) : DEFAULT_PROJECT_TYPES.map((t) => t.name));
  const options = value && !names.includes(value) ? [value, ...names] : names;

  const saveNewType = async () => {
    const name = newName.trim();
    if (!name) return;
    setSaving(true);
    await base44.entities.ProjectType.create({ name, category: 'Other', sortOrder: 500 });
    await queryClient.invalidateQueries({ queryKey: ['projectTypes'] });
    setSaving(false);
    setAdding(false);
    setNewName('');
    onChange(name);
  };

  return (
    <div className="space-y-2">
      <Select
        value={value}
        onValueChange={(next) => (next === ADD_NEW ? setAdding(true) : onChange(next))}
      >
        <SelectTrigger style={triggerStyle}>
          <SelectValue placeholder="Select a project type" />
        </SelectTrigger>
        <SelectContent>
          {options.map((t) => (
            <SelectItem key={t} value={t}>{t}</SelectItem>
          ))}
          <SelectItem value={ADD_NEW}>+ Add new type…</SelectItem>
        </SelectContent>
      </Select>

      {adding && (
        <div className="flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New project type"
            style={triggerStyle}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); saveNewType(); } }}
          />
          <Button type="button" size="sm" onClick={saveNewType} disabled={saving || !newName.trim()}>
            {saving ? 'Saving…' : 'Add'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => { setAdding(false); setNewName(''); }}
            style={{ borderColor: 'rgba(202, 220, 252, 0.3)', color: '#CADCFC' }}
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}