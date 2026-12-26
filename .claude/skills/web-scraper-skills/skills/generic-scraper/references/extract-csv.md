# Generic Scraper — Extract CSV / Dataset Reference

## Requirements

**Auth:** None for public tables/datasets.

**Browser:** Use a browser for JS-rendered data tables; plain fetch works for static CSV links. For CSV files linked on a page, the action collects the download URLs; fetching the actual CSV requires a second step.

## How to run this action

Navigate first, then execute via `page.evaluate()` or Chrome Bridge `/run-action`.

## Action: extract-csv

**Navigate to:** The target page URL (data portal, CSV listing, table page).

**Code:**

```js
({
  name: "extract-csv",
  description: "Extract CSV download links and inline tabular datasets from a page",
  inputSchema: {
    type: "object",
    properties: {
      maxDatasets: { type: "number", description: "Max inline datasets to extract (default 10)" }
    }
  },
  execute: function(params) {
    var maxD = (params && params.maxDatasets) || 10;
    var result = { csvLinks: [], inlineTables: [], datasets: [] };

    // 1. Find CSV download links
    var csvAnchors = document.querySelectorAll('a[href$=".csv"], a[href*=".csv?"], a[download]');
    var seen = {};
    for (var i = 0; i < csvAnchors.length; i++) {
      var a = csvAnchors[i];
      var href = a.href;
      if (!href || href === "#") continue;
      var isCsv = href.toLowerCase().includes(".csv") || (a.getAttribute("download") || "").toLowerCase().includes(".csv");
      if (!isCsv && !href.match(/\.csv/i)) continue;
      if (seen[href]) continue;
      seen[href] = true;
      result.csvLinks.push({
        text: a.textContent.trim().replace(/\s+/g, " ") || "[link]",
        url: href,
        filename: (href.split("/").pop().split("?")[0] || "data.csv")
      });
    }

    // 2. Find & parse HTML tables that look like datasets
    var tables = document.querySelectorAll("table");
    for (var t = 0; t < tables.length && result.datasets.length < maxD; t++) {
      var rows = tables[t].querySelectorAll("tr");
      if (rows.length < 2) continue;

      var headers = [];
      var headerRow = rows[0].querySelectorAll("th, td");
      for (var h = 0; h < headerRow.length; h++) {
        headers.push(headerRow[h].textContent.trim().replace(/\s+/g, " "));
      }
      if (headers.length < 2) continue;

      var data = [];
      for (var r = 1; r < rows.length; r++) {
        var cells = rows[r].querySelectorAll("td, th");
        if (cells.length === 0) continue;
        var rowObj = {};
        for (var c = 0; c < cells.length && c < headers.length; c++) {
          rowObj[headers[c]] = cells[c].textContent.trim().replace(/\s+/g, " ");
        }
        data.push(rowObj);
      }

      if (data.length > 0) {
        result.datasets.push({
          name: (tables[t].getAttribute("summary") || tables[t].getAttribute("aria-label") || "").trim() || ("table-" + (t + 1)),
          headers: headers,
          rowCount: data.length,
          rows: data
        });
      }
    }

    // 3. Count CSV-like <pre> or <code> blocks (inline data)
    var codeBlocks = document.querySelectorAll("pre, code");
    var csvBlocks = 0;
    for (var k = 0; k < codeBlocks.length; k++) {
      var text = codeBlocks[k].textContent;
      if (text.includes(",") && (text.includes("\n") || text.split("\n").length > 3)) {
        var lines = text.trim().split("\n");
        var commaCount = (lines[0].match(/,/g) || []).length;
        if (commaCount >= 2 && lines.length >= 3) {
          csvBlocks++;
          if (result.inlineTables.length < maxD) {
            result.inlineTables.push({
              preview: lines.slice(0, 5).join("\n"),
              totalLines: lines.length,
              selectors: "text content in " + codeBlocks[k].tagName.toLowerCase()
            });
          }
        }
      }
    }

    result.inlineTableCount = csvBlocks;
    return {
      content: [{
        type: "text",
        text: JSON.stringify(result, null, 2)
      }]
    };
  }
})
```

**Returns:** JSON with `csvLinks` (downloadable CSVs), `datasets` (inline HTML tables parsed as row objects), and `inlineTableCount` (pre-formatted CSV blocks found in page text).
