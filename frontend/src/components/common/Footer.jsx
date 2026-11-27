import React from 'react';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200/80 bg-white/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center text-white">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-slate-900">
              Chronicle
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500">
              Production MERN Editorial Publishing Platform
            </span>
          </div>

          <div className="flex items-center space-x-6 text-sm text-slate-500">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Explore
            </Link>
            <Link to="/new-story" className="hover:text-slate-900 transition-colors">
              Write
            </Link>
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              API Status
            </a>
          </div>

          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} Chronicle. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

