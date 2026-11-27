import React from 'react';

/**
 * A lightweight, safe Markdown renderer tailored for articles.
 * Parses headers, bold, italics, blockquotes, code blocks, lists, links, images.
 */
export const MarkdownRenderer = ({ content, className = '' }) => {
  if (!content) return null;

  const parseMarkdown = (text) => {
    // 1. Escape basic HTML entities to prevent injection
    let sanitized = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // 2. Code blocks (```language ... ```)
    sanitized = sanitized.replace(/```([\w-]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre><code class="language-${lang}">${code.trim()}</code></pre>`;
    });

    // 3. Inline code (`code`)
    sanitized = sanitized.replace(/`([^`]+)`/g, '<code>$1</code>');

    // 4. Headers (#, ##, ###, ####)
    sanitized = sanitized.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
    sanitized = sanitized.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    sanitized = sanitized.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    sanitized = sanitized.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // 5. Blockquotes (> text)
    sanitized = sanitized.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

    // 6. Bold & Italic
    sanitized = sanitized.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    sanitized = sanitized.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // 7. Images ![alt](url)
    sanitized = sanitized.replace(
      /!\[([^\]]*)\]\(([^)]+)\)/g,
      '<img src="$2" alt="$1" class="rounded-xl my-6 border border-slate-200 max-h-[500px] w-full object-cover" loading="lazy" />'
    );

    // 8. Links [text](url)
    sanitized = sanitized.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline font-medium hover:text-blue-800">$1</a>'
    );

    // 9. Bullet lists (* or -)
    sanitized = sanitized.replace(/^\s*[-*]\s+(.*)$/gim, '<li>$1</li>');
    sanitized = sanitized.replace(/(<li>.*<\/li>)/gims, '<ul>$1</ul>');
    // Clean up multiple nested ul tags
    sanitized = sanitized.replace(/<\/ul>\s*<ul>/g, '');

    // 10. Numbered lists (1. text)
    sanitized = sanitized.replace(/^\s*\d+\.\s+(.*)$/gim, '<oli>$1</oli>');
    sanitized = sanitized.replace(/(<oli>.*<\/oli>)/gims, '<ol>$1</ol>');
    sanitized = sanitized.replace(/<\/ol>\s*<ol>/g, '');
    sanitized = sanitized.replace(/<oli>/g, '<li>').replace(/<\/oli>/g, '</li>');

    // 11. Paragraphs (separated by double newlines)
    const blocks = sanitized.split(/\n\n+/);
    const htmlBlocks = blocks.map((block) => {
      const trimmed = block.trim();
      if (
        trimmed.startsWith('<h1') ||
        trimmed.startsWith('<h2') ||
        trimmed.startsWith('<h3') ||
        trimmed.startsWith('<h4') ||
        trimmed.startsWith('<pre') ||
        trimmed.startsWith('<blockquote') ||
        trimmed.startsWith('<ul') ||
        trimmed.startsWith('<ol') ||
        trimmed.startsWith('<img')
      ) {
        return trimmed;
      }
      return `<p>${trimmed.replace(/\n/g, '<br/>')}</p>`;
    });

    return htmlBlocks.join('\n');
  };

  const parsedHtml = parseMarkdown(content);

  return (
    <div
      className={`prose-editorial ${className}`}
      dangerouslySetInnerHTML={{ __html: parsedHtml }}
    />
  );
};

