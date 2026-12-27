import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  GripVertical,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import ProjectFormModal from '@/components/admin/ProjectFormModal';
import ProjectPreviewModal from '@/components/projects/ProjectPreviewModal';
import SmartProjectImage from '@/components/projects/SmartProjectImage';
import { PROJECT_CATEGORIES, validateAndNormalizeProjectUrl } from '@/lib/projectUrl';
import {
  deleteProject,
  reorderProjects,
  subscribeAdminProjects,
  toggleProjectFeatured,
  toggleProjectPublished,
  type ShowcaseProject,
} from '@/lib/projectsService';

type StatusFilter = 'all' | 'published' | 'draft';

export default function ProjectsManager() {
  const [projects, setProjects] = useState<ShowcaseProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ShowcaseProject | null>(null);
  const [previewProject, setPreviewProject] = useState<ShowcaseProject | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsubscribe = subscribeAdminProjects(
      (items) => {
        setProjects(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load projects from Firestore.');
        setLoading(false);
      }
    );
    return () => {
      unsubscribe();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? '' : curr));
      noticeTimerRef.current = null;
    }, 3500);
  };

  const kpis = useMemo(() => {
    const published = projects.filter((p) => p.published).length;
    const drafts = projects.length - published;
    const featured = projects.filter((p) => p.featured).length;
    return {
      total: projects.length,
      published,
      drafts,
      featured,
    };
  }, [projects]);

  const categories = useMemo(() => {
    const set = new Set<string>(PROJECT_CATEGORIES);
    for (const project of projects) {
      if (project.category.trim()) set.add(project.category.trim());
    }
    return ['All', ...Array.from(set)];
  }, [projects]);

  const isFiltered =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || categoryFilter !== 'All';

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter === 'published' && !project.published) return false;
      if (statusFilter === 'draft' && project.published) return false;
      if (categoryFilter !== 'All' && project.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.url.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, statusFilter, categoryFilter]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEditModal = (project: ShowcaseProject) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const handleTogglePublished = async (project: ShowcaseProject) => {
    setError('');
    setBusyId(project.id);
    try {
      await toggleProjectPublished(project);
      flashNotice(
        project.published
          ? `"${project.title}" moved to Drafts.`
          : `"${project.title}" is now Published on /projects.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update publish status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (project: ShowcaseProject) => {
    setError('');
    setBusyId(project.id);
    try {
      await toggleProjectFeatured(project);
      flashNotice(
        project.featured
          ? `Removed Featured highlight from "${project.title}".`
          : `Marked "${project.title}" as Featured.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: ShowcaseProject) => {
    setError('');
    setBusyId(project.id);
    try {
      await deleteProject(project);
      setConfirmDeleteId(null);
      flashNotice(`Deleted "${project.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setBusyId(null);
    }
  };

  const commitOrderChange = async (reordered: ShowcaseProject[]) => {
    setError('');
    setReordering(true);
    try {
      await reorderProjects(reordered);
      flashNotice('Updated showcase display order.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save display order.');
    } finally {
      setReordering(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (isFiltered || reordering) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    await commitOrderChange(copy);
  };

  const handleDropOnRow = async (targetId: string) => {
    if (isFiltered || reordering || !draggingId || draggingId === targetId) {
      setDraggingId(null);
      return;
    }
    const fromIndex = projects.findIndex((p) => p.id === draggingId);
    const toIndex = projects.findIndex((p) => p.id === targetId);
    setDraggingId(null);
    if (fromIndex === -1 || toIndex === -1) return;

    const copy = [...projects];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    await commitOrderChange(copy);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            Projects{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              management
            </span>
          </h1>
          <p className="text-sm text-body mt-2 max-w-2xl">
            Add unlimited client builds, verify automatic live previews across desktop and mobile, and reorder your public{' '}
            <Link to="/projects" target="_blank" rel="noopener noreferrer" className="font-bold text-[#0284C7] hover:underline">
              /projects
            </Link>{' '}
            showcase anytime — new projects always appear at the top by default.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/projects"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0284C7] text-heading text-xs sm:text-sm font-bold transition-colors min-h-[44px]"
          >
            <span>View Public Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold shadow-xs hover:-translate-y-0.5 transition-all cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4 text-[#075985]" aria-hidden="true" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* 4-Tone Bento KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <div className="bento-tile bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] border-[#0284C7]/25 p-5 text-white flex flex-col justify-between min-h-[124px]">
          <span className="text-xs font-bold text-sky-100">Total Projects</span>
          <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-[#CEFB3D] leading-[0.88] mt-3">
            {kpis.total}
          </div>
        </div>

        <div className="bento-tile bg-white border-slate-200/90 p-5 text-heading flex flex-col justify-between min-h-[124px]">
          <span className="text-xs font-bold text-slate-500">Published Projects</span>
          <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-heading leading-[0.88] mt-3">
            {kpis.published}
          </div>
        </div>

        <div className="bento-tile bg-[#CEFB3D] border-lime-400 p-5 text-heading flex flex-col justify-between min-h-[124px]">
          <span className="text-xs font-bold text-heading/75">Featured Projects</span>
          <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-heading leading-[0.88] mt-3">
            {kpis.featured}
          </div>
        </div>

        <div className="bento-tile bg-[#075985] border-[#075985] p-5 text-white flex flex-col justify-between min-h-[124px]">
          <span className="text-xs font-bold text-sky-100/85">Draft Projects</span>
          <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-[#CEFB3D] leading-[0.88] mt-3">
            {kpis.drafts}
          </div>
        </div>
      </div>

      {/* Notifications / Errors */}
      {notice && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by title, URL, or description..."
              aria-label="Search projects"
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-[#F4F9FD] focus:bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[44px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div role="group" aria-label="Filter by publish status" className="inline-flex p-1 rounded-full bg-[#F4F9FD] border border-slate-200">
              {(
                [
                  { id: 'all', label: `All (${kpis.total})` },
                  { id: 'published', label: `Published (${kpis.published})` },
                  { id: 'draft', label: `Drafts (${kpis.drafts})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer min-h-[34px] ${
                    statusFilter === tab.id
                      ? 'bg-[#0284C7] text-white'
                      : 'text-slate-600 hover:text-heading'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 rounded-full border border-slate-200 bg-[#F4F9FD] text-xs font-bold text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[42px]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isFiltered && projects.length > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/75 text-xs text-slate-500">
            <span>Clear search &amp; filters to drag or reorder project display positions.</span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setCategoryFilter('All');
              }}
              className="font-bold text-[#0284C7] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Loading / Empty / Data Views */}
      {loading ? (
        <div className="py-16 bg-white rounded-3xl border border-slate-200/90 flex items-center justify-center text-body text-sm">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" aria-hidden="true" />
          Loading showcase projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-10 sm:p-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mx-auto mb-3">
            <FolderKanban className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
            {projects.length === 0 ? 'No Projects Added Yet' : 'No Matching Projects'}
          </h2>
          <p className="text-sm text-body mt-1.5 max-w-md mx-auto">
            {projects.length === 0
              ? 'Add your first client website or platform build to preview it live and publish to /projects.'
              : 'No projects matched your current search or filter selection.'}
          </p>
          {projects.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-sm font-extrabold transition-colors cursor-pointer min-h-[44px]"
            >
              <Plus className="w-4 h-4 text-[#075985]" aria-hidden="true" />
              <span>Add First Project</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View (lg+) */}
          <div className="hidden lg:block bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F9FD] border-b border-slate-200/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 pl-5 pr-3 w-28">Order</th>
                    <th className="py-3.5 px-3">Project Name</th>
                    <th className="py-3.5 px-3 w-44">Category</th>
                    <th className="py-3.5 px-3 w-36">Status</th>
                    <th className="py-3.5 px-3 w-32">Featured</th>
                    <th className="py-3.5 pl-3 pr-5 text-right w-72">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/75 text-sm">
                  {filteredProjects.map((project, index) => {
                    const urlInfo = validateAndNormalizeProjectUrl(project.url);
                    const safeHref = urlInfo.valid ? urlInfo.normalizedUrl : '#';
                    const isBusy = busyId === project.id;
                    const isConfirmingDelete = confirmDeleteId === project.id;

                    return (
                      <tr
                        key={project.id}
                        draggable={!isFiltered && !reordering}
                        onDragStart={() => setDraggingId(project.id)}
                        onDragOver={(e) => {
                          if (!isFiltered) e.preventDefault();
                        }}
                        onDrop={() => void handleDropOnRow(project.id)}
                        onDragEnd={() => setDraggingId(null)}
                        className={`transition-colors ${
                          draggingId === project.id
                            ? 'bg-[#E0F2FE]/50'
                            : 'hover:bg-[#F4F9FD]/65'
                        }`}
                      >
                        {/* Order & Reorder Controls */}
                        <td className="py-4 pl-5 pr-3 align-middle">
                          <div className="flex items-center gap-1.5">
                            <span
                              title={isFiltered ? 'Clear filters to reorder' : 'Drag row to reorder'}
                              className={`p-1 rounded-lg ${
                                isFiltered
                                  ? 'text-slate-300 cursor-not-allowed'
                                  : 'text-slate-400 hover:text-[#0284C7] cursor-grab active:cursor-grabbing'
                              }`}
                            >
                              <GripVertical className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-bold text-slate-500 tabular-nums w-5 text-center">
                              {index + 1}
                            </span>
                            <div className="flex flex-col gap-0.5">
                              <button
                                type="button"
                                disabled={isFiltered || reordering || index === 0}
                                onClick={() => void handleMove(index, -1)}
                                aria-label={`Move ${project.title} up`}
                                className="p-0.5 rounded text-slate-400 hover:text-[#0284C7] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={isFiltered || reordering || index === filteredProjects.length - 1}
                                onClick={() => void handleMove(index, 1)}
                                aria-label={`Move ${project.title} down`}
                                className="p-0.5 rounded text-slate-400 hover:text-[#0284C7] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* Project Name + Thumbnail + URL */}
                        <td className="py-4 px-3 align-middle">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-16 h-11 rounded-xl border border-slate-200 bg-[#F4F9FD] overflow-hidden shrink-0 flex items-center justify-center">
                              {project.thumbnail ? (
                                <SmartProjectImage
                                  src={project.thumbnail}
                                  alt={project.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <FolderKanban className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-heading truncate max-w-[260px]">
                                {project.title}
                              </p>
                              {urlInfo.valid ? (
                                <a
                                  href={safeHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#0284C7] hover:underline truncate max-w-[260px]"
                                >
                                  <span className="truncate">{urlInfo.hostname}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                </a>
                              ) : (
                                <span className="text-xs text-slate-500">{project.url}</span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-3 align-middle">
                          <span className="text-xs font-bold text-slate-700">{project.category}</span>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-3 align-middle">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleTogglePublished(project)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                              project.published
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {project.published ? (
                              <>
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Published</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Draft</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Featured */}
                        <td className="py-4 px-3 align-middle">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleFeatured(project)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                              project.featured
                                ? 'bg-[#CEFB3D] text-heading border border-lime-400'
                                : 'bg-white border border-slate-200 text-slate-500 hover:border-[#0284C7]'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                            <span>{project.featured ? 'Featured' : 'Standard'}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-4 pl-3 pr-5 align-middle text-right">
                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(project)}
                                className="px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-body cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewProject(project)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] text-heading text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(project)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] text-heading text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(project.id)}
                                aria-label={`Delete ${project.title}`}
                                className="p-2 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Touch-Friendly Cards (< lg) */}
          <div className="lg:hidden space-y-4">
            {filteredProjects.map((project, index) => {
              const urlInfo = validateAndNormalizeProjectUrl(project.url);
              const safeHref = urlInfo.valid ? urlInfo.normalizedUrl : '#';
              const isBusy = busyId === project.id;
              const isConfirmingDelete = confirmDeleteId === project.id;

              return (
                <article
                  key={project.id}
                  className="bg-white rounded-3xl border border-slate-200/90 p-4 space-y-3.5 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-20 h-14 rounded-2xl border border-slate-200 bg-[#F4F9FD] overflow-hidden shrink-0 flex items-center justify-center">
                      {project.thumbnail ? (
                        <SmartProjectImage
                          src={project.thumbnail}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FolderKanban className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#0284C7]">
                        <span className="tabular-nums text-slate-400">#{index + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                      </div>
                      <h3 className="font-krisha text-xl text-heading tracking-wide truncate mt-0.5">
                        {project.title}
                      </h3>
                      {urlInfo.valid && (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline truncate max-w-full"
                        >
                          <span className="truncate">{urlInfo.hostname}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-body line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Status + Featured + Order Quick Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/75">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleTogglePublished(project)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold min-h-[38px] cursor-pointer ${
                          project.published
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {project.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{project.published ? 'Published' : 'Draft'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleFeatured(project)}
                        className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold min-h-[38px] cursor-pointer ${
                          project.featured
                            ? 'bg-[#CEFB3D] text-heading border border-lime-400'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>{project.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isFiltered || reordering || index === 0}
                        onClick={() => void handleMove(index, -1)}
                        aria-label={`Move ${project.title} up`}
                        className="w-9 h-9 rounded-full border border-slate-200 inline-flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isFiltered || reordering || index === filteredProjects.length - 1}
                        onClick={() => void handleMove(index, 1)}
                        aria-label={`Move ${project.title} down`}
                        className="w-9 h-9 rounded-full border border-slate-200 inline-flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Action Row */}
                  {isConfirmingDelete ? (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/75">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(project)}
                        className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-xs font-bold min-h-[44px] cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-body min-h-[44px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/75">
                      <button
                        type="button"
                        onClick={() => setPreviewProject(project)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#F4F9FD] border border-slate-200 text-heading text-xs font-bold min-h-[44px] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#0284C7] text-white text-xs font-bold min-h-[44px] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        aria-label={`Delete ${project.title}`}
                        className="w-11 h-11 rounded-full bg-red-50 text-red-600 inline-flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      <ProjectFormModal
        isOpen={formOpen}
        project={editingProject}
        nextDisplayOrder={0}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
        }}
        onSaved={flashNotice}
      />

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
