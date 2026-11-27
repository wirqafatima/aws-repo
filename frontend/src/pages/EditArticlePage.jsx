import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { articleApi } from '../api/articleApi';
import { useToast } from '../context/ToastContext';
import { ArticleEditor } from '../components/articles/ArticleEditor';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const EditArticlePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await articleApi.getArticle(id);
        if (res?.article) {
          setArticle(res.article);
        }
      } catch (err) {
        error(err.message || 'Could not load article for editing.');
        navigate('/my-stories');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, error, navigate]);

  const handleSubmit = async (articleData) => {
    setIsSubmitting(true);
    try {
      const res = await articleApi.updateArticle(article._id, articleData);
      success(res.message || 'Story updated successfully!');
      navigate(`/article/${res.article?.slug || article._id}`);
    } catch (err) {
      error(err.message || 'Failed to update story.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500">Loading story editor...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Edit Story</h1>
        <p className="text-sm text-slate-500 mt-1">
          Make revisions, update tags, or adjust publication status.
        </p>
      </div>

      <ArticleEditor
        initialData={article}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitButtonText="Save Changes"
      />
    </div>
  );
};

