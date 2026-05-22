'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import { Search, Tag, Calendar, User, Heart, ArrowRight, BookOpen } from 'lucide-react';

interface Post {
  _id: string;
  title: string;
  slug: string;
  content: string;
  coverImage?: string;
  author: {
    username: string;
    avatar?: string;
  };
  tags: string[];
  likes: string[];
  createdAt: string;
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [tagsList, setTagsList] = useState<string[]>([]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params: any = { status: 'published' };
      if (selectedTag) params.tag = selectedTag;
      if (search) params.search = search;

      const { data } = await api.get('/posts', { params });
      setPosts(data.posts || []);

      // Extract unique tags for filtering if it's the initial load
      if (!selectedTag && !search) {
        const tags = new Set<string>();
        data.posts?.forEach((post: Post) => {
          post.tags?.forEach((t) => tags.add(t));
        });
        setTagsList(Array.from(tags).slice(0, 10));
      }
    } catch (err) {
      console.error('Failed to load posts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchPosts();
    }, 300); // Debounce search calls

    return () => clearTimeout(delayDebounceFn);
  }, [search, selectedTag]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero Header */}
      <div className="text-center md:py-8">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
          Share your ideas. <br className="hidden sm:inline" />
          Inspire the <span className="accent-text-gradient bg-gradient-to-r font-black">community</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          Welcome to InkFlow, a premium content platform engineered with cutting-edge full-stack technologies. Discover deep technical articles and join threaded discussions.
        </p>
      </div>

      {/* Interactive Controls Bar */}
      <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        
        {/* Search Bar */}
        <div className="relative max-w-md flex-grow">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search blog posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none"
          />
        </div>

        {/* Tag Filters Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTag(null)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              selectedTag === null
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            All Posts
          </button>
          {tagsList.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                selectedTag === tag
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Tag size={10} />
              <span>{tag}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Blog Cards Grid */}
      {loading ? (
        <div className="mt-16 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-panel mt-12 rounded-2xl p-12 text-center">
          <BookOpen className="mx-auto text-indigo-400" size={48} />
          <h3 className="mt-4 text-lg font-bold">No blog posts found</h3>
          <p className="mt-2 text-sm text-slate-400">
            {search || selectedTag
              ? 'Try modifying your search or tag filters to explore other contents.'
              : 'Be the first to publish a professional post on InkFlow! Click Write Post in the header.'}
          </p>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post._id} className="glass-panel flex flex-col overflow-hidden rounded-2xl">
              
              {/* Cover Image */}
              <div className="relative h-48 w-full bg-slate-900 border-b border-[rgba(255,255,255,0.05)]">
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-900/40 to-slate-900 text-indigo-400">
                    <BookOpen size={36} />
                    <span className="mt-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      InkFlow Article
                    </span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-grow flex-col p-6">
                
                {/* Meta details */}
                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <User size={12} />
                    <span>@{post.author.username}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </span>
                </div>

                {/* Title */}
                <Link href={`/post/${post.slug}`} className="mt-3 block group">
                  <h3 className="text-xl font-bold tracking-tight text-white group-hover:text-indigo-400 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                </Link>

                {/* Content Blurb snippet */}
                <p className="mt-3 text-sm text-slate-400 line-clamp-3">
                  {post.content.replace(/[#*`_]/g, '')}
                </p>

                {/* Bottom tags and actions */}
                <div className="mt-6 flex items-center justify-between border-t border-[rgba(255,255,255,0.05)] pt-4">
                  
                  {/* Tag Pill */}
                  <div className="flex gap-1.5">
                    {post.tags?.slice(0, 2).map((t) => (
                      <span key={t} className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-400 capitalize">
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Likes and Read Button */}
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Heart size={14} className="text-rose-500 fill-rose-500/10" />
                      <span>{post.likes?.length || 0}</span>
                    </span>
                    <Link
                      href={`/post/${post.slug}`}
                      className="flex items-center gap-1 text-xs font-semibold text-indigo-400 transition-colors hover:text-indigo-300"
                    >
                      <span>Read</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>

                </div>

              </div>

            </article>
          ))}
        </div>
      )}
    </div>
  );
}
