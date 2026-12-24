#!/usr/bin/env node
/**
 * Zero-dependency desensitization check for Markdown files under docs/.
 *
 * Usage:
 *   node scripts/check-desensitize.mjs             # scan docs/
 *   node scripts/check-desensitize.mjs --self-test # run in-memory rule self-test
 *
 * Only Node.js built-in modules are used.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..');
const DOCS_DIR = join(REPO_ROOT, 'docs');

const EXCLUDED_DOC_DIRS = new Set([
  join('.vitepress', 'dist'),
  join('.vitepress', 'cache'),
]);

// Opt-out markers. \b also allows code-comment variants such as
// `// desensitize-ignore-line` in addition to the documented HTML comment form.
const IGNORE_LINE_RE = /\bdesensitize-ignore-line\b/;
const IGNORE_NEXT_LINE_RE = /\bdesensitize-ignore-next-line\b/;

const PRIMER_RE = /[ACGTUacgtu]{18,}/g;
const PHONE_RE = /(?<!\d)1[3-9]\d{9}(?!\d)/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const LAB_KEYWORDS = [
  '摇床密码',
  '冰箱密码',
  '门禁密码',
  '合成订单',
  '迈维-样本',
  '迈维-空代',
  '气候室药用菊花品种统计',
];

const ALLOWED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
]);
const ALLOWED_EMAIL_ADDRESSES = new Set([
  'noreply@github.com',
]);

const CATEGORY_DESCRIPTIONS = {
  'primer-sequence': 'possible primer/nucleotide sequence (>= 18 bp)',
  'phone-number': 'mainland China mobile phone number',
  'email-address': 'private email address',
  'lab-keyword': 'lab private/password keyword',
};

function colorEnabledFor(stream) {
  if ('NO_COLOR' in process.env) return false;
  if (process.env.FORCE_COLOR !== undefined && process.env.FORCE_COLOR !== '0') return true;
  if (process.env.GITHUB_ACTIONS === 'true') return true;
  return Boolean(stream && stream.isTTY);
}

function paint(text, code, stream = process.stdout) {
  return colorEnabledFor(stream) ? `\x1b[${code}m${text}\x1b[0m` : text;
}

function redactPrimer(sequence) {
  const length = sequence.length;
  if (length <= 8) return `${'*'.repeat(length)} (len=${length})`;
  return `${sequence.slice(0, 4)}...${sequence.slice(-4)} (len=${length})`;
}

function redactPhone(phone) {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function redactEmail(email) {
  const at = email.lastIndexOf('@');
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf('.');
  const tld = dot >= 0 ? domain.slice(dot) : '';
  return `${local.slice(0, 2)}***@${domain.slice(0, 2)}***${tld}`;
}

function redactKeyword(keyword) {
  if (keyword.length <= 2) return '***';
  return `${keyword[0]}***${keyword[keyword.length - 1]}`;
}

function isAllowedEmail(email) {
  const lower = email.toLowerCase();
  if (ALLOWED_EMAIL_ADDRESSES.has(lower)) return true;
  const at = lower.lastIndexOf('@');
  if (at === -1) return false;
  const domain = lower.slice(at + 1);
  return ALLOWED_EMAIL_DOMAINS.has(domain) || domain.endsWith('.example');
}

function isIgnoredLine(lines, index) {
  if (IGNORE_LINE_RE.test(lines[index])) return true;
  if (index > 0 && IGNORE_NEXT_LINE_RE.test(lines[index - 1])) return true;
  return false;
}

function scanText(text) {
  const lines = text.split(/\r?\n/);
  const issues = [];

  const pushIssue = (lineIndex, columnIndex, category, redacted) => {
    issues.push({
      line: lineIndex + 1,
      column: columnIndex + 1,
      category,
      redacted,
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isIgnoredLine(lines, i)) continue;

    PRIMER_RE.lastIndex = 0;
    for (const match of line.matchAll(PRIMER_RE)) {
      pushIssue(i, match.index ?? 0, 'primer-sequence', redactPrimer(match[0]));
    }

    PHONE_RE.lastIndex = 0;
    for (const match of line.matchAll(PHONE_RE)) {
      pushIssue(i, match.index ?? 0, 'phone-number', redactPhone(match[0]));
    }

    EMAIL_RE.lastIndex = 0;
    for (const match of line.matchAll(EMAIL_RE)) {
      const email = match[0];
      if (isAllowedEmail(email)) continue;
      pushIssue(i, match.index ?? 0, 'email-address', redactEmail(email));
    }

    for (const keyword of LAB_KEYWORDS) {
      let fromIndex = 0;
      while (fromIndex <= line.length) {
        const index = line.indexOf(keyword, fromIndex);
        if (index === -1) break;
        pushIssue(i, index, 'lab-keyword', redactKeyword(keyword));
        fromIndex = index + keyword.length;
      }
    }
  }

  return issues;
}

function collectMarkdownFiles(dir, relativeDir = '') {
  const files = [];
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => {
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  for (const entry of entries) {
    const relPath = relativeDir ? join(relativeDir, entry.name) : entry.name;
    if (entry.isDirectory()) {
      if (EXCLUDED_DOC_DIRS.has(relPath)) continue;
      files.push(...collectMarkdownFiles(join(dir, entry.name), relPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      files.push({
        fullPath: join(dir, entry.name),
        displayPath: `docs/${relPath.split(sep).join('/')}`,
      });
    }
  }

  return files;
}

function runScan() {
  let files;
  try {
    files = collectMarkdownFiles(DOCS_DIR);
  } catch (error) {
    console.error(paint(`FAIL  Cannot read docs directory: ${DOCS_DIR}`, '31', process.stderr));
    console.error(String(error?.message ?? error));
    return 1;
  }

  const findings = [];
  let unreadableFiles = 0;

  for (const file of files) {
    let text;
    try {
      text = readFileSync(file.fullPath, 'utf8');
    } catch (error) {
      unreadableFiles += 1;
      console.error(
        paint(`ERROR  Cannot read ${file.displayPath}: ${error?.message ?? error}`, '31', process.stderr),
      );
      continue;
    }

    for (const issue of scanText(text)) {
      findings.push({ ...file, ...issue });
    }
  }

  if (unreadableFiles > 0) {
    console.error(
      paint(`FAIL  Desensitization check could not read ${unreadableFiles} file(s).`, '31', process.stderr),
    );
    return 1;
  }

  if (findings.length === 0) {
    console.log(
      paint(
        `PASS  Desensitization check passed: ${files.length} markdown file(s) scanned, 0 issue(s).`,
        '32',
      ),
    );
    return 0;
  }

  const filesWithFindings = new Set(findings.map((item) => item.displayPath)).size;
  console.error(
    paint(
      `FAIL  Desensitization check failed: ${findings.length} issue(s) found in ${filesWithFindings} of ${files.length} markdown file(s).`,
      '31',
      process.stderr,
    ),
  );

  for (const finding of findings) {
    const location = `${finding.displayPath}:${finding.line}:${finding.column}`;
    const description = CATEGORY_DESCRIPTIONS[finding.category] ?? 'potential sensitive content';
    console.error(
      `  ${location}  [${finding.category}]  "${finding.redacted}"  — ${description}`,
    );
  }

  console.error('');
  console.error(
    '  Fix: remove or redact the flagged content. If this is a verified false positive, add ' +
      '`<!-- desensitize-ignore-line -->` to the line (or `<!-- desensitize-ignore-next-line -->` ' +
      'on the preceding line).',
  );

  return 1;
}

function runSelfTest() {
  const results = [];
  const assert = (name, condition) => {
    results.push({ name, passed: Boolean(condition) });
  };

  const primer17 = 'ACGT'.repeat(4) + 'A';
  const primer18 = 'ACGT'.repeat(4) + 'AC';
  const primer20 = 'acgu'.repeat(5);

  assert(
    'primer >= 18 bp is flagged',
    scanText(`> ${primer20}`).some((issue) => issue.category === 'primer-sequence'),
  );
  assert(
    'primer exactly 18 bp is flagged once',
    scanText(primer18).filter((issue) => issue.category === 'primer-sequence').length === 1,
  );
  assert('primer < 18 bp is not flagged', scanText(primer17).length === 0);
  assert(
    'inline ignore-line marker suppresses primer',
    scanText(`${primer20} <!-- desensitize-ignore-line -->`).length === 0,
  );
  assert(
    'ignore-next-line marker suppresses next line',
    scanText(`<!-- desensitize-ignore-next-line -->\n${primer20}`).length === 0,
  );
  assert(
    'code-comment ignore marker suppresses line',
    scanText(`// ${primer20} desensitize-ignore-line`).length === 0,
  );
  assert(
    'ignore marker only applies to its own line',
    scanText(`${primer20} <!-- desensitize-ignore-line -->\n${primer18}`).length === 1,
  );
  assert(
    'ignore-next-line does not skip two lines later',
    scanText(`<!-- desensitize-ignore-next-line -->\nclean\n${primer20}`).length === 1,
  );

  assert(
    'standalone mainland mobile number is flagged',
    scanText('联系电话：13812345678。').some((issue) => issue.category === 'phone-number'),
  );
  assert(
    'phone number adjacent to Chinese text is flagged',
    scanText('电话13812345678').some((issue) => issue.category === 'phone-number'),
  );
  assert(
    'phone regex respects digit boundaries',
    scanText('138123456789').length === 0 && scanText('8613812345678').length === 0,
  );

  assert(
    'private email address is flagged',
    scanText('联系 researcher@lab.edu.cn').some((issue) => issue.category === 'email-address'),
  );
  assert('example.com placeholder email is allowed', scanText('user@example.com').length === 0);
  assert('noreply@github.com is allowed', scanText('noreply@github.com').length === 0);
  const emailIssue = scanText('first.last+tag@plantlab.org.cn')[0];
  assert(
    'email redaction masks local and domain',
    Boolean(emailIssue) &&
      emailIssue.category === 'email-address' &&
      !emailIssue.redacted.includes('first.last') &&
      emailIssue.redacted.includes('***@'),
  );

  for (const keyword of LAB_KEYWORDS) {
    assert(
      `lab keyword "${redactKeyword(keyword)}" is flagged`,
      scanText(`记录：${keyword}`).some((issue) => issue.category === 'lab-keyword'),
    );
  }
  assert(
    'lab keyword line can be opted out',
    scanText('不含试剂合成订单 <!-- desensitize-ignore-line -->').length === 0,
  );
  assert(
    'raw lab keyword without marker is still flagged',
    scanText('不含试剂合成订单').some((issue) => issue.category === 'lab-keyword'),
  );

  const primerIssue = scanText(primer20)[0];
  assert(
    'primer redaction preserves length but hides full sequence',
    Boolean(primerIssue) &&
      primerIssue.redacted.includes('(len=20)') &&
      !primerIssue.redacted.toUpperCase().includes(primer20.toUpperCase()),
  );
  const phoneIssue = scanText('13812345678')[0];
  assert(
    'phone redaction masks middle digits',
    Boolean(phoneIssue) && phoneIssue.redacted === '138****5678',
  );
  const keywordIssue = scanText('摇床密码')[0];
  assert(
    'keyword redaction hides full keyword',
    Boolean(keywordIssue) && keywordIssue.redacted === '摇***码',
  );

  const multi = scanText(`${primer18} 13812345678 researcher@lab.edu.cn 摇床密码`);
  const categories = new Set(multi.map((issue) => issue.category));
  assert(
    'multiple categories on one line are all reported',
    ['primer-sequence', 'phone-number', 'email-address', 'lab-keyword'].every((category) =>
      categories.has(category),
    ),
  );

  const failed = results.filter((result) => !result.passed);
  if (failed.length === 0) {
    console.log(paint(`PASS  Self-test passed: ${results.length} assertion(s).`, '32'));
    return true;
  }

  console.error(
    paint(`FAIL  Self-test failed: ${failed.length} of ${results.length} assertion(s).`, '31', process.stderr),
  );
  for (const failure of failed) {
    console.error(`  - ${failure.name}`);
  }
  return false;
}

if (process.argv.includes('--self-test')) {
  process.exitCode = runSelfTest() ? 0 : 1;
} else {
  process.exitCode = runScan();
}
