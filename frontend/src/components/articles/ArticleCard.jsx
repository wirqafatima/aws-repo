import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Clock, MoreVertical, Edit3, Trash2 } from 'lucide-react';

export const ArticleCard = ({
  article,
  showManageActions = false,
  onEdit,
  onDelete,
  onTagClick,
}) => {
  const {
    _id,
    title,
    slug,
    subtitle,
    coverImage,
    tags = [],
    author,
    readingTime = 1,
    likesCount = 0,
    commentsCount = 0,
    isLiked = false,
    status = 'published',
    createdAt,
  } = article;

  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const authorName = author?.name || 'Anonymous Writer';
  const authorAvatar =
    author?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0f172a&color=ffffff&bold=true`;

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Cover Image */}
      {coverImage && (
        <Link to={`/article/${slug || _id}`} className="block overflow-hidden aspect-[16/9] bg-slate-100">
          <img
            src={coverImage}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </Link>
      )}

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Author Header */}
          <div className="flex items-center justify-between mb-3.5">
            <Link
              to={author?._id ? `/author/${author._id}` : '#'}
              className="flex items-center space-x-2.5 group/author"
            >
              <img
                src={authorAvatar}
                alt={authorName}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
              />
              <span className="text-xs font-medium text-slate-700 group-hover/author:text-slate-900 transition-colors">
                {authorName}
              </span>
            </Link>

            <div className="flex items-center space-x-2">
              {status === 'draft' && (
                <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 rounded-md">
                  Draft
                </span>
              )}
              <span className="text-xs text-slate-400">{formattedDate}</span>
            </div>
          </div>

          {/* Article Title & Subtitle */}
          <Link to={`/article/${slug || _id}`} className="block group/title">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 leading-snug group-hover/title:text-blue-600 transition-colors line-clamp-2">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {subtitle}
              </p>
            )}
          </Link>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {tags.slice(0, 3).map((tag) => (
                <button
                  key={tag}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onTagClick) onTagClick(tag);
                  }}
                  className="text-xs px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-md transition-colors"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer meta / actions */}
        <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{readingTime} min read</span>
            </span>

            <span className="flex items-center space-x-1">
              <Heart
                className={`w-3.5 h-3.5 ${
                  isLiked ? 'fill-red-500 text-red-500' : 'text-slate-400'
                }`}
              />
              <span>{likesCount}</span>
            </span>

            <span className="flex items-center space-x-1">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>{commentsCount}</span>
            </span>
          </div>

          {showManageActions && (
            <div className="flex items-center space-x-2">
              <button
                onClick={onEdit}
                className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit story"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={onDelete}
                className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete story"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

