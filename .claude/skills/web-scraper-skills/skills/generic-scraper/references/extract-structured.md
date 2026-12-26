# Generic Scraper — Extract Structured Data Reference

## Requirements

**Auth:** None for public pages.

**Browser:** Not strictly required for static pages; a plain fetch can extract `<head>` metadata. Use a browser for JS-injected JSON-LD or dynamic meta tags.

## How to run this action

Navigate first, then execute via `page.evaluate()` or Chrome Bridge `/run-action`.

## Action: extract-structured

**Navigate to:** The target page URL.

**Code:**

```js
({
  name: "extract-structured",
  description: "Extract JSON-LD, Open Graph, Twitter Card, and standard meta tags from page head",
  inputSchema: {
    type: "object",
    properties: {}
  },
  execute: function() {
    var result = { jsonld: [], og: {}, twitter: {}, meta: {} };

    // JSON-LD
    var ldScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < ldScripts.length; i++) {
      try { result.jsonld.push(JSON.parse(ldScripts[i].textContent)); }
      catch(e) { result.jsonld.push({ _parseError: e.message }); }
    }

    // Open Graph
    var ogTags = document.querySelectorAll('meta[property^="og:"]');
    for (var j = 0; j < ogTags.length; j++) {
      var prop = ogTags[j].getAttribute("property").replace("og:", "");
      result.og[prop] = ogTags[j].getAttribute("content");
    }

    // Twitter Card
    var twTags = document.querySelectorAll('meta[name^="twitter:"]');
    for (var k = 0; k < twTags.length; k++) {
      var name = twTags[k].getAttribute("name").replace("twitter:", "");
      result.twitter[name] = twTags[k].getAttribute("content");
    }

    // Standard meta
    var metas = document.querySelectorAll("meta[name]");
    for (var m = 0; m < metas.length; m++) {
      var n = metas[m].getAttribute("name");
      var c = metas[m].getAttribute("content");
      if (n && c && !n.startsWith("twitter:")) result.meta[n] = c;
    }

    // Title
    result.title = document.title || undefined;
    // Canonical
    var canon = document.querySelector('link[rel="canonical"]');
    result.canonical = canon ? canon.href : undefined;

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
    };
  }
})
```

**Returns:** JSON object with `title`, `canonical`, `jsonld` (array of parsed objects), `og` (Open Graph key-value), `twitter` (Twitter Card key-value), and `meta` (standard meta tags).
