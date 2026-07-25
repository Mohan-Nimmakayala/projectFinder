import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, Send } from 'lucide-react';
import * as api from '../api';
import { cx, normalizeId, statusLabel, openSlots, initials } from '../utils';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import HeaderBlock from '../components/ui/HeaderBlock';
import Field from '../components/ui/Field';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import SkillPicker from '../components/forms/SkillPicker';


export default function PostProjectPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    roles: [{ name: '', description: '', slotCount: 1, requiredSkillIds: [] }],
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [categoryList, skillList] = await Promise.all([api.listCategories(), api.listSkills()]);
        setCategories(categoryList);
        setSkills(skillList);
        setForm((prev) => ({ ...prev, categoryId: categoryList[0]?.id || '' }));
      } catch (err) {
        setError(api.errorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateRole = (index, patch) => {
    setForm((prev) => ({
      ...prev,
      roles: prev.roles.map((role, roleIndex) => roleIndex === index ? { ...role, ...patch } : role),
    }));
  };

  const removeRole = (index) => {
    setForm((prev) => ({ ...prev, roles: prev.roles.filter((_, roleIndex) => roleIndex !== index) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!user.profileComplete && user.role !== 'ADMIN') {
      navigate('/profile');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const created = await api.createProject({
        ...form,
        roles: form.roles.map((role) => ({
          name: role.name,
          description: role.description,
          slotCount: Number(role.slotCount),
          requiredSkillIds: role.requiredSkillIds,
        })),
      });
      navigate(`/projects/${created.id}`);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageFrame narrow><LoadingBlock /></PageFrame>;

  return (
    <PageFrame narrow>
      <HeaderBlock eyebrow="Post a project" title="Describe the team you need." text="Clear role slots make it easier for students to apply with confidence." />
      {!user.profileComplete && user.role !== 'ADMIN' && <Callout tone="danger">Complete your profile before posting a project.</Callout>}
      <form className="panel form-grid" onSubmit={submit}>
        {error && <Callout tone="danger">{error}</Callout>}
        <Field label="Project title" wide>
          <input className="input" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        </Field>
        <Field label="Domain">
          <select className="input" value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} required>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </Field>
        <Field label="Project description" wide>
          <textarea className="input textarea" rows={5} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
        </Field>
        <div className="wide">
          <div className="section-head">
            <h2>Needed roles</h2>
            <button type="button" className="secondary" onClick={() => setForm((prev) => ({ ...prev, roles: [...prev.roles, { name: '', description: '', slotCount: 1, requiredSkillIds: [] }] }))}>
              <Plus size={16} /> Add role
            </button>
          </div>
          <div className="role-editor-list">
            {form.roles.map((role, index) => (
              <div className="role-editor" key={index}>
                <div className="role-editor-head">
                  <strong>Role {index + 1}</strong>
                  {form.roles.length > 1 && <button type="button" className="icon-button danger" onClick={() => removeRole(index)}><Trash2 size={16} /></button>}
                </div>
                <Field label="Role name">
                  <input className="input" value={role.name} onChange={(event) => updateRole(index, { name: event.target.value })} required />
                </Field>
                <Field label="Slots">
                  <input className="input" type="number" min="1" value={role.slotCount} onChange={(event) => updateRole(index, { slotCount: event.target.value })} required />
                </Field>
                <Field label="Role description" wide>
                  <textarea className="input textarea" rows={3} value={role.description} onChange={(event) => updateRole(index, { description: event.target.value })} />
                </Field>
                <Field label="Required skills" wide>
                  <SkillPicker skills={skills} selected={role.requiredSkillIds} onChange={(requiredSkillIds) => updateRole(index, { requiredSkillIds })} />
                </Field>
              </div>
            ))}
          </div>
        </div>
        <button className="primary" disabled={busy || (!user.profileComplete && user.role !== 'ADMIN')}>{busy ? <Loader2 className="spin" size={17} /> : <Send size={17} />} Publish project</button>
      </form>
    </PageFrame>
  );
}