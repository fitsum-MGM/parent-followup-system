import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join } from 'path';

function walk(dir) {
    const files = [];
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) files.push(...walk(full));
        else if (full.endsWith('MessagesScreen.jsx')) files.push(full);
    }
    return files;
}

const files = walk('./screens');
let count = 0;

for (const file of files) {
    let original = readFileSync(file, 'utf8');
    let updated = original;

    // Fix scroll view squishing bug by removing justifyContent: 'flex-end'
    updated = updated.replace(/justifyContent:\s*'flex-end'/g, '');
    
    // Cleanup any lingering commas from style objects
    updated = updated.replace(/,\s*}/g, ' }');

    // Inject spacer to force bottom alignment cleanly on Web
    updated = updated.replace(
        /(<ScrollView[^>]*>)\s*({[^}]+\.length\s*===\s*0)/g,
        "$1\n                        <View style={{ flex: 1 }} />\n                        $2"
    );
    
    if (updated !== original) {
        writeFileSync(file, updated, 'utf8');
        console.log('Fixed chat layout in', file);
        count++;
    }
}

console.log(`\nFixed ${count} Message Screens.`);
