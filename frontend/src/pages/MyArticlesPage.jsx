import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { articleApi } from '../api/articleApi';
import { useToast } from '../context/ToastContext';
import { ArticleCard } from '../components/articles/ArticleCard';
import { ArticleCardSkeleton, LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { PenSquare, FileText, CheckCircle2, Clock } from 'lucide-react';

export const MyArticlesPage = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [articles, setArticles] = useState([]);
  const [counts, setCounts] = useState({ published: 0, draft: 0, total: 0 });
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [loading, setLoading] = useState(true);

  // Delete modal state
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMyArticles = async () => {
    setLoading(true);
    try {
      const statusParam = activeFilter === 'all' ? undefined : activeFilter;
      const res = await articleApi.getMyArticles(statusParam);
      if (res?.articles) {
        setArticles(res.articles);
        if (res.counts) setCounts(res.counts);
      }
    } catch (err) {
      error(err.message || 'Failed to load your stories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyArticles();
  }, [activeFilter]);

  const handleDelete = async () => {
    if (!selectedArticle) return;
    setIsDeleting(true);
    try {
      await articleApi.deleteArticle(selectedArticle._id);
      success('Story deleted.');
      setArticles((prev) => prev.filter((a) => a._id !== selectedArticle._id));
      setIsDeleteModalOpen(false);
      setSelectedArticle(null);
    } catch (err) {
      error(err.message || 'Failed to delete story');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Your Stories</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your drafts, published work, and review engagement statistics.
          </p>
        </div>

        <Link
          to="/new-story"
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors w-fit"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write a Story</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveFilter('all')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${
            activeFilter === 'all'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>All ({counts.total})</span>
        </button>

        <button
          onClick={() => setActiveFilter('published')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${
            activeFilter === 'published'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Published ({counts.published})</span>
        </button>

        <button
          onClick={() => setActiveFilter('draft')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all ${
            activeFilter === 'draft'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Drafts ({counts.draft})</span>
        </button>
      </div>

      {/* Content Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <ArticleCardSkeleton key={n} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-slate-800">
              No {activeFilter !== 'all' ? activeFilter : ''} stories yet
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto mb-6">
              Ready to share your insights with the community?
            </p>
            <Link
              to="/new-story"
              className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl"
            >
              <PenSquare className="w-4 h-4" />
              <span>Draft Your First Story</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <ArticleCard
                key={article._id}
                article={article}
                showManageActions={true}
                onEdit={() => navigate(`/edit-story/${article._id}`)}
                onDelete={() => {
                  setSelectedArticle(article);
                  setIsDeleteModalOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Story"
      >
        <p className="text-sm text-slate-600 mb-6">
          Are you sure you want to permanently delete{' '}
          <strong className="text-slate-900">"{selectedArticle?.title}"</strong>?
        </p>
        <div className="flex items-center justify-end space-x-3">
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            {isDeleting ? <LoadingSpinner size="sm" /> : <span>Confirm Delete</span>}
          </button>
        </div>
      </Modal>
    </div>
  );
};

