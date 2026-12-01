import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const markdownComponents = {
  p: ({ children }) => (
    <p className="mb-2 last:mb-0">{children}</p>
  ),

  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">
      {children}
    </ul>
  ),

  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">
      {children}
    </ol>
  ),

  li: ({ children }) => <li>{children}</li>,

  strong: ({ children }) => (
    <strong className="font-semibold text-gray-950">
      {children}
    </strong>
  ),

  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-blue-600 underline decoration-blue-300 underline-offset-2 hover:text-blue-800"
    >
      {children}
    </a>
  ),

  code: ({ children }) => (
    <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-800">
      {children}
    </code>
  ),
};

const MarkdownMessage = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={markdownComponents}
  >
    {content}
  </ReactMarkdown>
);

export default MarkdownMessage;
