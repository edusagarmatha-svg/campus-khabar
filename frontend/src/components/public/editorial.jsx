/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export const CATEGORY_IMAGES = {
  news: '/img/home/cat-news.jpg',
  articles: '/img/home/cat-articles.jpg',
  notices: '/img/home/cat-notices.jpg',
  announcements: '/img/home/cat-announcements.jpg',
};

export const CATEGORY_NAMES = {
  news: 'News',
  articles: 'Articles',
  notices: 'Notices',
  announcements: 'Announcements',
};

export const TYPE_TO_SLUG = {
  news: 'news',
  article: 'articles',
  notice: 'notices',
  announcement: 'announcements',
};

export const SLUG_TO_TYPE = {
  news: 'news',
  articles: 'article',
  notices: 'notice',
  announcements: 'announcement',
};

export function formatDate(value, options) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString('en-GB', options || { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export function dateParts(value) {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) {
    return { day: '—', month: '', year: '' };
  }
  return {
    day: d.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: d.toLocaleDateString('en-GB', { month: 'short' }),
    year: String(d.getFullYear()),
  };
}

export function plainText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(plainText).join(' ');
  if (node.text) return node.text;
  return plainText(node.content);
}

export function readingTime(content) {
  const words = plainText(content).trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export function postLocation(post) {
  if (!post) return '';
  const parts = [post.place, post.district]
    .map((v) => (v ? String(v).trim() : ''))
    .filter(Boolean);
  return parts.filter((v, i) => parts.indexOf(v) === i).join(', ');
}

export function postCover(post, slug) {
  if (post?.cover_image?.file_url) return post.cover_image.file_url;
  return CATEGORY_IMAGES[slug] || CATEGORY_IMAGES.news;
}

export function coverAlt(post) {
  return post?.cover_image?.alt_text || post?.title || '';
}

export function ArrowRight({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

export function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function ShareIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

export function PrintIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9V3h12v6" />
      <rect x="3" y="9" width="18" height="8" rx="2" />
      <path d="M6 14h12v7H6z" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

export function Breadcrumbs({ items, tone }) {
  if (!items?.length) return null;
  return (
    <nav className={`crumbs${tone === 'dark' ? ' crumbs--dark' : ''}`} aria-label="Breadcrumb">
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`}>
              {item.to && !last ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CategoryPagination({ page, totalPages, onChange, className = '' }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav className={`cat-pagination ${className}`.trim()} aria-label="Pagination">
      <button type="button" onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1}>
        Previous
      </button>
      <span>
        Page <strong>{page}</strong> of {totalPages}
      </span>
      <button type="button" onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>
        Next
      </button>
    </nav>
  );
}

export function ReadingProgress({ tone = 'red' }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      setProgress(next);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className={`reading-progress reading-progress--${tone}`} aria-hidden="true">
      <span style={{ width: `${progress}%` }} />
    </div>
  );
}

function fallbackCopy(text) {
  const el = document.createElement('textarea');
  el.value = text;
  el.setAttribute('readonly', '');
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  try {
    document.execCommand('copy');
  } catch {
    /* no-op */
  }
  document.body.removeChild(el);
}

export function ShareActions({ print = false, tone }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        fallbackCopy(url);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      fallbackCopy(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className={`detail-share${tone === 'light' ? ' detail-share--light' : ''}`}>
      <button type="button" onClick={copy}>
        <ShareIcon />
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      {print && (
        <button type="button" onClick={() => window.print()}>
          <PrintIcon />
          Print
        </button>
      )}
    </div>
  );
}

export function AttachmentsSection({ attachments }) {
  if (!Array.isArray(attachments) || attachments.length === 0) return null;
  return (
    <section className="detail-attachments" aria-labelledby="attachments-heading">
      <h2 id="attachments-heading">Attachments</h2>
      <div className="detail-attachment-grid">
        {attachments.map((m) => (
          <div key={m.id} className="detail-attachment">
            {m.media_type === 'video' ? (
              <>
                <video src={m.file_url} controls preload="metadata" playsInline />
                {m.file_name && <span>{m.file_name}</span>}
              </>
            ) : (
              <a href={m.file_url} target="_blank" rel="noopener noreferrer">
                <span className="detail-attachment-icon"><DownloadIcon /></span>
                <span className="detail-attachment-text">
                  <strong>{m.file_name || 'Download file'}</strong>
                  <span>Open attachment</span>
                </span>
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function RelatedPosts({ posts, category, title = 'Keep reading', className = '' }) {
  if (!posts?.length) return null;
  const slug = category?.slug;
  return (
    <section className={`detail-related ${className}`.trim()} aria-label={title}>
      <div className="container">
        <div className="detail-related-head">
          <div>
            <span className="detail-related-eyebrow">More from {category?.name || 'Campus Kabar'}</span>
            <h2>{title}</h2>
          </div>
          {slug && (
            <Link to={`/category/${slug}`} className="detail-related-all">
              View all <ArrowRight />
            </Link>
          )}
        </div>
        <div className="detail-related-grid">
          {posts.map((post) => (
            <Link key={post.id} to={`/posts/${post.slug}`} className="detail-related-card">
              <span className="detail-related-media">
                <img src={postCover(post, slug)} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="detail-related-body">
                <span className="detail-related-kicker">{category?.name || 'Story'}</span>
                <span className="detail-related-title">{post.title}</span>
                <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
