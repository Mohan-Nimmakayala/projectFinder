import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import * as api from '../api';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import HeaderBlock from '../components/ui/HeaderBlock';
import Field from '../components/ui/Field';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import SkillPicker from '../components/forms/SkillPicker';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    collegeName: user?.college || '',
    yearOfStudy: user?.yearOfStudy || '',
    bio: user?.bio || '',
    githubUrl: user?.githubUrl || '',
    linkedinUrl: user?.linkedinUrl || '',
    skillIds: [],
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const skillList = await api.listSkills();
        setSkills(skillList);
        const selectedNames = new Set(user?.skills || []);
        setForm((prev) => ({
          ...prev,
          skillIds: skillList.filter((skill) => selectedNames.has(skill.name)).map((skill) => skill.id),
        }));
      } catch (err) {
        setError(api.errorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.saveProfile(form);
      await refreshUser();
      navigate('/profile');
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageFrame narrow><LoadingBlock /></PageFrame>;

  return (
    <PageFrame narrow>
      <Link to="/profile" className="back-link ghost" style={{ marginBottom: '1rem', display: 'inline-flex' }}><ArrowLeft size={16} /> Back to Profile</Link>
      <HeaderBlock eyebrow="Edit profile" title="Make your skills easy to trust." text="Your profile unlocks posting projects and applying to roles." />
      <form className="panel form-grid" onSubmit={submit}>
        {error && <Callout tone="danger">{error}</Callout>}
        <Field label="College">
          <input className="input" value={form.collegeName} onChange={(event) => setForm({ ...form, collegeName: event.target.value })} required />
        </Field>
        <Field label="Year of study">
          <select className="input" value={form.yearOfStudy} onChange={(event) => setForm({ ...form, yearOfStudy: event.target.value })} required>
            <option value="">Select year</option>
            {['1st', '2nd', '3rd', '4th', 'Alumni'].map((year) => <option key={year}>{year}</option>)}
          </select>
        </Field>
        <Field label="Bio" wide>
          <textarea className="input textarea" rows={4} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} required />
        </Field>
        <Field label="GitHub URL">
          <input className="input" value={form.githubUrl} onChange={(event) => setForm({ ...form, githubUrl: event.target.value })} />
        </Field>
        <Field label="LinkedIn URL">
          <input className="input" value={form.linkedinUrl} onChange={(event) => setForm({ ...form, linkedinUrl: event.target.value })} />
        </Field>
        <Field label="Skills" wide>
          <SkillPicker skills={skills} selected={form.skillIds} onChange={(skillIds) => setForm({ ...form, skillIds })} />
        </Field>
        <button className="primary" disabled={busy}>{busy ? <Loader2 className="spin" size={17} /> : <Check size={17} />} Save profile</button>
      </form>
    </PageFrame>
  );
}
