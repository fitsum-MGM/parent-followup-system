import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join, extname } from 'path';

const SCREENS_DIR = './screens';

function walk(dir) {
    const files = [];
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) files.push(...walk(full));
        else if (extname(full) === '.jsx' || extname(full) === '.js') files.push(full);
    }
    return files;
}

const files = walk(SCREENS_DIR);
let results = [];

for (const file of files) {
    const content = readFileSync(file, 'utf8');
    // Find patterns like: >text   < (direct text in View-like thing)
    // Look for `>` at end of line followed by raw text on next line
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // Check for `{x} {y}` patterns in JSX (space between two JSX expressions - often generates a text node)
        if (/\{[^}]+\}\s+\{[^}]+\}/.test(line) && !line.trim().startsWith('//') && !line.trim().startsWith('*')) {
            results.push({ file, line: i+1, content: line.trim() });
        }
        // Check for name.first_name} {profile - space literal
        if (/\}\s+\{/.test(line) && line.includes('profile') && !line.trim().startsWith('//')) {
            results.push({ file, line: i+1, content: 'SPACE_TEXT: ' + line.trim() });
        }
    }
}

console.log('Potential text-node issues:');
for (const r of results) {
    console.log(`${r.file}:${r.line}  ${r.content.substring(0, 100)}`);
}
