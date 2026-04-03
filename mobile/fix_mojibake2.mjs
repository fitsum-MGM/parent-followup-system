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

// Complete Mojibake mapping based on grep results extending the previous
const mappings = {
    // School / Environment
    'ðŸ ›ï¸ ': '🏫', 
    'ðŸ «': '🏫',     // School (alternate)
    'ðŸ   ': '🏢',    // Office/Room
    'ðŸ ›': '🛏️',     // Bed/Dorm
    
    // People
    'ðŸ‘¨â€ ðŸ «': '👨‍🏫',
    'ðŸ‘¨â€ ðŸŽ“': '👨‍🎓',
    'ðŸ‘¨â€ ðŸ‘©â€ ðŸ‘§': '👨‍👩‍👧',
    'ðŸŽ“': '🎓',     // Graduation Cap
    
    // UI Icons
    'âš¡': '⚡',      
    'â† ': '←',
    'ðŸ’¬': '💬',     // Chat Bubble
    'ðŸ“¢': '📣',     // Megaphone
    'ðŸ“¬': '📫',     // Mailbox
    'ðŸ›¡ï¸ ': '🛡️',   // Shield
    'ðŸŒŸ': '🌟',     // Star

    // Education/Academic
    'ðŸ“š': '📚',     // Books
    'ðŸ“–': '📖',     // Open Book
    'ðŸ“ˆ': '📈',     // Chart Up
    'ðŸ“Š': '📊',     // Bar Chart
    'ðŸ“ ': '📝',     // Memo/Notes
    'ðŸ“‹': '📋',     // Clipboard
    'ðŸ“…': '📅',     // Calendar Day
    'ðŸ“†': '📆',     // Calendar Month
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
        console.log('Fixed additional mojibake in:', file);
        count++;
    }
}
console.log(`\nFixed extended encoding mojibake in ${count} files.`);
