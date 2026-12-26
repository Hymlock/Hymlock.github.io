// Turns the Portable AI Bus documentation into pages under ai-bus/docs.
// Usage: npm install --no-save marked@18
//        node tools/build-bus-docs.mjs <clean copy of the Portable-AI-Bus repository>
import { Marked } from 'marked';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const src = process.argv[2];
if (!src) throw new Error('Name the folder of the Portable-AI-Bus repository.');
const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(site, 'ai-bus', 'docs');
const commit = execFileSync('git', ['-C', src, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const repo = `https://github.com/Hymlock/Portable-AI-Bus/blob/${commit}/`;
const version = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8')).version;

const groups = [
  ['Begin', [
    ['README.md', 'start-here', 'Start here', 'What the bus is, how to try it, install it and start it'],
    ['HUMAN_GUIDE.md', 'guide', 'Your guide', 'Using the bus, in plain English'],
    ['docs/AUTH.md', 'sign-in', 'Provider sign-in', 'Signing in to Claude, Codex and Grok for background work'],
    ['docs/DISTRIBUTION.md', 'install-update-remove', 'Install, update, remove', 'Building it, updating it, going back and taking it out'],
  ]],
  ['Run the bus', [
    ['OPERATOR.md', 'operator', 'Operator guide', 'All commands, and what to do when something is stuck'],
    ['docs/PRODUCTION-HARNESS.md', 'how-it-fits-together', 'How the parts fit together', 'Server, workers, supervisor and checks'],
    ['docs/JOINT-VOICE.md', 'joint-voice', 'Joint voice', 'Several voice assistants on one call'],
    ['docs/JOB-REGISTRY.md', 'device-registry', 'Device registry', 'Sharing a device between projects'],
    ['docs/ARTIFACT-EVIDENCE.md', 'file-evidence', 'File evidence', 'Proof for files'],
    ['docs/OUTCOME-EVAL.md', 'outcome-check', 'Outcome check', 'Finding stalled or unproven work'],
  ]],
  ['Specialists', [
    ['docs/PROJECT-SPECIALISTS.md', 'specialists', 'Specialists', 'Named reviewer roles for one project'],
    ['docs/TALENT-DIRECTORY.md', 'talent-directory', 'Talent directory', 'Using a specialist in several projects'],
    ['docs/TALENT-PLAYBOOKS.md', 'playbooks', 'Playbooks', 'Lessons that carry over'],
    ['docs/REWARD-ACCOUNTS.md', 'credits-and-demerits', 'Credits and demerits', 'Virtual points for specialists'],
  ]],
  ['Remote helpers', [
    ['docs/REMOTE-HELPER.md', 'connect-a-remote-helper', 'Connect a remote helper', 'Connecting, trying and ending one, step by step'],
    ['docs/REMOTE-CONNECTION.md', 'remote-connection', 'Remote connection', 'Planning a remote helper'],
    ['docs/RELAY-ACTIVATE.md', 'relay-activation', 'One-time activation', 'Activating a remote helper once'],
    ['docs/REMOTE-HOST.md', 'remote-host', 'Remote host', 'Keeping a remote helper connected'],
    ['docs/RELAY-DISPATCH.md', 'sending-work', 'Sending work', 'Who may send it work'],
    ['docs/REMOTE-RELAY.md', 'remote-relay', 'Remote relay', 'How the private GitHub mailbox works'],
    ['docs/REMOTE-RELAY-TOKEN.md', 'relay-sign-in', 'Relay sign-in', 'Its GitHub App sign-in'],
    ['docs/SHARED-RELAY-RESULTS.md', 'shared-results', 'Shared results', 'Sharing its answers in the project'],
  ]],
  ['Test and background', [
    ['TESTING.md', 'testing', 'Testing', 'Checking a build or an installation'],
    ['docs/TEST-MAC-LINUX.md', 'test-mac-linux', 'Test on Mac or Linux', 'A 15-minute test that needs no assistant'],
    ['docs/LOOP_ARCHITECTURE.md', null, 'Why background workers exist', 'An early design note, on GitHub'],
    ['docs/PROVENANCE.md', null, 'Provenance', 'Where the design comes from, on GitHub'],
  ]],
];
const docs = groups.flatMap(([, d]) => d), hosted = docs.filter(d => d[1]);
const bySrc = new Map(hosted.map(d => [d[0], d]));

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const strip = h => unesc(h.replace(/<[^>]+>/g, ''));

const nav = up => `<a class="skip" href="#main">Skip to content</a><header class="studio-header"><a class="studio-brand" href="${up}index.html"><span class="studio-monogram" aria-hidden="true">HG</span><span>Hymlock Groves<small>Fear of the Dark Press</small></span></a><nav aria-label="Browse the catalog"><a href="${up}work/index.html#games">Games</a><a href="${up}work/index.html#music">Music</a><a href="${up}work/index.html#tabletop">Tabletop</a><a href="${up}work/index.html#mods">Tools</a><a href="${up}haley/index.html">Haley</a><a href="${up}ai-bus/index.html" aria-current="true">AI Bus</a><a href="${up}index.html#about">About</a></nav></header>`;
const head = (up, title, desc, path) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="icon" type="image/png" href="${up}ai-bus/icon.png"><link rel="stylesheet" href="${up}styles.css"><link rel="stylesheet" href="${up}grove.css?v=5"><link rel="stylesheet" href="${up}ai-bus/bus.css?v=3"><script src="${up}ai-bus/bus.js?v=2" defer></script><link rel="canonical" href="https://hymlock.github.io/ai-bus/docs/${path}"><meta property="og:type" content="article"><meta property="og:site_name" content="Hymlock Groves"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="https://hymlock.github.io/ai-bus/share.jpg"><meta property="og:url" content="https://hymlock.github.io/ai-bus/docs/${path}"><meta name="twitter:card" content="summary_large_image"></head><body class="studio-v2 bus-page">`;
const foot = up => `<footer class="studio-footer"><a href="${up}index.html">Hymlock Groves</a><span>Fear of the Dark Press</span><a href="${up}index.html#about">About &amp; credits</a><a href="https://github.com/Hymlock/Portable-AI-Bus">Portable AI Bus on GitHub</a></footer></body></html>\n`;
const bar = up => `<div class="bus-brand"><img src="${up}ai-bus/icon.png" width="48" height="48" alt=""><a href="${up}ai-bus/index.html">Portable AI Bus</a><span aria-hidden="true">/</span><a href="${up}ai-bus/docs/index.html">Documentation</a></div>`;
const href = (d, base) => d[1] ? `${base}${d[1]}/index.html` : repo + d[0];

const missing = [], index = [], anchors = new Map(), wanted = [];
rmSync(out, { recursive: true, force: true });
for (const [i, d] of hosted.entries()) {
  const [file, slug, title, desc] = d;
  const seen = new Map(), toc = [];
  let section = { title, id: '', text: '' };
  const sections = [section];
  const marked = new Marked({ gfm: true });
  marked.use({ renderer: {
    html: ({ text }) => esc(text),
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens), text = strip(inner);
      let id = text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
      const n = seen.get(id) ?? 0; seen.set(id, n + 1); if (n) id += `-${n}`;
      if (depth === 1) return `<h1 id="${id}">${inner}</h1>\n`;
      if (depth === 2) toc.push([id, text]);
      sections.push(section = { title: text, id, text: '' });
      return inner.includes('<a ') ? `<h${depth} id="${id}">${inner}</h${depth}>\n` : `<h${depth} id="${id}"><a class="a" href="#${id}">${inner}</a></h${depth}>\n`;
    },
    link({ href: to, tokens }) {
      const inner = this.parser.parseInline(tokens);
      if (/^https?:/.test(to)) return `<a href="${esc(to)}">${inner}</a>`;
      if (to.startsWith('#')) { wanted.push([file, slug, to.slice(1)]); return `<a href="${esc(to)}">${inner}</a>`; }
      const [path, hash] = to.split('#'), target = posix.normalize(posix.join(posix.dirname(file), path)), hit = bySrc.get(target);
      if (hit) { if (hash) wanted.push([file, hit[1], hash]); return `<a href="../${hit[1]}/index.html${hash ? '#' + hash : ''}">${inner}</a>`; }
      missing.push(`${file} -> ${target}`);
      return `<a href="${repo}${target}${hash ? '#' + hash : ''}">${inner}</a>`;
    },
    code: ({ text }) => { section.text += ' ' + text; return `<div class="code"><pre tabindex="0"><code>${esc(text)}</code></pre></div>\n`; },
  } });
  const base = marked.defaults.renderer.table;
  marked.use({ renderer: {
    table(t) { return `<div class="scroll" tabindex="0">${base.call(this, t)}</div>\n`; },
    paragraph(t) { const h = this.parser.parseInline(t.tokens); section.text += ' ' + strip(h); return `<p>${h}</p>\n`; },
  } });
  // One sentence names somebody's own assistant, which means nothing to other readers.
  let body = marked.parse(readFileSync(join(src, file), 'utf8').replace(/\r\n/g, '\n').replace('No Dot process', 'No other assistant’s process'));
  // A quote that begins with a bold label ending in a colon holds sentences to say. Each gets a copy button.
  body = body.replace(/<blockquote>\s*<p><strong>[^<]*:<\/strong>[\s\S]*?<\/blockquote>/g, b => b.replace('<blockquote>', '<blockquote class="tell">').replace(/&quot;([\s\S]*?)&quot;/g, (m, x) => `<span class="said">“<span>${x}</span>”</span>`));
  // The guide's permission text for a remote helper is a whole quote to copy.
  body = body.replace(/<blockquote>\s*<p>(On pull request NUMBER[\s\S]*?)<\/p>\s*<\/blockquote>/, '<blockquote class="tell"><p class="said"><span>$1</span></p></blockquote>');
  // Lists and tables are read for the search from the finished page.
  const parts = body.split(/(?=<h[2-6] id=")/);
  parts.forEach((p, k) => { if (sections[k]) sections[k].text = strip(p.replace(/^<h[1-6][\s\S]*?<\/h[1-6]>/, '').replace(/<\/(p|li|td|th|tr|pre)>/g, ' ')).replace(/\s+/g, ' ').trim(); });
  anchors.set(slug, new Set([...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1])));
  for (const s of sections) if (s.text) index.push({ page: title, title: s.title, url: `${slug}/index.html${s.id ? '#' + s.id : ''}`, text: s.text });
  const tocHtml = toc.length > 3 ? `<details class="toc"><summary>On this page</summary><ul>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ul></details>` : '';
  body = body.replace('</h1>', `</h1>${tocHtml}`);
  const up = '../../../', prev = hosted[i - 1], next = hosted[i + 1];
  const side = `<nav class="doc-nav" aria-label="Documentation"><details open><summary>All documentation pages</summary>${groups.map(([g, l]) => `<h2>${g}</h2><ul>${l.map(x => `<li><a href="${href(x, '../')}"${x === d ? ' aria-current="page"' : ''}>${esc(x[2])}</a></li>`).join('')}</ul>`).join('')}</details></nav>`;
  mkdirSync(join(out, slug), { recursive: true });
  writeFileSync(join(out, slug, 'index.html'), `${head(up, `${title} | Portable AI Bus`, `${desc}. Documentation of Portable AI Bus ${version}.`, slug + '/')}${nav(up)}<div class="bus in">${bar(up)}<div class="doc-wrap">${side}<main id="main" class="doc">${body}<p class="meta">This page describes version ${version}. <a href="${repo}${file}">See the original on GitHub</a>.</p><nav class="pager" aria-label="Previous and next page">${prev ? `<a href="../${prev[1]}/index.html">← ${esc(prev[2])}</a>` : '<span></span>'}${next ? `<a href="../${next[1]}/index.html">${esc(next[2])} →</a>` : ''}</nav></main></div></div>${foot(up)}`);
}
const shelf = (base, h) => groups.map(([g, l]) => `<section class="shelf"><${h}>${g}</${h}><ul>${l.map(d => `<li><a href="${href(d, base)}"><b>${esc(d[2])}</b><span>${esc(d[3])}</span></a></li>`).join('')}</ul></section>`).join('\n');
writeFileSync(join(out, 'index.html'), `${head('../../', 'Documentation | Portable AI Bus', `All guides for Portable AI Bus ${version}: installing, using, specialists, joint voice, remote helpers and testing.`, '')}${nav('../../')}<main id="main" class="bus in">${bar('../../')}<div class="sec"><h1>Documentation</h1><p class="intro">Everything here describes version ${version}. If you are new, begin with <a href="start-here/index.html">Start here</a>.</p><div class="search" hidden><label for="doc-search">Search all pages</label><input id="doc-search" type="search" autocomplete="off" data-index="search.json"><span id="search-state" role="status"></span></div><ul id="hits" class="hits"></ul>${shelf('', 'h2')}</div></main>${foot('../../')}`);
writeFileSync(join(out, 'search.json'), JSON.stringify(index));

const landing = join(site, 'ai-bus', 'index.html');
const page = readFileSync(landing, 'utf8'), a = '<!-- docs:start -->', b = '<!-- docs:end -->';
if (!page.includes(a) || !page.includes(b)) throw new Error('The markers for the documentation list are missing in ai-bus/index.html.');
writeFileSync(landing, page.slice(0, page.indexOf(a) + a.length) + '\n' + shelf('docs/', 'h3') + '\n' + page.slice(page.indexOf(b)));

const broken = wanted.filter(([, s, h]) => !anchors.get(s)?.has(h));
console.log(`${hosted.length} pages, ${index.length} sections, version ${version}`);
if (missing.length) console.log('Linked to GitHub instead:', missing.join(', '));
if (broken.length) { console.error('Broken anchors:', JSON.stringify(broken)); process.exitCode = 1; }
