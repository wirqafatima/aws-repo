import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-2',
    lg: 'w-12 h-12 border-3',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizeMap[size] || sizeMap.md} border-slate-200 border-t-blue-600 rounded-full animate-spin`}
      />
    </div>
  );
};

export const ArticleCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm animate-pulse flex flex-col justify-between">
    <div>
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-slate-200" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 bg-slate-200 rounded w-28" />
          <div className="h-2.5 bg-slate-100 rounded w-16" />
        </div>
      </div>
      <div className="h-5 bg-slate-200 rounded w-4/5 mb-2.5" />
      <div className="h-3.5 bg-slate-100 rounded w-full mb-1.5" />
      <div className="h-3.5 bg-slate-100 rounded w-2/3 mb-4" />
    </div>
    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
      <div className="h-3 bg-slate-200 rounded w-20" />
      <div className="h-4 bg-slate-200 rounded w-12" />
    </div>
  </div>
);

