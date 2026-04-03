const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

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
    const code = fs.readFileSync(filePath, 'utf8');

    try {
        babel.transformSync(code, {
            filename: filePath,
            presets: ['@babel/preset-react', '@babel/preset-env'],
            plugins: [
                function myPlugin() {
                    return {
                        visitor: {
                            JSXText(path) {
                                const text = path.node.value;
                                // Ignore purely whitespace text nodes
                                if (!text.trim()) return;

                                // Ignore if parent is a <Text> component
                                if (
                                    path.parent.type === 'JSXElement' &&
                                    path.parent.openingElement.name.type === 'JSXIdentifier' &&
                                    path.parent.openingElement.name.name === 'Text'
                                ) {
                                    return;
                                }

                                // Ignore if parent is <Svg>, <Path>, etc (add more if needed)
                                if (path.parent.type === 'JSXElement') {
                                    const parentName = path.parent.openingElement.name.name;
                                    if (['Svg', 'Path', 'G', 'Circle', 'Rect', 'tspan'].includes(parentName)) return;
                                }

                                console.log(`[!] Stray text node in ${filePath}:${path.node.loc.start.line}`);
                                console.log(`    Text content: "${text.trim()}"`);
                            }
                        }
                    };
                }
            ]
        });
    } catch (e) {
        console.error(`Error parsing ${filePath}:`, e.message);
    }
}

walkDir(SCREENS_DIR, checkFile);
console.log('✅ JSX Search complete');
