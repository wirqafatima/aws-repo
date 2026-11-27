import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { articleApi } from '../api/articleApi';
import { ArticleCard } from '../components/articles/ArticleCard';
import { ArticleCardSkeleton } from '../components/common/LoadingSpinner';
import { Search, Sparkles, Filter, ChevronLeft, ChevronRight, Tag } from 'lucide-react';

export const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTag = searchParams.get('tag') || '';
  const currentSearch = searchParams.get('q') || '';
  const currentSort = searchParams.get('sort') || 'latest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [articles, setArticles] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(currentSearch);

  useEffect(() => {
    // Fetch popular tags once
    const fetchTags = async () => {
      try {
        const res = await articleApi.getPopularTags();
        if (res?.tags) setPopularTags(res.tags);
      } catch (err) {
        console.warn('Could not fetch popular tags:', err.message);
      }
    };
    fetchTags();
  }, []);

  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true);
      try {
        const params = {
          page: currentPage,
          limit: 9,
          sort: currentSort,
        };
        if (currentTag) params.tag = currentTag;
        if (currentSearch) params.q = currentSearch;

        const res = await articleApi.getArticles(params);
        if (res?.articles) {
          setArticles(res.articles);
          setTotal(res.total);
          setTotalPages(res.totalPages);
        }
      } catch (err) {
        console.error('Failed to load articles:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [currentTag, currentSearch, currentSort, currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      newParams.set('q', searchInput.trim());
    } else {
      newParams.delete('q');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleTagClick = (tag) => {
    const newParams = new URLSearchParams(searchParams);
    if (currentTag === tag) {
      newParams.delete('tag');
    } else {
      newParams.set('tag', tag);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleSortChange = (sortValue) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('sort', sortValue);
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Hero Header */}
      <header className="mb-12 border-b border-slate-200/80 pb-10">
        <div className="max-w-3xl">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-[1.15]">
            Where ideas find their voice.
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed font-normal">
            A curated home for developers, designers, and systems architects to write, discover, and discuss enduring insights.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, topic, or keyword..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </form>

          {/* Sort Selector */}
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium flex items-center space-x-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => handleSortChange('latest')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  currentSort === 'latest'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Latest
              </button>
              <button
                onClick={() => handleSortChange('popular')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  currentSort === 'popular'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Popular
              </button>
              <button
                onClick={() => handleSortChange('oldest')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  currentSort === 'oldest'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Oldest
              </button>
            </div>
          </div>
        </div>

        {/* Popular Tag Pills */}
        {popularTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 flex items-center space-x-1 mr-1">
              <Tag className="w-3 h-3" />
              <span>Topics:</span>
            </span>
            {popularTags.map((item) => (
              <button
                key={item.tag}
                onClick={() => handleTagClick(item.tag)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  currentTag === item.tag
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                #{item.tag} <span className="opacity-60 text-[10px]">({item.count})</span>
              </button>
            ))}
            {currentTag && (
              <button
                onClick={() => handleTagClick(currentTag)}
                className="text-xs text-red-500 hover:text-red-700 underline font-medium ml-2"
              >
                Clear filter
              </button>
            )}
          </div>
        )}
      </header>

      {/* Articles Grid */}
      <main>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <ArticleCardSkeleton key={n} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-slate-800">No stories found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {currentSearch || currentTag
                ? 'Try adjusting your search query or removing the tag filter.'
                : 'No articles have been published yet. Be the first to share a story!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <ArticleCard
                key={article._id}
                article={article}
                onTagClick={handleTagClick}
              />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="text-xs text-slate-500 font-medium">
              Page {currentPage} of {totalPages} ({total} stories)
            </span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

