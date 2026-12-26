# Generic Scraper — Extract Text Reference

## Requirements

**Auth:** None required for public pages.

**Browser:** Required for JavaScript-rendered pages. Use Playwright, a built-in browser integration, or Chrome Bridge. For static HTML pages, a plain `fetch` + `DOMParser` also works.

## How to run this action

Navigate first, then execute the code via `page.evaluate()` or Chrome Bridge `/run-action`.

## Action: extract-text

**Navigate to:** The target page URL.

**Code:**

```js
({
  name: "extract-text",
  description: "Extract all visible text content preserving heading hierarchy",
  inputSchema: {
    type: "object",
    properties: {
      maxLength: { type: "number", description: "Max characters to return (default 50000)" }
    }
  },
  execute: function(params) {
    var maxLen = (params && params.maxLength) || 50000;
    var parts = [];

    function walk(node, depth) {
      if (parts.join("\n").length > maxLen) return;
      if (node.nodeType === 3) {
        var text = node.textContent.trim();
        if (text) {
          var prefix = depth > 0 && node.parentElement
            ? (node.parentElement.tagName.match(/^H[1-6]$/) ? "\n" + "#".repeat(parseInt(node.parentElement.tagName[1])) + " " : "")
            : "";
          parts.push(prefix + text);
        }
        return;
      }
      var tag = node.tagName ? node.tagName.toLowerCase() : "";
      var skip = ["script", "style", "noscript", "svg", "canvas", "iframe", "textarea"];
      if (skip.indexOf(tag) !== -1) return;
      if (tag === "br" || tag === "hr") { parts.push(""); return; }
      if (tag === "li") parts.push("- ");
      if (tag === "p" || tag === "div" || tag === "section" || tag === "article") {
        if (parts.length && parts[parts.length-1] !== "") parts.push("");
      }
      for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i], depth + 1);
      if (tag === "p" || tag === "div" || tag === "section" || tag === "article" || tag === "li") {
        parts.push("");
      }
    }

    walk(document.body, 0);
    var text = parts.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    if (text.length > maxLen) text = text.slice(0, maxLen) + "\n\n... [truncated]";
    return { content: [{ type: "text", text: text }] };
  }
})
```

**Returns:** A single text block with visible page content, headings marked with `#`, and links/paragraphs separated by blank lines.
