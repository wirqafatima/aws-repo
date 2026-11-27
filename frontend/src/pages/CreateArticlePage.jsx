import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { articleApi } from '../api/articleApi';
import { useToast } from '../context/ToastContext';
import { ArticleEditor } from '../components/articles/ArticleEditor';

export const CreateArticlePage = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (articleData) => {
    setIsSubmitting(true);
    try {
      const res = await articleApi.createArticle(articleData);
      success(res.message || 'Story published successfully!');
      if (res?.article?.slug) {
        navigate(`/article/${res.article.slug}`);
      } else {
        navigate('/my-stories');
      }
    } catch (err) {
      error(err.message || 'Failed to publish story');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Create New Story</h1>
        <p className="text-sm text-slate-500 mt-1">
          Draft your thoughts with live markdown formatting and instant preview.
        </p>
      </div>

      <ArticleEditor
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitButtonText="Publish Story"
      />
    </div>
  );
};

