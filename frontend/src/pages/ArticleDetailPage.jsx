import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { articleApi } from '../api/articleApi';
import { authApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MarkdownRenderer } from '../components/articles/MarkdownRenderer';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  Clock,
  ArrowLeft,
  Edit3,
  Trash2,
  Send,
} from 'lucide-react';

export const ArticleDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        const res = await articleApi.getArticle(slug);
        if (res?.article) {
          setArticle(res.article);
          setIsLiked(res.article.isLiked || false);
          setLikesCount(res.article.likesCount || 0);
          setIsBookmarked(res.article.isBookmarked || false);
        }
      } catch (err) {
        error(err.message || 'Article not found');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [slug, error]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      info('Please sign in to like this story.');
      navigate('/login');
      return;
    }

    // Optimistic UI update
    const previousState = isLiked;
    const previousCount = likesCount;
    setIsLiked(!previousState);
    setLikesCount(previousState ? previousCount - 1 : previousCount + 1);

    try {
      const res = await articleApi.toggleLike(article._id);
      setIsLiked(res.isLiked);
      setLikesCount(res.likesCount);
    } catch (err) {
      setIsLiked(previousState);
      setLikesCount(previousCount);
      error('Failed to update reaction.');
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      info('Please sign in to save stories.');
      navigate('/login');
      return;
    }

    const previousState = isBookmarked;
    setIsBookmarked(!previousState);

    try {
      const res = await authApi.toggleBookmark(article._id);
      setIsBookmarked(res.isBookmarked);
      success(res.message);
    } catch (err) {
      setIsBookmarked(previousState);
      error('Failed to update bookmark.');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      success('Link copied to clipboard!');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      info('Please sign in to join the discussion.');
      navigate('/login');
      return;
    }

    if (!commentText.trim()) return;

    setCommentSubmitting(true);
    try {
      const res = await articleApi.addComment(article._id, commentText.trim());
      if (res?.comment) {
        setArticle((prev) => ({
          ...prev,
          comments: [...(prev.comments || []), res.comment],
          commentsCount: res.commentsCount,
        }));
        setCommentText('');
        success('Comment added!');
      }
    } catch (err) {
      error(err.message || 'Failed to post comment');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await articleApi.deleteComment(article._id, commentId);
      setArticle((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c._id !== commentId),
        commentsCount: res.commentsCount,
      }));
      success('Comment removed.');
    } catch (err) {
      error(err.message || 'Failed to delete comment.');
    }
  };

  const handleDeleteArticle = async () => {
    setIsDeleting(true);
    try {
      await articleApi.deleteArticle(article._id);
      success('Article deleted successfully.');
      navigate('/my-stories');
    } catch (err) {
      error(err.message || 'Failed to delete article.');
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Opening story...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-slate-900 mb-3">Story not found</h2>
        <p className="text-slate-600 mb-6">
          This article may have been moved, drafted, or deleted by the author.
        </p>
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

  const isAuthor = user && user._id.toString() === article.author?._id?.toString();
  const isAdmin = user && user.role === 'admin';
  const authorAvatar =
    article.author?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      article.author?.name || 'Author'
    )}&background=0f172a&color=ffffff&bold=true`;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top back navigation */}
      <div className="flex items-center justify-between mb-8">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Stories</span>
        </Link>

        {(isAuthor || isAdmin) && (
          <div className="flex items-center space-x-3">
            <Link
              to={`/edit-story/${article._id}`}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors shadow-xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
              <span>Edit Story</span>
            </Link>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Title & Subtitle */}
      <header className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-[1.2] mb-4">
          {article.title}
        </h1>
        {article.subtitle && (
          <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed">
            {article.subtitle}
          </p>
        )}

        {/* Author Byline */}
        <div className="mt-8 flex items-center justify-between border-y border-slate-200/80 py-4">
          <Link
            to={article.author?._id ? `/author/${article.author._id}` : '#'}
            className="flex items-center space-x-3 group"
          >
            <img
              src={authorAvatar}
              alt={article.author?.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-100"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                {article.author?.name}
              </p>
              <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5">
                <span>
                  {new Date(article.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span>·</span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{article.readingTime} min read</span>
                </span>
              </div>
            </div>
          </Link>

          {/* Social / Action toolbar */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                isLiked
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <button
              onClick={handleBookmark}
              className={`p-2 rounded-full border transition-colors ${
                isBookmarked
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-slate-500 hover:text-slate-800 border-slate-200'
              }`}
              title="Bookmark story"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-600' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-full bg-white text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors"
              title="Copy share link"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {article.coverImage && (
        <div className="mb-10 rounded-2xl overflow-hidden aspect-[21/9] bg-slate-100 max-h-[480px]">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Main Story Body */}
      <main className="mb-12">
        <MarkdownRenderer content={article.content} />
      </main>

      {/* Tags Footer */}
      {article.tags && article.tags.length > 0 && (
        <div className="pt-6 border-t border-slate-200 flex flex-wrap gap-2 mb-12">
          {article.tags.map((tag) => (
            <Link
              key={tag}
              to={`/?tag=${encodeURIComponent(tag)}`}
              className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Author Bio Card */}
      {article.author && (
        <section className="bg-slate-50/80 rounded-2xl border border-slate-200 p-6 sm:p-8 mb-16 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <img
            src={authorAvatar}
            alt={article.author.name}
            className="w-16 h-16 rounded-full object-cover ring-2 ring-white shadow-sm flex-shrink-0"
          />
          <div className="flex-1">
            <h3 className="text-base font-bold text-slate-900 font-serif-heading">
              Written by {article.author.name}
            </h3>
            {article.author.bio && (
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {article.author.bio}
              </p>
            )}
            <Link
              to={`/author/${article.author._id}`}
              className="inline-block mt-3 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View author profile & more stories →
            </Link>
          </div>
        </section>
      )}

      {/* Comments Section */}
      <section className="pt-8 border-t border-slate-200">
        <div className="flex items-center space-x-2 mb-6">
          <MessageSquare className="w-5 h-5 text-slate-500" />
          <h2 className="font-serif text-2xl font-bold text-slate-900">
            Discussion ({article.comments?.length || 0})
          </h2>
        </div>

        {/* Comment Input */}
        {isAuthenticated ? (
          <form onSubmit={handleAddComment} className="mb-8">
            <div className="relative">
              <textarea
                rows={3}
                placeholder="What are your thoughts on this story? Leave a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={commentSubmitting || !commentText.trim()}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                >
                  {commentSubmitting ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Post Comment</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Sign in to participate in the conversation.
            </p>
            <Link
              to="/login"
              className="px-4 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-4">
          {(!article.comments || article.comments.length === 0) && (
            <p className="text-sm text-slate-400 italic">
              No comments yet. Start the conversation!
            </p>
          )}

          {article.comments?.map((comment) => {
            const commentUser = comment.user || {};
            const isCommentOwner = user && user._id.toString() === commentUser._id?.toString();
            const canDeleteComment = isCommentOwner || isAuthor || isAdmin;
            const commentAvatar =
              commentUser.avatar ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                commentUser.name || 'User'
              )}&background=0f172a&color=ffffff&bold=true`;

            return (
              <div
                key={comment._id}
                className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={commentAvatar}
                      alt={commentUser.name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="text-xs font-semibold text-slate-900">
                      {commentUser.name || 'Anonymous User'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {canDeleteComment && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="text-xs text-slate-400 hover:text-red-600 p-1 transition-colors"
                      title="Delete comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed pl-8">
                  {comment.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Delete Article Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Story"
      >
        <p className="text-sm text-slate-600 mb-6">
          Are you sure you want to permanently delete this story? This action cannot be undone.
        </p>
        <div className="flex items-center justify-end space-x-3">
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteArticle}
            disabled={isDeleting}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            {isDeleting ? <LoadingSpinner size="sm" /> : <span>Delete Story</span>}
          </button>
        </div>
      </Modal>
    </article>
  );
};

