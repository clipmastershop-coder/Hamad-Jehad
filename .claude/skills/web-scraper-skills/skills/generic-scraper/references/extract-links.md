# Generic Scraper — Extract Links Reference

## Requirements

**Auth:** None required for public pages.

**Browser:** Required for JS-rendered pages; plain fetch works for static HTML.

## How to run this action

Navigate first, then execute via `page.evaluate()` or Chrome Bridge `/run-action`.

## Action: extract-links

**Navigate to:** The target page URL.

**Code:**

```js
({
  name: "extract-links",
  description: "Extract all hyperlinks from the page with text and URLs",
  inputSchema: {
    type: "object",
    properties: {
      dedupe: { type: "boolean", description: "Remove duplicate URLs (default true)" }
    }
  },
  execute: function(params) {
    var dedupe = params ? params.dedupe !== false : true;
    var links = [];
    var seen = {};

    var anchors = document.querySelectorAll("a[href]");
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      var url = a.href;
      var text = a.textContent.trim().replace(/\s+/g, " ").slice(0, 200);
      if (!url || url === "#" || url.startsWith("javascript:")) continue;
      if (dedupe && seen[url]) continue;
      if (dedupe) seen[url] = true;

      links.push({
        text: text || "[no text]",
        url: url,
        title: (a.getAttribute("title") || "").trim() || undefined,
        rel: (a.getAttribute("rel") || "").trim() || undefined
      });
    }
    return {
      content: [{
        type: "text",
        text: JSON.stringify({ count: links.length, links: links }, null, 2)
      }]
    };
  }
})
```

**Returns:** JSON object with `count` and `links` array (each link has `text`, `url`, optional `title` and `rel`).
