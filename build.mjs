import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const headingId = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

function emphasis(text) {
  return text
    .replace(/(?<!\\)\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<![\\*])\*(?![\s*])([^*\n]+?)(?<![\\\s])\*(?!\*)/g, '<em>$1</em>')
    .replace(/(?<![\w\\])_(?![\s_])([^_\n]+?)(?<![\\\s])_(?!\w)/g, '<em>$1</em>')
    .replace(/\\([*_])/g, '$1');
}

function inline(line) {
  // Preserve code spans and link destinations while processing emphasis.
  const fragments = [];
  const keep = (html) => '\0' + (fragments.push(html) - 1) + '\0';
  const restore = (text) => text.replace(/\0(\d+)\0/g, (_, index) => fragments[index]);
  const text = escape(line).replace(/\x60([^\x60]+)\x60/g, (_, code) => keep('<code>' + code + '</code>'));
  const linked = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s<>()\0]+|[a-z#][a-zA-Z0-9/.#_-]+)\)/g,
    (_, label, href) => {
      const linkText = restore(emphasis(label));
      if (!/^https?:\/\//.test(href)) return keep('<a href="' + href + '">' + linkText + '</a>');
      const wpilib = /^https?:\/\/docs\.wpilib\.org\//.test(href);
      return keep('<a href="' + href + '"' + (wpilib ? ' class="wpilib-link"' : '') +
        ' target="_blank" rel="noopener">' + linkText +
        '<span class="visually-hidden"> (opens in a new tab)</span></a>');
    });
  return restore(emphasis(linked));
}

const highlightTypes = { 'Key idea': 'idea', 'Watch for': 'warning', 'WPILib docs': 'docs' };

function renderHighlight(block) {
  const [heading, ...lines] = block.split('\n');
  const label = heading.slice(4, -2);
  const type = highlightTypes[label];
  if (!type || !lines.length || lines.some((line) => !line.startsWith('> '))) {
    throw new Error('Invalid highlight: ' + heading);
  }
  const content = lines.map((line) => line.slice(2));
  const body = type === 'docs'
    ? '<ul>' + content.map((row) => '<li>' + inline(row) + '</li>').join('') + '</ul>'
    : '<p>' + inline(content.join(' ')) + '</p>';
  return '<div class="highlight highlight-' + type + '"><p class="highlight-label">' + label + '</p>' + body + '</div>';
}

function codeBlock(block) {
  const lines = block.split('\n');
  const caption = lines.shift().slice(3).split(' ').slice(1).join(' ');
  if (lines.pop() !== '\x60\x60\x60') throw new Error('Unterminated code block');
  const body = lines.join('\n');
  return '<figure><figcaption>' + escape(caption) + '</figcaption><pre tabindex="0"><code>' +
    escape(body) + '</code></pre></figure>';
}

function renderTable(block) {
  const rows = block.split('\n').map((line) =>
    line.slice(1, -1).split('|').map((cell) => inline(cell.trim())));
  const [head, , ...body] = rows;
  const headings = head.map((cell) => '<th scope="col">' + cell + '</th>').join('');
  const entries = body.map(([label, ...cells]) => '<tr><th scope="row">' + label + '</th>' +
    cells.map((cell) => '<td>' + cell + '</td>').join('') + '</tr>').join('');
  return '<table><thead><tr>' + headings + '</tr></thead><tbody>' + entries +
    '</tbody></table>';
}

function render(markdown, headings) {
  const blocks = markdown.trim().split(/((?:^\x60\x60\x60[^\n]*\n[\s\S]*?^\x60\x60\x60$\n?)+)/m)
    .flatMap((part, index) => index % 2
      ? [part.trim()]
      : part.trim().split(/\n\s*\n/).filter(Boolean));
  return blocks.map((block) => {
    if (block.startsWith('\x60\x60\x60')) {
      return '<div class="examples">' +
        block.split(/(?<=\n\x60\x60\x60)\n(?=\x60\x60\x60)/).map(codeBlock).join('') + '</div>';
    }
    const heading = block.match(/^(#{2,3}) (.+?)(?: \{#([a-z0-9-]+)\})?$/);
    if (heading) {
      const [, marks, label, explicitId] = heading;
      const level = marks.length;
      const id = explicitId ?? headingId(label);
      headings.push({ level, label, id });
      return '<h' + level + ' id="' + id + '">' + inline(label) + '</h' + level + '>';
    }
    if (block.startsWith('> **')) return renderHighlight(block);
    if (block.startsWith('| ')) return renderTable(block);
    const list = block.startsWith('- ') ? 'ul' : block.startsWith('1. ') ? 'ol' : '';
    if (list) {
      const items = block.split('\n').map((line) =>
        '<li>' + inline(line.replace(/^(?:-|\d+\.) /, '')) + '</li>');
      return '<' + list + '>' + items.join('') + '</' + list + '>';
    }
    return '<p>' + inline(block) + '</p>';
  }).join('\n');
}

function contents(headings) {
  if (!headings.length) return '';
  const sections = [];
  for (const heading of headings) {
    if (heading.level === 2) sections.push({ ...heading, children: [] });
    else sections.at(-1).children.push(heading);
  }
  const item = ({ id, label, children }) => '<li><a href="#' + id + '">' + inline(label) +
    '</a>' + (children?.length ? '<ul>' + children.map(item).join('') + '</ul>' : '') + '</li>';
  return '<nav class="contents" aria-labelledby="contents-title"><div id="contents-title">On this page</div>' +
    '<ul>' + sections.map(item).join('') + '</ul></nav>';
}

const pages = [
  ['index', 'Start here'],
  ['build', 'Gradle'],
  ['platform', 'Robot APIs'],
  ['hardware', 'Hardware and controls'],
  ['data', 'Vision and telemetry'],
  ['verify', 'Verification'],
  ['lookup', 'API and error lookup'],
  ['sources', 'Sources'],
];

const lookupIds = new Set();
function lookup() {
  const groups = read('content/lookup.txt').trim().split(/\n(?=## )/);
  return groups.map((block) => {
    const [heading, ...lines] = block.trim().split('\n');
    const label = heading.slice(3);
    return '<section class="lookup-group" id="' + headingId(label) + '"><h2>' + escape(label) +
      '</h2><div class="lookup-entries">' + lines.map((line) => {
        const [id, term, keywords, action, chapter] = line.split(' | ');
        if (!id || !term || !keywords || !action || !chapter || lookupIds.has(id)) {
          throw new Error('Invalid or duplicate lookup entry: ' + line);
        }
        lookupIds.add(id);
        return '<section class="lookup-entry" id="' + id + '" data-keywords="' + escape(keywords) + '">' +
          '<h3><a href="#' + id + '">' + inline(term) + '</a></h3><p>' + inline(action) +
          '</p><p class="entry-source">' + inline(chapter) + '</p></section>';
      }).join('\n') + '</div></section>';
  }).join('\n');
}

function makePage(slug) {
  const [heading, ...body] = read('content/' + slug + '.md').split('\n');
  const title = heading.slice(2);
  const [intro, ...rest] = body.join('\n').trim().split(/\n\s*\n/);
  const content = rest.join('\n\n');
  const headings = [];
  const home = slug === 'index';
  const isLookup = slug === 'lookup';
  const article = home
    ? content.split(/\n(?=## )/).map((section) => '<section>' + render(section, headings) + '</section>').join('')
    : render(content, headings);
  if (isLookup) {
    const groupHeadings = read('content/lookup.txt').matchAll(/^## (.*)$/gm);
    for (const [, label] of groupHeadings) headings.push({ level: 2, label, id: headingId(label) });
  }
  const navigation = pages.map(([id, label]) =>
    '<a href="' + id + '.html"' + (id === slug ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const filter = isLookup ? `<form class="lookup" id="lookup-controls" role="search" hidden>
    <label for="query">Search symbols, tasks, or compiler errors</label>
    <div class="search-row"><input type="search" id="query" autocomplete="off" spellcheck="false"
       placeholder="e.g. simulateJava, cannot find symbol, SmartDashboard">
       <button type="reset">Clear</button></div>
    <p role="status" id="lookup-status"></p>
  </form>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="A field guide for porting 2026 FRC Java robot code to WPILib 2027 Alpha 8 and Systemcore.">
<title>${escape(title)} | Systemcore Migration Guide</title><link rel="stylesheet" href="style.css">
${isLookup ? '<script src="lookup.js" defer></script>' : ''}</head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="frame"><a class="brand" href="index.html">Systemcore <span>Migration Guide</span></a>
<nav class="site-nav" aria-label="Guide">${navigation}</nav></div></header>
<main class="frame" id="main" tabindex="-1"><div class="hero"><h1>${escape(title)}</h1>
<p class="intro">${inline(intro)}</p>${filter}</div>
${home ? '<div class="home-paths">' + article + '</div>'
    : '<div class="reading-layout">' + contents(headings) + '<article>' + article + (isLookup ? lookup() : '') + '</article></div>'}
</main><footer><div class="frame">FRC Java · WPILib 2027.0.0-alpha-8 · Systemcore</div></footer></body></html>
`;
}

mkdirSync('dist', { recursive: true });
const output = new Map(pages.map(([slug]) => [slug + '.html', makePage(slug)]));
const assets = ['style.css', 'lookup.js', 'evidence/build-2026.gradle.txt', 'evidence/build-alpha8.gradle.txt', 'evidence/build-2026-to-alpha8.diff.txt'];
for (const [file, html] of output) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
  if (ids.length !== new Set(ids).size) throw new Error('Duplicate anchors in ' + file);
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https:\/\//.test(link)) continue;
    const [target, anchor] = link.split('#');
    if (assets.includes(target)) continue;
    const linked = output.get(target || file);
    if (!linked || (anchor && !linked.includes(' id="' + anchor + '"'))) {
      throw new Error('Broken local link in ' + file + ': ' + link);
    }
  }
  writeFileSync('dist/' + file, html);
}
mkdirSync('dist/evidence', { recursive: true });
for (const asset of assets) copyFileSync(asset, 'dist/' + asset);
console.log('Built ' + output.size + ' pages and ' + lookupIds.size + ' lookup entries. Local links and anchors checked.');
