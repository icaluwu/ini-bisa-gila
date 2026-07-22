import sanitizeHtml from "sanitize-html";
import { marked } from "marked";

export function renderSafeMarkdown(markdown: string): string {
  const rendered = marked.parse(markdown, { breaks: true }) as string;

  return sanitizeHtml(rendered, {
    allowedTags: [
      "p",
      "br",
      "hr",
      "blockquote",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "ul",
      "ol",
      "li",
      "strong",
      "em",
      "del",
      "code",
      "pre",
      "a",
      "img",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      code: ["class"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform(
        "a",
        { rel: "noopener noreferrer nofollow" },
        true,
      ),
      img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }, true),
    },
  });
}
