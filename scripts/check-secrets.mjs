#!/usr/bin/env node
/**
 * Fails if a tracked file looks like it contains a secret, or if a secret file is tracked.
 * Runs in CI on every pull request. GitHub push protection is the second line of defence.
 *
 * Patterns are assembled from pieces so this file never matches itself.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const BINARY = /\.(png|jpe?g|gif|webp|ico|ttf|otf|woff2?|db|sqlite|zip|gz|pdf)$/i;

/** Files that must never be committed, whatever they contain. */
const FORBIDDEN_FILES = [
  { name: 'environment file', test: (f) => /(^|\/)\.env(\..+)?$/.test(f) && !f.endsWith('.env.example') },
  { name: 'Apple private key (.p8)', test: (f) => f.endsWith('.p8') },
  { name: 'certificate bundle (.p12)', test: (f) => f.endsWith('.p12') },
  { name: 'provisioning profile', test: (f) => f.endsWith('.mobileprovision') },
  { name: 'Android keystore', test: (f) => /\.(jks|keystore)$/.test(f) },
  { name: 'Google service file', test: (f) => /(^|\/)(google-services\.json|GoogleService-Info\.plist)$/.test(f) },
];

/** Base64 forms of a word at each of the three byte alignments, as it would appear inside a JWT payload. */
function base64Variants(word) {
  return [0, 1, 2].map((shift) => {
    const encoded = Buffer.from('x'.repeat(shift) + word).toString('base64');
    const start = Math.ceil((shift * 4) / 3);
    const end = Math.floor(((shift + word.length) * 4) / 3);
    return encoded.slice(start, end);
  });
}

const serviceRole = ['service', 'role'].join('_');
const CONTENT_PATTERNS = [
  { name: 'Supabase secret key', re: new RegExp(['sb', 'secret'].join('_') + '_[A-Za-z0-9_-]{16,}') },
  {
    name: 'Supabase service-role JWT',
    re: new RegExp(
      'eyJ[A-Za-z0-9_-]{8,}\\.[A-Za-z0-9_-]*(' + base64Variants(`"role":"${serviceRole}"`).join('|') + ')',
    ),
  },
  { name: 'private key block', re: new RegExp('-----BEGIN ' + '(RSA |EC |OPENSSH |DSA |)PRIVATE ' + 'KEY-----') },
  {
    name: 'service-role key assignment',
    re: new RegExp(serviceRole.toUpperCase() + '(_KEY)?\\s*[=:]\\s*["\']?[A-Za-z0-9._-]{20,}'),
  },
  { name: 'Expo access token assignment', re: new RegExp('EXPO' + '_TOKEN\\s*[=:]\\s*["\']?[A-Za-z0-9_-]{20,}') },
];

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const problems = [];

for (const file of files) {
  for (const rule of FORBIDDEN_FILES) {
    if (rule.test(file)) problems.push(`${file}: ${rule.name} must not be committed`);
  }
  if (BINARY.test(file)) continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue; // deleted in the working tree
  }
  text.split('\n').forEach((line, index) => {
    for (const { name, re } of CONTENT_PATTERNS) {
      if (re.test(line)) problems.push(`${file}:${index + 1}: looks like a ${name}`);
    }
  });
}

if (problems.length > 0) {
  console.error('Secret check failed:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nRemove the value, rotate it if it was ever pushed, and see SECURITY.md.');
  process.exit(1);
}
console.log(`Secret check passed (${files.length} tracked files).`);
