import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { ArticleCard } from '../components/articles/ArticleCard';
import { ArticleCardSkeleton } from '../components/common/LoadingSpinner';
import { ArrowLeft, BookOpen, Calendar } from 'lucide-react';

export const AuthorProfilePage = () => {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthor = async () => {
      setLoading(true);
      try {
        const res = await authApi.getAuthorProfile(id);
        if (res?.author) {
          setAuthor(res.author);
          setArticles(res.articles || []);
        }
      } catch (err) {
        console.error('Failed to load author profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuthor();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <ArticleCardSkeleton key={n} />
          ))}
        </div>
      </div>
    );
  }

  if (!author) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-slate-900 mb-3">Author Not Found</h2>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>
      </div>
    );
  }

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    author.name || 'Author'
  )}&background=0f172a&color=ffffff&bold=true`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Author Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10 mb-12 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <img
            src={author.avatar || defaultAvatar}
            alt={author.name}
            className="w-24 h-24 rounded-full object-cover ring-2 ring-slate-100 shadow-sm"
          />
          <div>
            <h1 className="font-serif text-3xl font-bold text-slate-900">{author.name}</h1>
            {author.bio && (
              <p className="mt-2 text-base text-slate-600 max-w-2xl leading-relaxed">
                {author.bio}
              </p>
            )}
            <div className="mt-4 flex items-center space-x-4 text-xs text-slate-500">
              <span className="flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">{author.publishedCount}</span>
                <span>published stories</span>
              </span>
              <span>·</span>
              <span className="flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Joined {new Date(author.createdAt).toLocaleDateString()}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Author Stories Section */}
      <div>
        <h2 className="font-serif text-2xl font-bold text-slate-900 mb-6">
          Stories by {author.name}
        </h2>

        {articles.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
            <p className="text-sm text-slate-500">This author has not published any public stories yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <ArticleCard
                key={article._id}
                article={{
                  ...article,
                  author: {
                    _id: author._id,
                    name: author.name,
                    avatar: author.avatar,
                  },
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

