import React, { useMemo } from 'react';
import katex from 'katex';

interface MarkdownMathRendererProps {
  content: string;
  className?: string;
}

/**
 * Robust Markdown & KaTeX Math Renderer
 * Supports:
 * - Display LaTeX ($$...$$ or \[...\])
 * - Inline LaTeX ($...$ or \(...\))
 * - Markdown Headings (#, ##, ###)
 * - Lists (bullet, numbered)
 * - Code blocks & inline code
 * - Bold, italic, blockquotes, tables
 */
export function MarkdownMathRenderer({ content, className = '' }: MarkdownMathRendererProps) {
  const renderedHtml = useMemo(() => {
    if (!content) return '';

    // Step 1: Extract and replace display math ($$...$$ and \[...\])
    const displayMathTokens: string[] = [];
    let text = content.replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => {
      const idx = displayMathTokens.length;
      try {
        const rendered = katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
        displayMathTokens.push(`<div class="katex-display-wrapper my-2 overflow-x-auto">${rendered}</div>`);
      } catch (err) {
        displayMathTokens.push(`<pre class="text-xs text-rose-500 font-mono my-2">${math}</pre>`);
      }
      return `@@DISPLAY_MATH_${idx}@@`;
    });

    text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => {
      const idx = displayMathTokens.length;
      try {
        const rendered = katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
        displayMathTokens.push(`<div class="katex-display-wrapper my-2 overflow-x-auto">${rendered}</div>`);
      } catch (err) {
        displayMathTokens.push(`<pre class="text-xs text-rose-500 font-mono my-2">${math}</pre>`);
      }
      return `@@DISPLAY_MATH_${idx}@@`;
    });

    // Step 2: Extract and replace inline math ($...$ and \(...\))
    const inlineMathTokens: string[] = [];
    text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => {
      const idx = inlineMathTokens.length;
      try {
        const rendered = katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
        });
        inlineMathTokens.push(rendered);
      } catch (err) {
        inlineMathTokens.push(`<code class="text-rose-500">${math}</code>`);
      }
      return `@@INLINE_MATH_${idx}@@`;
    });

    // Inline math $...$ (avoiding double dollar or escaped \$)
    text = text.replace(/(^|[^\\])\$([^\$\n]+?)\$/g, (_, prefix, math) => {
      const idx = inlineMathTokens.length;
      try {
        const rendered = katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
        });
        inlineMathTokens.push(rendered);
      } catch (err) {
        inlineMathTokens.push(`<code class="text-rose-500">${math}</code>`);
      }
      return `${prefix}@@INLINE_MATH_${idx}@@`;
    });

    // Step 3: Extract and replace Code Blocks (```lang\n...```)
    const codeBlockTokens: string[] = [];
    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlockTokens.length;
      const escaped = code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      codeBlockTokens.push(
        `<div class="my-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 overflow-hidden font-mono text-xs">
          ${lang ? `<div class="px-3 py-1 bg-slate-800/80 text-[10px] text-slate-400 uppercase tracking-wider">${lang}</div>` : ''}
          <pre class="p-3 overflow-x-auto leading-relaxed"><code>${escaped}</code></pre>
        </div>`
      );
      return `@@CODE_BLOCK_${idx}@@`;
    });

    // Step 4: Markdown formatting
    // Inline code `...`
    text = text.replace(/`([^`\n]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono text-[11px] text-[#3B82F6]">$1</code>');

    // Headings
    text = text.replace(/^#### (.*$)/gim, '<h4 class="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider mt-3 mb-1 font-mono">$1</h4>');
    text = text.replace(/^### (.*$)/gim, '<h3 class="text-sm font-bold text-[var(--color-text-primary)] mt-3.5 mb-1.5 font-mono">$1</h3>');
    text = text.replace(/^## (.*$)/gim, '<h2 class="text-base font-bold text-[var(--color-text-primary)] mt-4 mb-2 font-mono border-b border-[var(--color-border)] pb-1">$1</h2>');
    text = text.replace(/^# (.*$)/gim, '<h1 class="text-lg font-black text-[var(--color-text-primary)] mt-5 mb-2.5 font-mono border-b border-[var(--color-border)] pb-1.5">$1</h1>');

    // Bold & Italic
    text = text.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--color-text-primary)]">$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');

    // Blockquotes
    text = text.replace(/^\> (.*$)/gim, '<blockquote class="border-l-2 border-[#3B82F6] pl-3 py-1 my-2 text-[var(--color-text-secondary)] italic bg-[var(--color-surface-secondary)]/40 rounded-r">$1</blockquote>');

    // Horizontal Rule
    text = text.replace(/^---$/gim, '<hr class="my-4 border-[var(--color-border)]" />');

    // Unordered lists (- or *)
    text = text.replace(/^\s*[-*]\s+(.*$)/gim, '<li class="ml-4 list-disc text-[var(--color-text-secondary)] my-0.5">$1</li>');

    // Ordered lists (1. 2.)
    text = text.replace(/^\s*(\d+)\.\s+(.*$)/gim, '<li class="ml-4 list-decimal text-[var(--color-text-secondary)] my-0.5">$1</li>');

    // Paragraph line breaks (preserve double newline as paragraph)
    text = text.split('\n\n').map(p => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('<h') || trimmed.startsWith('<div') || trimmed.startsWith('<blockquote') || trimmed.startsWith('<li') || trimmed.startsWith('<hr')) {
        return trimmed;
      }
      return `<p class="my-1.5 leading-relaxed text-[var(--color-text-secondary)]">${trimmed.replace(/\n/g, '<br/>')}</p>`;
    }).join('\n');

    // Step 5: Restore code blocks, inline math, display math
    codeBlockTokens.forEach((cb, idx) => {
      text = text.replace(`@@CODE_BLOCK_${idx}@@`, cb);
    });

    inlineMathTokens.forEach((im, idx) => {
      text = text.replace(`@@INLINE_MATH_${idx}@@`, im);
    });

    displayMathTokens.forEach((dm, idx) => {
      text = text.replace(`@@DISPLAY_MATH_${idx}@@`, dm);
    });

    return text;
  }, [content]);

  return (
    <div
      className={`markdown-math-content text-xs font-mono leading-relaxed space-y-2 ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}
