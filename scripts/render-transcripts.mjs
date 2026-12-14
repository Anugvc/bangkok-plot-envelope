// Render the published Claude Code transcripts (JSONL) as readable HTML pages.
// Usage, from the repo root: node scripts/render-transcripts.mjs transcripts public/transcripts
// The raw JSONL files in transcripts/ are the record; these pages are a view of the same
// conversation lines (user, assistant, tool calls and results). Bookkeeping records that
// Claude Code also writes to the file (request logs, file-history snapshots) are not shown.
import fs from 'node:fs';
import path from 'node:path';

const [inDir, outDir] = process.argv.slice(2);
if (!inDir || !outDir) throw new Error('usage: render-transcripts.mjs <transcripts dir> <out dir>');

const REPO_RAW = 'https://raw.githubusercontent.com/Anugvc/bangkok-plot-envelope/main/transcripts/';
const REPO_TREE = 'https://github.com/Anugvc/bangkok-plot-envelope/tree/main/transcripts';

const SESSIONS = [
  {
    id: '44e95646-20d2-4d28-8a09-867eea7e0b89',
    page: 'session-1.html',
    title: 'Transcript 1: connecting to the MCP server, starting the assignment, research and planning',
    subagents: true,
  },
  {
    id: 'b9c45608-b8b8-46dc-ad70-be2d9f554c9e',
    page: 'session-2.html',
    title: 'Transcript 2: questioning the building-type scope (planning)',
    subagents: false,
  },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ist = (ts) =>
  ts
    ? new Date(ts).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) + ' IST'
    : '';
const firstLine = (s, n = 110) => {
  const l = String(s).trim().split('\n')[0];
  return l.length > n ? l.slice(0, n) + '…' : l;
};

function resultText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return JSON.stringify(content, null, 2);
  return content
    .map((b) => (b.type === 'text' ? b.text : b.type === 'image' ? '[image: not shown in this view; it is in the raw file]' : JSON.stringify(b, null, 2)))
    .join('\n');
}

function render(lines) {
  const out = [];
  let turns = 0;
  for (const line of lines) {
    if (!line) continue;
    const o = JSON.parse(line);
    if (o.isSidechain) continue;
    const when = `<span class="ts">${esc(ist(o.timestamp))}</span>`;
    if (o.type === 'attachment' && o.attachment?.type === 'queued_command') {
      const p = o.attachment.prompt ?? '';
      out.push(`<details class="auto"><summary>${when} Claude Code (automatic message): ${esc(firstLine(p))}</summary><pre>${esc(p)}</pre></details>`);
      continue;
    }
    if (o.type !== 'user' && o.type !== 'assistant') continue;
    const content = o.message?.content;
    const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
    for (const b of blocks) {
      if (o.type === 'user' && b.type === 'text') {
        if (b.text.startsWith('<system-reminder>') && !o.origin) continue;
        const human = o.origin?.kind === 'human' || (!o.isMeta && !o.origin && !b.text.startsWith('<'));
        if (human) {
          turns++;
          out.push(`<section class="msg user"><div class="who">User ${when}</div><pre>${esc(b.text)}</pre></section>`);
        } else {
          out.push(`<details class="auto"><summary>${when} Claude Code (automatic message): ${esc(firstLine(b.text))}</summary><pre>${esc(b.text)}</pre></details>`);
        }
      } else if (o.type === 'user' && b.type === 'tool_result') {
        const t = resultText(b.content);
        out.push(`<details class="tool result"><summary>${when} Tool result${b.is_error ? ' (error)' : ''}: ${esc(firstLine(t))}</summary><pre>${esc(t)}</pre></details>`);
      } else if (o.type === 'assistant' && b.type === 'text' && b.text.trim()) {
        out.push(`<section class="msg claude"><div class="who">Claude ${when}</div><pre>${esc(b.text)}</pre></section>`);
      } else if (o.type === 'assistant' && b.type === 'thinking' && b.thinking) {
        out.push(`<details class="think"><summary>${when} Claude's thinking: ${esc(firstLine(b.thinking))}</summary><pre>${esc(b.thinking)}</pre></details>`);
      } else if (o.type === 'assistant' && b.type === 'tool_use') {
        const d = b.input?.description || b.input?.command || b.input?.prompt || b.input?.url || b.input?.query || '';
        out.push(`<details class="tool call"><summary>${when} Tool call: <b>${esc(b.name)}</b> ${esc(firstLine(d))}</summary><pre>${esc(JSON.stringify(b.input, null, 2))}</pre></details>`);
      }
    }
  }
  return { html: out.join('\n'), turns };
}

const CSS = `
:root{--bg:#fbfbfa;--fg:#1d1d1b;--mute:#6b6b66;--line:#e2e1dc;--user:#eef3fb;--claude:#ffffff;--auto:#f4f3ef;--accent:#2f5fb3}
@media (prefers-color-scheme:dark){:root{--bg:#161615;--fg:#e9e8e4;--mute:#a09f99;--line:#33332f;--user:#1c2636;--claude:#1f1f1d;--auto:#1b1b19;--accent:#8fb0ec}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}h1{font-size:1.35rem;margin:0 0 8px}a{color:var(--accent)}
.meta{color:var(--mute);font-size:.9rem;margin-bottom:20px}.meta li{margin:2px 0}
pre{white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere;margin:6px 0 0;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.msg{border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin:12px 0}.msg pre{font:14px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
.user{background:var(--user)}.claude{background:var(--claude)}.who{font-weight:600;font-size:.85rem}.ts{color:var(--mute);font-weight:400;margin-right:6px}
details{border:1px solid var(--line);border-radius:6px;margin:6px 0;background:var(--auto)}summary{cursor:pointer;padding:6px 10px;font-size:.85rem;color:var(--mute);overflow-wrap:anywhere}
details pre{padding:0 10px 10px;max-height:70vh;overflow:auto}details[open] summary{color:var(--fg)}
table{border-collapse:collapse;width:100%;font-size:.9rem}td,th{border-bottom:1px solid var(--line);padding:6px 4px;text-align:left;vertical-align:top}
`;

const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${CSS}</style></head><body><main>${body}</main></body></html>
`;

const redactionNote = `<li>Redactions (the only changes to the raw files; every one is listed in <a href="${REPO_RAW}redaction-log.json">redaction-log.json</a>): the assignment access key; the candidate's work email; the name of the candidate's current employer, including work GitHub account names and a work plugin's name; the work Claude account and organisation ids; and, in transcript 2 only, one command output that listed the home folder's personal and work files.</li>`;

fs.mkdirSync(outDir, { recursive: true });
const index = [];

for (const s of SESSIONS) {
  const file = `${s.id}.jsonl`;
  const lines = fs.readFileSync(path.join(inDir, file), 'utf8').split('\n');
  const stamps = lines.filter(Boolean).map((l) => JSON.parse(l).timestamp).filter(Boolean).sort();
  const { html, turns } = render(lines);
  let sub = '';
  if (s.subagents) {
    const rows = [];
    const dir = path.join(inDir, s.id, 'subagents');
    const walk = (d) =>
      fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    for (const f of walk(dir).filter((f) => f.endsWith('.jsonl')).sort()) {
      const rel = path.relative(inDir, f).split(path.sep).join('/');
      const metaPath = f.replace(/\.jsonl$/, '.meta.json');
      const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
      const kb = Math.round(fs.statSync(f).size / 1024);
      const label = meta.description || (rel.endsWith('journal.jsonl') ? 'Workflow journal (each agent\'s returned result)' : rel.split('/').pop());
      rows.push(`<tr><td>${esc(label)}</td><td><a href="${REPO_RAW}${rel}">${esc(rel.split('/').slice(2).join('/'))}</a></td><td>${kb} KB</td></tr>`);
    }
    sub = `<h2>Research sub-agent transcripts (raw)</h2><p class="meta">The research and verification in this session ran in ${rows.filter((r) => !r.includes('journal.jsonl')).length} sub-agents, three of them alone and the rest inside ${rows.filter((r) => r.includes('journal.jsonl')).length} workflows. Their raw transcripts follow, with the same redactions.</p><table><tr><th>Task</th><th>Raw file</th><th>Size</th></tr>${rows.join('')}</table>`;
  }
  const head = `<h1>${esc(s.title)}</h1><ul class="meta">
<li>Claude Code session <code>${s.id}</code>, ${esc(ist(stamps[0]))} to ${esc(ist(stamps[stamps.length - 1]))}. ${turns} messages typed by the user.</li>
<li>Raw transcript: <a href="${REPO_RAW}${file}">${file}</a> (JSONL, exactly as Claude Code wrote it, apart from the redactions below). All files: <a href="${REPO_TREE}">transcripts/</a>.</li>
${redactionNote}
<li>This page shows the conversation: the user's messages, Claude's replies and thinking, and every tool call and result (click to expand). Messages Claude Code added by itself, such as sub-agent reports, are marked as automatic. The raw file also holds Claude Code's bookkeeping records, which this page leaves out.</li></ul>`;
  fs.writeFileSync(path.join(outDir, s.page), page(s.title, head + sub + '<h2>Conversation</h2>' + html));
  index.push(`<li><a href="${s.page}">${esc(s.title)}</a> (<a href="${REPO_RAW}${file}">raw JSONL</a>)</li>`);
}

fs.writeFileSync(
  path.join(outDir, 'index.html'),
  page('Transcripts', `<h1>Transcripts</h1><ul>${index.join('')}</ul><ul class="meta">${redactionNote}<li>All raw files: <a href="${REPO_TREE}">transcripts/ in the repo</a>.</li></ul>`),
);
console.log('rendered', SESSIONS.length, 'sessions to', outDir);
