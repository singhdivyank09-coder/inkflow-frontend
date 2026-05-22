'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import api from '../../lib/api';
import { PenSquare, Eye, Save, Send, AlertCircle, ArrowLeft, Image, Tag, FileText } from 'lucide-react';
import Link from 'next/link';

export default function WritePostPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const { isAuthenticated, user, loading } = useAuthStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [fetchingPost, setFetchingPost] = useState(false);

  // Authenticate gate
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  // Load post details for editing if editId is provided
  useEffect(() => {
    const fetchPostToEdit = async () => {
      if (!editId) return;
      setFetchingPost(true);
      try {
        const { data } = await api.get(`/posts`);
        // Find post by ID from full list or fetch directly if endpoint exists
        const postsList = data.posts || [];
        const postToEdit = postsList.find((p: any) => p._id === editId);
        
        if (postToEdit) {
          if (user && postToEdit.author._id.toString() !== user._id.toString()) {
            router.push('/');
            return;
          }
          setTitle(postToEdit.title);
          setContent(postToEdit.content);
          setCoverImage(postToEdit.coverImage || '');
          setTags(postToEdit.tags?.join(', ') || '');
          setStatus(postToEdit.status || 'draft');
        } else {
          setLocalError('Unable to retrieve article for editing.');
        }
      } catch (err) {
        console.error('Failed to load post for editing', err);
      } finally {
        setFetchingPost(false);
      }
    };

    if (editId && user) {
      fetchPostToEdit();
    }
  }, [editId, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setLocalError('Please fill out both the title and body content');
      return;
    }

    setLocalError(null);
    setSubmitting(true);

    const tagsArray = tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    try {
      const payload = {
        title,
        content,
        coverImage,
        tags: tagsArray,
        status,
      };

      if (editId) {
        await api.put(`/posts/${editId}`, payload);
      } else {
        await api.post('/posts', payload);
      }

      router.push('/');
      router.refresh();
    } catch (err: any) {
      setLocalError(err.message || 'Saving blog post failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || fetchingPost) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Back Button */}
      <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors mb-8">
        <ArrowLeft size={16} />
        <span>Back to Feed</span>
      </Link>

      <div className="animate-fade-in">
        {/* Title Heading */}
        <h2 className="text-3xl font-extrabold tracking-tight">
          {editId ? 'Edit Article' : 'Compose New Article'}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Share your programming insights, research notes, and tutorials with the InkFlow community.
        </p>

        {/* Input Form Panel */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {localError && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
              <AlertCircle size={16} />
              <span>{localError}</span>
            </div>
          )}

          {/* Title and Cover Image */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Article Title
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <FileText size={16} />
                </div>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Power of decoupled architecture..."
                  className="glass-input w-full rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="coverImage" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cover Image URL
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Image size={16} />
                </div>
                <input
                  id="coverImage"
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="glass-input w-full rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Tags and Status settings */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="tags" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Tags (comma separated)
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Tag size={16} />
                </div>
                <input
                  id="tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="node, nextjs, databases, security"
                  className="glass-input w-full rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="status" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Publishing Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                className="glass-input w-full mt-2 rounded-lg py-2.5 px-4 text-sm focus:outline-none bg-[#0c0d14]"
              >
                <option value="draft">Save as Draft (Private)</option>
                <option value="published">Publish (Public to Feed)</option>
              </select>
            </div>
          </div>

          {/* Editor and Preview Split Panel */}
          <div>
            <div className="flex border-b border-[rgba(255,255,255,0.06)]">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-all ${
                  activeTab === 'edit'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <PenSquare size={15} />
                <span>Write Markdown</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-all ${
                  activeTab === 'preview'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Eye size={15} />
                <span>Live Preview</span>
              </button>
            </div>

            <div className="glass-panel mt-4 rounded-xl overflow-hidden min-h-[300px]">
              {activeTab === 'edit' ? (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="### Design Patterns&#10;Write your article markdown contents here..."
                  rows={14}
                  required
                  className="w-full bg-transparent border-none text-slate-300 text-sm focus:outline-none p-6 resize-y font-mono leading-relaxed"
                />
              ) : (
                <div className="p-6 text-slate-300 leading-relaxed font-sans prose prose-invert max-w-none whitespace-pre-line">
                  {content.trim().length === 0 ? (
                    <p className="text-slate-500 italic">No content typed yet. Switch to write tab and compose.</p>
                  ) : (
                    content
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Button trigger */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[rgba(255,255,255,0.05)]">
            <Link
              href="/"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="accent-btn flex items-center justify-center gap-2 rounded-lg px-6 py-2 text-sm font-semibold text-white focus:outline-none disabled:opacity-50"
            >
              {submitting ? (
                <span>Saving...</span>
              ) : (
                <>
                  {status === 'published' ? <Send size={15} /> : <Save size={15} />}
                  <span>{editId ? 'Save Edits' : status === 'published' ? 'Publish Now' : 'Save as Draft'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
