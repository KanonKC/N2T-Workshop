import React from 'react';

/**
 * Parses inline markdown syntax: **bold**, `code`, [text](url) and line breaks \n
 */
export function parseMarkdownText(text: string): React.ReactNode {
  if (!text) return text;

  // Handle newlines first
  const lines = text.split('\n');
  if (lines.length > 1) {
    return (
      <>
        {lines.map((line, i) => (
          <React.Fragment key={i}>
            {i > 0 && <br />}
            {parseMarkdownText(line)}
          </React.Fragment>
        ))}
      </>
    );
  }

  // Regex to tokenise bold (**text**), inline code (`code`), and links ([text](url))
  const regex = /(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\))/g;
  const parts = text.split(regex);
  if (parts.length === 1) {
    return text;
  }

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={index} className="font-bold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={index}
              className="font-mono bg-cyber-bg/60 border border-cyber-border/40 px-1 py-0.5 rounded text-cyber-cyan text-xs inline-block"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('[') && part.includes('](')) {
          const match = part.match(/\[(.*?)\]\((.*?)\)/);
          if (match) {
            const [, linkText, url] = match;
            return (
              <a
                key={index}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyber-cyan hover:underline decoration-cyber-cyan/50 transition-all font-semibold"
              >
                {linkText}
              </a>
            );
          }
        }
        return part;
      })}
    </>
  );
}

/**
 * Recursively parses ReactNodes to render Markdown-formatted text safely.
 */
export function parseMarkdown(node: React.ReactNode): React.ReactNode {
  if (node === null || node === undefined) {
    return node;
  }

  if (typeof node === 'string') {
    return parseMarkdownText(node);
  }

  if (typeof node === 'number' || typeof node === 'boolean') {
    return node;
;
  }

  if (Array.isArray(node)) {
    return node.map((child, index) => (
      <React.Fragment key={index}>{parseMarkdown(child)}</React.Fragment>
    ));
  }

  if (React.isValidElement(node)) {
    const element = node as React.ReactElement<any>;
    if (element.props && element.props.children) {
      const parsedChildren = React.Children.map(element.props.children, child =>
        parseMarkdown(child)
      );
      return React.cloneElement(element, { ...element.props }, parsedChildren);
    }
    return node;
  }

  return node;
}
