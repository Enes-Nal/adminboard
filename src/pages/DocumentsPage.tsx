import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { FileText, Upload, Trash2, ExternalLink } from 'lucide-react';
import { Button, Card, EmptyState, Select } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatBytes, formatDate } from '../lib/format';
import { DOCUMENT_BUCKET, supabase } from '../lib/supabase';

export const DocumentsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { documents, projects, profiles, uploadDocument, deleteDocument } = useWorkspace();
  const popup = usePopup();
  const reduceMotion = useReducedMotion();
  const uploadCardRef = React.useRef<HTMLDivElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [projectId, setProjectId] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile) {
      setError('Select a file first.');
      return;
    }
    setLoading(true);
    setError(null);
    const result = await uploadDocument(selectedFile, projectId || null);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSelectedFile(null);
    setProjectId('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleDeleteDocument(documentId: string) {
    const document = documents.find((entry) => entry.id === documentId);
    const confirmed = await popup.confirm({
      title: `Delete ${document?.name ?? 'this file'}?`,
      description: 'The file will be removed from storage and its document record will be deleted. This action cannot be undone.',
      confirmLabel: 'Delete file',
      cancelLabel: 'Keep file',
      tone: 'danger',
      eyebrow: 'Destructive action',
    });

    if (!confirmed) {
      return;
    }

    const result = await deleteDocument(documentId);
    if (result.error) {
      await popup.alert({
        title: 'File could not be deleted',
        description: result.error,
        confirmLabel: 'Close',
        tone: 'danger',
        eyebrow: 'Delete failed',
      });
    }
  }

  React.useEffect(() => {
    if (location.state?.quickAction !== 'upload-file') {
      return;
    }

    uploadCardRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => fileInputRef.current?.focus(), 150);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, reduceMotion]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Documents</p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card ref={uploadCardRef} className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-900">Uploaded files</h2>
            <span className="text-sm text-neutral-500">{documents.length} total</span>
          </div>
          {documents.length === 0 ? (
            <EmptyState title="No documents yet" description="Upload your first file to validate the storage integration." />
          ) : (
            <div className="space-y-3">
              {documents.map((document) => {
                const uploader = profiles.find((profile) => profile.id === document.uploader_id);
                const project = projects.find((entry) => entry.id === document.project_id);
                const { data } = supabase.storage.from(DOCUMENT_BUCKET).getPublicUrl(document.storage_path);
                return (
                  <div key={document.id} className="rounded-[1.6rem] border border-neutral-200 px-4 py-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-neutral-900">{document.name}</p>
                          <p className="mt-1 truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{project?.name ?? 'General upload'}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a className="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600" href={data.publicUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="h-4 w-4" />
                          Open
                        </a>
                        <Button variant="ghost" className="rounded-2xl" onClick={() => void handleDeleteDocument(document.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs uppercase tracking-[0.18em] text-neutral-400">
                      <span>{formatBytes(document.size_bytes)}</span>
                      <span>{formatDate(document.created_at)}</span>
                      <span>{uploader?.full_name ?? 'Unknown uploader'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">Upload file</h2>
              <p className="text-sm text-neutral-500">Saves to storage and creates a document record.</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleUpload}>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">File</span>
              <div className="input-field flex min-h-[56px] items-center justify-between gap-3 rounded-2xl">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  required
                  aria-describedby="selected-file-name"
                />
                <button
                  type="button"
                  className="shrink-0 rounded-xl bg-neutral-900 px-3 py-2 text-sm font-semibold text-white"
                  onClick={() => fileInputRef.current?.click()}
                  aria-describedby="selected-file-name"
                >
                  Choose file
                </button>
                <span id="selected-file-name" className="min-w-0 flex-1 truncate text-sm text-neutral-500" aria-live="polite">
                  {selectedFile?.name ?? 'No file chosen'}
                </span>
              </div>
            </label>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Project</span>
              <Select className="rounded-2xl" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
                <option value="">No project</option>
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </Select>
            </label>
            {error ? <p className="text-sm text-error-text">{error}</p> : null}
            <Button type="submit" variant="primary" className="w-full rounded-2xl py-3" isLoading={loading}>Upload to storage</Button>
          </form>
        </Card>
      </section>
    </div>
  );
};
