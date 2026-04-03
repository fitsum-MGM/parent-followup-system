const fs = require('fs');
const path = require('path');

const SCREENS_DIR = path.join(__dirname, 'screens');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

function checkFile(filePath) {
    if (!filePath.endsWith('.jsx')) return;
    const lines = fs.readFileSync(filePath, 'utf8').split('\n');

    let inTagContent = false;
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if(!line) continue;
        
        // This is a crude heuristic looking for stray text characters immediately following a closing tag
        // or stray text on a line by itself without being enclosed in <Text>
        
        // Check for specific known stray characters
        if (line === ';' || line === '}' || line.startsWith('] ;')) {
             console.log(`[?] Possible stray char at ${filePath}:${i + 1} -> ${line}`);
        }
        
        // Check for text between tags that isn't wrapped in Text
        const strayTextRegex = />\s*([a-zA-Z0-9_\-\.\,\;\:]+)\s*</g;
        let match;
        while ((match = strayTextRegex.exec(line)) !== null) {
            // Check if the previous tag was <Text> or the next tag is </Text>
            // This is imperfect but catches obvious things like <View> Hello </View>
            console.log(`[!] Stray text match at ${filePath}:${i + 1} -> "${match[1]}"`);
        }
    }
}

walkDir(SCREENS_DIR, checkFile);
console.log('✅ Regex Search complete');
