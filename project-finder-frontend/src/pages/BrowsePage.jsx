import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, Filter, Search } from 'lucide-react';
import * as api from '../api';
import PageFrame from '../components/ui/PageFrame';
import { Metric } from '../components/ui/Metric';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import EmptyState from '../components/ui/EmptyState';
import ProjectCard from '../components/project/ProjectCard';

export default function BrowsePage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', categoryId: 'ALL' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projectList, categoryList] = await Promise.all([
        api.listProjects(filters),
        api.listCategories(),
      ]);
      setProjects(projectList);
      setCategories(categoryList);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const openSlotCount = projects.reduce((total, project) => {
    return total + (project.requiredRoles || []).reduce((sum, role) => sum + Number(role.openSlots || 0), 0);
  }, 0);

  return (
    <PageFrame>
      <section className="browse-hero">
        <div>
          <p className="eyebrow">Open student teams</p>
          <h1>Find the right project before the semester gets loud.</h1>
          <p>
            Browse teams by domain, compare open roles, and jump into work that can become a real portfolio piece.
          </p>
        </div>
        <div className="hero-metrics">
          <Metric label="Open projects" value={projects.length} />
          <Metric label="Available slots" value={openSlotCount} />
          <Metric label="Domains" value={categories.length} />
        </div>
      </section>

      <section className="toolbar">
        <label className="searchbox">
          <Search size={18} />
          <input
            value={filters.keyword}
            onChange={(event) => setFilters((prev) => ({ ...prev, keyword: event.target.value }))}
            placeholder="Search project title or description"
          />
        </label>
        <label className="selectbox">
          <Filter size={17} />
          <select
            value={filters.categoryId}
            onChange={(event) => setFilters((prev) => ({ ...prev, categoryId: event.target.value }))}
          >
            <option value="ALL">All domains</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <ChevronDown size={16} />
        </label>
      </section>

      {error && <Callout tone="danger">{error}</Callout>}
      {loading ? <LoadingBlock /> : (
        projects.length === 0 ? (
          <EmptyState icon={Search} title="No projects found" text="Try a different keyword or domain." />
        ) : (
          <div className="project-grid">
            {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        )
      )}
    </PageFrame>
  );
}
