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
let countDash = 0;
let countStudents = 0;

for (const file of files) {
    let original = readFileSync(file, 'utf8');
    let updated = original;

    // 1. Fix ActionGrid on Dashboards
    if (file.includes('Dashboard')) {
        updated = updated.replace(
            /actionGrid:\s*{[^}]+}/,
            "actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, justifyContent: 'flex-start' }"
        );
        updated = updated.replace(
            /actionButton:\s*{[^}]+}/,
            "actionButton: { width: '22%', minWidth: 70, maxWidth: 90, alignItems: 'center', marginBottom: 15 }"
        );
        // Also fix scrollContent to have flexGrow
        updated = updated.replace(
            /scrollContent:\s*{\s*(?:flexGrow:\s*1,\s*)?paddingHorizontal/,
            "scrollContent: { flexGrow: 1, paddingHorizontal"
        );
        if (updated !== original) {
            countDash++;
        }
    }

    // 2. Fix Student Lists (Badges and flex layouts)
    if (file.includes('StudentsScreen')) {
        updated = updated.replace(
            /<Text style={\[s\.badgeText, { color: '#60a5fa' }\]}>Grade {sItem\.grade_level[^<]+<\/Text>/g,
            "<Text style={[s.badgeText, { color: '#60a5fa' }]} numberOfLines={1} adjustsFontSizeToFit>Grade {sItem.grade_level ? String(sItem.grade_level).replace(/grade\\s*/i, '') : '-'}</Text>"
        );
        updated = updated.replace(
            /cardTitleInfo:\s*{\s*([^}]+)}/,
            "cardTitleInfo: { flex: 1, marginRight: 10 }"
        );
        updated = updated.replace(
            /badges:\s*{\s*([^}]+)}/,
            "badges: { flexShrink: 0, alignItems: 'flex-end', gap: 4 }"
        );
        if (updated !== original) {
            countStudents++;
        }
    }

    if (updated !== original) {
        writeFileSync(file, updated, 'utf8');
    }
}
console.log(`\nFixed layout on ${countDash} Dashboards and ${countStudents} Student List Screens.`);
