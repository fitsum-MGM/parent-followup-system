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

// Pattern: {expr1} {expr2} inside JSX — wrap expr1 + ' ' + expr2 in a template literal
// We fix: `>{something} {something}<` → >{`${something} ${something}`}<
function fixSpacedJsxExpressions(content) {
    // Match: {expr1} {expr2} where there's a literal space between curly groups
    // Limited to cases where the outer context is clearly inside a JSX text node (between > and <)
    // Fix: {a.b} {c.d} → {[a.b, c.d].filter(Boolean).join(' ')}
    return content.replace(
        /\{([a-zA-Z_$.?[\]'"\w\s|]+)\}\s+\{([a-zA-Z_$.?[\]'"\w\s|]+)\}/g,
        (match, expr1, expr2) => {
            // Only fix name-like patterns (first_name, last_name etc)
            if ((expr1.includes('first_name') || expr1.includes('user_first') || expr1.includes('selectedParent')) &&
                (expr2.includes('last_name') || expr2.includes('user_last'))) {
                return `{[${expr1.trim()}, ${expr2.trim()}].filter(Boolean).join(' ')}`;
            }
            if (expr1.includes('.first_name') && expr2.includes('.last_name')) {
                return `{[${expr1.trim()}, ${expr2.trim()}].filter(Boolean).join(' ')}`;
            }
            return match;
        }
    );
}

const files = walk(SCREENS_DIR);
let count = 0;
for (const file of files) {
    const original = readFileSync(file, 'utf8');
    const updated = fixSpacedJsxExpressions(original);
    if (updated !== original) {
        writeFileSync(file, updated, 'utf8');
        console.log('Fixed:', file);
        count++;
    }
}
console.log(`\nDone. Fixed ${count} files.`);
