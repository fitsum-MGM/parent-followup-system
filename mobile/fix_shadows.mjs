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

/**
 * Replaces "shadow*"-style object literal groups with boxShadow.
 * Handles cases like:
 *   shadowColor: '#000', shadowOffset: { width: 0, height: N }, shadowOpacity: X, shadowRadius: Y,
 */
function replaceShadowProps(content) {
    // Match: shadowColor: 'X', shadowOffset: { width: W, height: H }, shadowOpacity: O, shadowRadius: R,
    // (with optional whitespace/newlines between)
    const shadowPropRegex = /shadowColor:\s*['"]([^'"]+)['"]\s*,\s*shadowOffset:\s*\{[^}]*height:\s*([\d.-]+)[^}]*\}\s*,\s*shadowOpacity:\s*([\d.]+)\s*,\s*shadowRadius:\s*([\d.]+)\s*,?/g;

    return content.replace(shadowPropRegex, (match, color, height, opacity, radius) => {
        const r = Math.round(opacity * 255);
        const shadowVal = `'0px ${height}px ${radius}px rgba(0,0,0,${opacity})'`;
        return `boxShadow: ${shadowVal},`;
    });
}

function replaceTextShadow(content) {
    // Match textShadowColor, textShadowOffset, textShadowRadius all together
    const textShadowRegex = /textShadowColor:\s*([^,]+),\s*textShadowOffset:\s*\{[^}]+\}\s*,\s*textShadowRadius:\s*([\d.]+)/g;
    return content.replace(textShadowRegex, (match, color, radius) => {
        const c = color.trim();
        return `textShadow: \`0 0 ${radius}px \${${c.replace(/['"]/g, '')}}\``;
    });
}

function removeHeightSpacer(content) {
    // Remove standalone spacer views like <View style={{ height: 60 }} />
    return content.replace(/<View\s+style=\{\{?\s*height:\s*\d+\s*\}?\}\s*\/>/g, '');
}

const files = walk(SCREENS_DIR);
let count = 0;
for (const file of files) {
    let original = readFileSync(file, 'utf8');
    let updated = replaceShadowProps(original);
    updated = removeHeightSpacer(updated);
    if (updated !== original) {
        writeFileSync(file, updated, 'utf8');
        console.log('Fixed:', file);
        count++;
    }
}
console.log(`\nDone. Fixed ${count} files.`);
