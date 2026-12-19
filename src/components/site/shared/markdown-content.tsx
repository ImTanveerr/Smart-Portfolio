import { isValidElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { FlowDiagram } from "@/components/site/shared/flow-diagram";
import { MarkdownMedia } from "@/components/site/shared/markdown-media";
import { headingId } from "@/lib/content/case-study";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const components: Components = {
  h2: ({ children }) => (
    <h2 id={headingId(textOf(children))} className="scroll-mt-28">
      {children}
    </h2>
  ),
  img: ({ src, alt }) =>
    typeof src === "string" ? <MarkdownMedia src={src} caption={alt} /> : null,
  pre: ({ children }) => {
    if (
      isValidElement<{ className?: string }>(children) &&
      /\blanguage-flow\b/.test(children.props.className ?? "")
    ) {
      return <FlowDiagram source={textOf(children)} />;
    }
    return <pre>{children}</pre>;
  },
};

// Markdown from the admin panel. On top of the usual syntax it draws ```flow
// blocks as diagrams and plays videos written like images.
export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose prose-neutral prose-lg dark:prose-invert max-w-none prose-headings:font-heading">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { plainText: ["flow"] }]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
