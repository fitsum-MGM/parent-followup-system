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

// Mojibake mapping based on Ethiopian high school app context and common React Native dashboard templates
const mappings = {
    // Dashboards
    'ðŸ ›ï¸ ': '🏫', // School 
    'âš¡': '⚡',      // Lightning bolt (Quick Access)
    'ðŸ‘¨â€ ðŸ «': '👨‍🏫', // Teacher
    'ðŸ‘¨â€ ðŸŽ“': '👨‍🎓', // Student
    'ðŸ‘¨â€ ðŸ‘©â€ ðŸ‘§': '👨‍👩‍👧', // Parent
    'ðŸ“š': '📚',     // Books
    'ðŸ“ˆ': '📈',     // Chart
    
    // Back buttons
    'â† ': '←',
};

const files = walk(SCREENS_DIR);
let count = 0;

for (const file of files) {
    const original = readFileSync(file, 'utf8');
    let updated = original;
    
    for (const [bad, good] of Object.entries(mappings)) {
        updated = updated.split(bad).join(good);
    }
    
    if (updated !== original) {
        writeFileSync(file, updated, 'utf8');
        console.log('Fixed mojibake in:', file);
        count++;
    }
}
console.log(`\nFixed encoding mojibake in ${count} files.`);
