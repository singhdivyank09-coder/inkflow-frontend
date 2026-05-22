'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/authStore';
import api from '../../../lib/api';
import { Calendar, User, Heart, Trash2, CornerDownRight, MessageSquare, Send, Reply, ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface Post {
  _id: string;
  title: string;
  slug: string;
  content: string;
  coverImage?: string;
  author: {
    _id: string;
    username: string;
    avatar?: string;
    bio?: string;
  };
  tags: string[];
  likes: string[];
  createdAt: string;
}

interface Comment {
  _id: string;
  post: string;
  author: {
    _id: string;
    username: string;
    avatar?: string;
  };
  content: string;
  parentComment: string | null;
  createdAt: string;
}

export default function PostDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Forms state
  const [rootCommentText, setRootCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyCommentText, setReplyCommentText] = useState('');
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  const fetchPostDetails = async () => {
    try {
      const postRes = await api.get(`/posts/${slug}`);
      const activePost = postRes.data.post;
      setPost(activePost);
      setLikeCount(activePost.likes?.length || 0);
      setIsLiked(user ? activePost.likes?.includes(user._id) : false);

      const commentsRes = await api.get(`/posts/${activePost._id}/comments`);
      setComments(commentsRes.data.comments || []);
    } catch (err) {
      console.error('Failed to load article detail', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) {
      fetchPostDetails();
    }
  }, [slug, user]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!post) return;

    // Optimistic Update
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount((prev) => (newIsLiked ? prev + 1 : prev - 1));

    try {
      await api.post(`/posts/${post._id}/like`);
    } catch (err) {
      // Revert if error
      setIsLiked(!newIsLiked);
      setLikeCount((prev) => (!newIsLiked ? prev + 1 : prev - 1));
    }
  };

  const handleAddRootComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!rootCommentText.trim() || !post) return;

    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, {
        content: rootCommentText,
      });
      // Append comment
      setComments((prev) => [...prev, data.comment]);
      setRootCommentText('');
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  };

  const handleAddReplyComment = async (parentId: string) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!replyCommentText.trim() || !post) return;

    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, {
        content: replyCommentText,
        parentComment: parentId,
      });
      setComments((prev) => [...prev, data.comment]);
      setReplyCommentText('');
      setReplyToId(null);
    } catch (err) {
      console.error('Failed to reply comment', err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await api.delete(`/comments/${commentId}`);
      // Remove comment and all child comments (cascading cleanup in UI)
      setComments((prev) => {
        const idsToRemove = new Set([commentId]);
        const checkChildren = () => {
          let added = false;
          prev.forEach((c) => {
            if (c.parentComment && idsToRemove.has(c.parentComment) && !idsToRemove.has(c._id)) {
              idsToRemove.add(c._id);
              added = true;
            }
          });
          if (added) checkChildren();
        };
        checkChildren();
        return prev.filter((c) => !idsToRemove.has(c._id));
      });
    } catch (err) {
      console.error('Failed to delete comment', err);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    const confirm = window.confirm('Are you sure you want to delete this blog post?');
    if (!confirm) return;

    try {
      await api.delete(`/posts/${post._id}`);
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error('Failed to delete post', err);
    }
  };

  // Helper function to build dynamic comment trees
  const renderCommentNode = (comment: Comment, depth = 0) => {
    const isOwner = user && (user._id === comment.author._id || user._id === post?.author._id);
    const replies = comments.filter((c) => c.parentComment === comment._id);

    return (
      <div key={comment._id} className="mt-4 animate-fade-in">
        
        {/* Comment Bubble Layout */}
        <div className={`glass-panel rounded-xl p-4 ${depth > 0 ? 'border-l-2 border-l-indigo-500/50 ml-6 sm:ml-10' : ''}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-900/30 text-indigo-400 border border-indigo-500/20 text-xs font-bold uppercase">
                {comment.author.avatar ? (
                  <img src={comment.author.avatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
                ) : (
                  comment.author.username.charAt(0)
                )}
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-300">
                  @{comment.author.username}
                </span>
                <span className="ml-2 text-[10px] text-slate-500">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            {isOwner && (
              <button
                onClick={() => handleDeleteComment(comment._id)}
                className="rounded p-1 text-slate-500 transition-colors hover:bg-slate-900 hover:text-rose-400"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          <p className="mt-2 text-sm text-slate-300 leading-relaxed pl-1 whitespace-pre-line">
            {comment.content}
          </p>

          {/* Comment actions */}
          <div className="mt-3 flex items-center gap-4 text-xs font-semibold">
            {isAuthenticated && depth < 3 && ( // Cap nesting at 3 levels for aesthetic safety
              <button
                onClick={() => setReplyToId(replyToId === comment._id ? null : comment._id)}
                className="flex items-center gap-1 text-slate-400 transition-colors hover:text-indigo-400"
              >
                <Reply size={12} />
                <span>Reply</span>
              </button>
            )}
          </div>

          {/* Reply Form Trigger */}
          {replyToId === comment._id && (
            <div className="mt-3 flex gap-2 border-t border-[rgba(255,255,255,0.05)] pt-3">
              <input
                type="text"
                value={replyCommentText}
                onChange={(e) => setReplyCommentText(e.target.value)}
                placeholder={`Reply to @${comment.author.username}...`}
                className="glass-input flex-grow rounded-lg py-1.5 px-3 text-xs focus:outline-none"
              />
              <button
                onClick={() => handleAddReplyComment(comment._id)}
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
              >
                Send
              </button>
            </div>
          )}
        </div>

        {/* Render child comments recursively */}
        {replies.map((reply) => renderCommentNode(reply, depth + 1))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <BookOpen className="mx-auto text-indigo-400" size={48} />
        <h3 className="mt-4 text-lg font-bold">Article not found</h3>
        <p className="mt-2 text-sm text-slate-400">The post you are trying to view does not exist or has been deleted.</p>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300">
          <ArrowLeft size={16} />
          <span>Back to Feed</span>
        </Link>
      </div>
    );
  }

  const isPostAuthor = user && user._id === post.author._id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Back Button */}
      <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors mb-8">
        <ArrowLeft size={16} />
        <span>Back to Feed</span>
      </Link>

      {/* Main Article Section */}
      <article className="glass-panel overflow-hidden rounded-2xl p-6 sm:p-10">
        {/* Cover Image Container */}
        {post.coverImage && (
          <div className="relative mb-8 h-80 w-full overflow-hidden rounded-xl border border-[rgba(255,255,255,0.05)]">
            <img src={post.coverImage} alt={post.title} className="h-full w-full object-cover" />
          </div>
        )}

        {/* Metadata Details */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-indigo-400 text-[10px] font-bold">
              {post.author.avatar ? (
                <img src={post.author.avatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
              ) : (
                post.author.username.charAt(0).toUpperCase()
              )}
            </div>
            <span className="font-semibold text-slate-300">@{post.author.username}</span>
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={13} />
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </span>
          {isPostAuthor && (
            <div className="ml-auto flex items-center gap-2">
              <Link
                href={`/write?edit=${post._id}`}
                className="rounded-lg bg-indigo-600/10 border border-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all"
              >
                Edit
              </Link>
              <button
                onClick={handleDeletePost}
                className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Title */}
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl leading-tight">
          {post.title}
        </h1>

        {/* Tags */}
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags?.map((t) => (
            <span key={t} className="rounded-full bg-slate-900 border border-slate-800 px-3.5 py-1 text-xs font-semibold text-indigo-400 capitalize">
              {t}
            </span>
          ))}
        </div>

        {/* Content Body */}
        <div className="mt-10 border-t border-[rgba(255,255,255,0.05)] pt-10 text-slate-300 leading-relaxed text-base sm:text-lg whitespace-pre-line space-y-4">
          {post.content}
        </div>

        {/* Like System Action Bar */}
        <div className="mt-12 flex items-center justify-between border-t border-[rgba(255,255,255,0.05)] pt-6">
          <button
            onClick={handleLikeToggle}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
              isLiked
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20 scale-105'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Heart size={16} className={isLiked ? 'fill-white' : 'fill-transparent'} />
            <span>{isLiked ? 'Liked' : 'Like Post'}</span>
            <span className="ml-1 pl-2 border-l border-[rgba(255,255,255,0.2)]">{likeCount}</span>
          </button>
        </div>
      </article>

      {/* Comment Thread Section */}
      <section className="glass-panel mt-8 rounded-2xl p-6 sm:p-10">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
          <MessageSquare size={18} className="text-indigo-400" />
          <span>Comments ({comments.length})</span>
        </h2>

        {/* Write Root Comment Form */}
        {isAuthenticated ? (
          <form onSubmit={handleAddRootComment} className="flex gap-3 items-start">
            <div className="glass-input flex-grow rounded-xl overflow-hidden p-2 flex items-center">
              <textarea
                value={rootCommentText}
                onChange={(e) => setRootCommentText(e.target.value)}
                placeholder="Share your thoughts on this article..."
                rows={2}
                className="w-full resize-none bg-transparent border-none text-sm text-slate-200 focus:outline-none p-2"
              />
            </div>
            <button
              type="submit"
              className="accent-btn flex h-10 w-10 items-center justify-center rounded-xl text-white focus:outline-none"
            >
              <Send size={15} />
            </button>
          </form>
        ) : (
          <div className="rounded-xl bg-slate-900/50 border border-slate-800 p-4 text-center text-sm text-slate-400">
            Please{' '}
            <Link href="/login" className="font-semibold text-indigo-400 hover:underline">
              login
            </Link>{' '}
            or{' '}
            <Link href="/register" className="font-semibold text-indigo-400 hover:underline">
              register
            </Link>{' '}
            to participate in threaded conversations.
          </div>
        )}

        {/* Render Root Comments */}
        <div className="mt-8 space-y-6">
          {comments.filter((c) => c.parentComment === null).length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-6">
              No comments posted yet. Be the first to share your thoughts!
            </p>
          ) : (
            comments
              .filter((c) => c.parentComment === null)
              .map((c) => renderCommentNode(c))
          )}
        </div>
      </section>
    </div>
  );
}
