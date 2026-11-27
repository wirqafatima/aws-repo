import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  Code,
  List,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  Edit,
  Sparkles,
} from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const ArticleEditor = ({
  initialData = {},
  onSubmit,
  isSubmitting = false,
  submitButtonText = 'Publish Story',
}) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [subtitle, setSubtitle] = useState(initialData.subtitle || '');
  const [content, setContent] = useState(initialData.content || '');
  const [coverImage, setCoverImage] = useState(initialData.coverImage || '');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(initialData.tags || []);
  const [status, setStatus] = useState(initialData.status || 'published');
  const [activeTab, setActiveTab] = useState('write'); // 'write' | 'preview'
  const [showCoverInput, setShowCoverInput] = useState(!!initialData.coverImage);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleanTag = tagInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (cleanTag && !tags.includes(cleanTag) && tags.length < 8) {
        setTags([...tags, cleanTag]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const insertMarkdown = (prefix, suffix = '') => {
    const textarea = document.getElementById('article-content-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const beforeText = content.substring(0, start);
    const afterText = content.substring(end);

    const newContent = `${beforeText}${prefix}${selectedText || 'text'}${suffix}${afterText}`;
    setContent(newContent);

    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        end + prefix.length + (selectedText ? 0 : 4)
      );
    }, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return alert('Please enter an article title.');
    if (!content.trim()) return alert('Please write article content.');

    onSubmit({
      title: title.trim(),
      subtitle: subtitle.trim(),
      content: content.trim(),
      coverImage: coverImage.trim(),
      tags,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Bar: Tabs & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'write'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'preview'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="published">Publish (Public)</option>
            <option value="draft">Save as Draft</option>
          </select>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 px-5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" />
                <span>Saving...</span>
              </>
            ) : (
              <span>{submitButtonText}</span>
            )}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      {activeTab === 'write' ? (
        <div className="space-y-6">
          {/* Cover Image Toggle */}
          <div>
            {!showCoverInput ? (
              <button
                type="button"
                onClick={() => setShowCoverInput(true)}
                className="flex items-center space-x-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-slate-400" />
                <span>Add cover image header</span>
              </button>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Cover Image URL
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCoverInput(false);
                      setCoverImage('');
                    }}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Remove cover
                  </button>
                </div>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {coverImage && (
                  <div className="mt-2 aspect-[21/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-48">
                    <img
                      src={coverImage}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                      onError={(e) => (e.target.style.display = 'none')}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Title Input */}
          <div>
            <textarea
              rows={2}
              placeholder="Title of your story..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full font-serif text-3xl sm:text-4xl font-bold text-slate-900 placeholder:text-slate-300 border-none bg-transparent resize-none focus:outline-none focus:ring-0 leading-tight"
            />
          </div>

          {/* Subtitle / Excerpt Input */}
          <div>
            <input
              type="text"
              placeholder="Add a crisp subtitle or summary..."
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full text-base sm:text-lg text-slate-600 placeholder:text-slate-300 border-none bg-transparent focus:outline-none focus:ring-0"
            />
          </div>

          {/* Markdown Formatting Toolbar */}
          <div className="sticky top-20 z-30 flex flex-wrap items-center gap-1 p-2 bg-slate-50/90 backdrop-blur-sm border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => insertMarkdown('## ')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('### ')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Heading 3"
            >
              <Heading3 className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-200 mx-1" />
            <button
              type="button"
              onClick={() => insertMarkdown('**', '**')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('*', '*')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('> ')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Blockquote"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('`', '`')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Inline Code"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('\n```javascript\n', '\n```\n')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg text-xs font-mono font-semibold transition-colors"
              title="Code Block"
            >
              {'{ }'}
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('- ')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('[', '](https://)')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Insert Link"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('![Image description](', ')')}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              title="Insert Image"
            >
              <ImageIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Main Story Content Textarea */}
          <div>
            <textarea
              id="article-content-textarea"
              rows={18}
              placeholder="Tell your story... Markdown is fully supported."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full text-base sm:text-lg leading-relaxed text-slate-800 placeholder:text-slate-300 p-4 rounded-xl border border-slate-200/90 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
            />
          </div>

          {/* Tags Section */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tags (Up to 8 tags, press Enter or comma to add)
            </label>
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center space-x-1.5 text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder={tags.length === 0 ? 'e.g. technology, design, nodejs' : 'Add tag...'}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="text-xs text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none flex-1 min-w-[120px]"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Live Preview Mode */
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm min-h-[500px]">
          {coverImage && (
            <div className="mb-8 rounded-xl overflow-hidden aspect-[21/9] bg-slate-100 max-h-96">
              <img src={coverImage} alt={title} className="w-full h-full object-cover" />
            </div>
          )}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mb-4">
            {title || 'Untitled Story'}
          </h1>
          {subtitle && (
            <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed mb-8">
              {subtitle}
            </p>
          )}
          <div className="h-[1px] bg-slate-200 my-8" />
          <MarkdownRenderer content={content || '*No content written yet. Switch back to editor to begin.*'} />
        </div>
      )}
    </form>
  );
};

