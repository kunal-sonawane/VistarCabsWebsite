import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "../..");
const source = await readFile(
  path.join(repoRoot, "docs/SEO_EDITOR_GUIDE.md"),
  "utf8",
);

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2">$1</a>',
    );
}

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const output = [];
  let paragraph = [];
  let listType = "";
  let codeLines = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    output.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (!listType) return;
    output.push(`</${listType}>`);
    listType = "";
  };

  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      flushParagraph();
      closeList();
      if (codeLines) {
        output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = null;
      } else {
        codeLines = [];
      }
      continue;
    }
    if (codeLines) {
      codeLines.push(line);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }

    const ordered = line.match(/^\s*\d+\.\s+(.+)$/);
    const unordered = line.match(/^\s*-\s+(.+)$/);
    if (ordered || unordered) {
      flushParagraph();
      const nextType = ordered ? "ol" : "ul";
      if (listType !== nextType) {
        closeList();
        output.push(`<${nextType}>`);
        listType = nextType;
      }
      output.push(`<li>${inlineMarkdown((ordered || unordered)[1])}</li>`);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  closeList();
  if (codeLines)
    output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  return output.join("\n");
}

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Vistar Cabs SEO Editor Guide</title>
    <style>
      @page { size: A4; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #17243b; font: 10pt/1.4 Arial, sans-serif; }
      .brand { margin-bottom: 18pt; padding-bottom: 10pt; border-bottom: 2pt solid #f28c28; color: #12345a; font-size: 9pt; font-weight: 700; letter-spacing: 1.4pt; text-transform: uppercase; }
      h1 { margin: 0 0 15pt; color: #082a4c; font-size: 26pt; line-height: 1.12; }
      h2 { margin: 18pt 0 7pt; padding-left: 8pt; border-left: 3pt solid #1259ca; color: #103e70; font-size: 15pt; line-height: 1.2; break-after: avoid; }
      h3 { margin: 14pt 0 6pt; color: #103e70; font-size: 12pt; break-after: avoid; }
      p { margin: 0 0 6pt; orphans: 3; widows: 3; }
      ol, ul { margin: 0 0 8pt; padding-left: 20pt; }
      li { margin: 0 0 4pt; padding-left: 2pt; break-inside: avoid; }
      strong { color: #102d4d; }
      code { padding: 1pt 3pt; border-radius: 3pt; background: #eef3f8; color: #234b78; font: 9pt Consolas, monospace; }
      pre { margin: 6pt 0 12pt; padding: 9pt; border-radius: 5pt; background: #eef3f8; white-space: pre-wrap; break-inside: avoid; }
      pre code { padding: 0; background: transparent; }
      a { color: #1259ca; text-decoration: none; }
    </style>
  </head>
  <body>
    <div class="brand">Vistar Cabs · Admin handbook</div>
    <main>${markdownToHtml(source)}</main>
  </body>
</html>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: path.join(repoRoot, "frontend/public/seo-editor-guide.pdf"),
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<div></div>",
    footerTemplate:
      '<div style="width:100%;padding:0 18mm;color:#64748b;font:8px Arial;text-align:right"><span class="pageNumber"></span></div>',
    margin: { top: "18mm", right: "19mm", bottom: "18mm", left: "19mm" },
  });
} finally {
  await browser.close();
}
