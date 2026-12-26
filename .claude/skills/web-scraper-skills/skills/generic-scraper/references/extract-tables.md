# Generic Scraper — Extract Tables Reference

## Requirements

**Auth:** None for public pages.

**Browser:** Required for JS-rendered tables; plain fetch works for static HTML tables.

## How to run this action

Navigate first, then execute via `page.evaluate()` or Chrome Bridge `/run-action`.

## Action: extract-tables

**Navigate to:** The target page URL.

**Code:**

```js
({
  name: "extract-tables",
  description: "Extract all HTML tables from the page as arrays of objects",
  inputSchema: {
    type: "object",
    properties: {
      maxTables: { type: "number", description: "Max tables to process (default 20)" }
    }
  },
  execute: function(params) {
    var max = (params && params.maxTables) || 20;
    var tables = [];
    var els = document.querySelectorAll("table");

    for (var t = 0; t < els.length && t < max; t++) {
      var table = els[t];
      var rows = table.querySelectorAll("tr");
      var headers = [];
      var data = [];

      // Extract header row
      var headerCells = rows.length > 0 ? rows[0].querySelectorAll("th, td") : [];
      for (var h = 0; h < headerCells.length; h++) {
        headers.push(headerCells[h].textContent.trim().replace(/\s+/g, " ") || "col" + (h + 1));
      }

      // Has thead? Use it
      var thead = table.querySelector("thead");
      if (thead) {
        var thCells = thead.querySelectorAll("th, td");
        if (thCells.length > 0) {
          headers = [];
          for (var tc = 0; tc < thCells.length; tc++) {
            headers.push(thCells[tc].textContent.trim().replace(/\s+/g, " ") || "col" + (tc + 1));
          }
        }
      }

      if (headers.length === 0) headers = null;

      // Data rows
      var startRow = thead ? 0 : 1; // skip header row if no thead
      for (var r = startRow; r < rows.length; r++) {
        var cells = rows[r].querySelectorAll("td, th");
        if (cells.length === 0) continue;
        if (headers) {
          var rowObj = {};
          for (var c = 0; c < cells.length && c < headers.length; c++) {
            rowObj[headers[c]] = cells[c].textContent.trim().replace(/\s+/g, " ");
          }
          data.push(rowObj);
        } else {
          var rowArr = [];
          for (var c2 = 0; c2 < cells.length; c2++) {
            rowArr.push(cells[c2].textContent.trim().replace(/\s+/g, " "));
          }
          data.push(rowArr);
        }
      }

      // Context: caption or nearby heading
      var caption = table.querySelector("caption");
      var context = caption ? caption.textContent.trim() : undefined;
      if (!context) {
        var prev = table.previousElementSibling;
        if (prev && /^h[1-6]$/i.test(prev.tagName)) context = prev.textContent.trim();
      }

      tables.push({
        context: context,
        headers: headers,
        rowCount: data.length,
        rows: data
      });
    }

    return {
      content: [{
        type: "text",
        text: JSON.stringify({ tableCount: tables.length, tables: tables }, null, 2)
      }]
    };
  }
})
```

**Returns:** JSON object with `tableCount` and `tables` array (each table has `context`, `headers`, `rowCount`, `rows`).
