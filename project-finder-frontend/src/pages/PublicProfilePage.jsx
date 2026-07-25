import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Github, Link2 as LinkIcon, Mail, Pencil, User } from 'lucide-react';
import * as api from '../api';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils';
import PageFrame from '../components/ui/PageFrame';
import LoadingBlock from '../components/ui/LoadingBlock';
import Callout from '../components/ui/Callout';

export default function PublicProfilePage({ isOwnProfile = false }) {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const targetId = isOwnProfile ? user?.id : userId;

  const load = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getUserProfile(targetId);
      setProfile(data);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  useEffect(() => {
    load();
  }, [load]);

  // Determine if the current viewer is the profile owner
  const isOwner = isOwnProfile || (user && String(user.id) === String(userId));

  // If the owner hasn't set up their profile yet, redirect to edit page
  useEffect(() => {
    if (isOwnProfile && profile && !profile.profileComplete && user?.role !== 'ADMIN') {
      navigate('/profile/edit', { replace: true });
    }
  }, [isOwnProfile, profile, navigate]);

  if (loading) return <PageFrame><LoadingBlock /></PageFrame>;

  if (error) {
    return (
      <PageFrame>
        <Callout tone="danger">{error}</Callout>
      </PageFrame>
    );
  }

  if (!profile) return null;

  return (
    <PageFrame>
      {!isOwnProfile && (
        <button className="back-link ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
      )}

      <section className="profile-layout">
        <div className="panel profile-header-panel">
          <div className="profile-hero" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '1.5rem' }}>{initials(profile.name)}</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{profile.name}</h1>
              <span className="subtitle" style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>{profile.college || 'College not provided'} • {profile.yearOfStudy || 'Year not provided'}</span>
            </div>
            {isOwner && (
              <Link to="/profile/edit" className="primary profile-edit-btn">
                <Pencil size={16} /> Edit Profile
              </Link>
            )}
          </div>
          
          <div className="profile-bio-box">
            <h3 style={{ marginBottom: '0.5rem' }}>Bio</h3>
            <p style={{ lineHeight: 1.6 }}>{profile.bio || 'This user has not written a bio yet.'}</p>
          </div>
        </div>

        <div className="profile-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="panel">
            <h3 style={{ marginBottom: '1rem' }}>Links</h3>
            <div className="link-stack" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="social-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--ink)' }}>
                  <Mail size={18} /> {profile.email}
                </a>
              )}
              {profile.githubUrl ? (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="social-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--ink)' }}>
                  <Github size={18} /> GitHub Profile
                </a>
              ) : (
                <span className="social-link muted" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--ink-muted)' }}><Github size={18} /> No GitHub link</span>
              )}
              {profile.linkedinUrl ? (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="social-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--ink)' }}>
                  <LinkIcon size={18} /> LinkedIn Profile
                </a>
              ) : (
                <span className="social-link muted" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--ink-muted)' }}><LinkIcon size={18} /> No LinkedIn link</span>
              )}
            </div>
          </div>

          <div className="panel">
            <h3 style={{ marginBottom: '1rem' }}>Skills</h3>
            {profile.skills?.length > 0 ? (
              <div className="chip-row">
                {profile.skills.map((skill) => (
                  <span className="skill-chip" key={skill}>{skill}</span>
                ))}
              </div>
            ) : (
              <p className="muted pad" style={{ color: 'var(--ink-muted)' }}>No skills added yet.</p>
            )}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
