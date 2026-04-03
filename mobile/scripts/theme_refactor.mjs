import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screensDir = path.join(__dirname, '../screens');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const COLOR_MAP = {
    "'#0F172A'": "colors.background",
    "'#0f172a'": "colors.background",
    "'#1E293B'": "colors.surface",
    "'#1e293b'": "colors.surface",
    "'#FFFFFF'": "colors.text",
    "'#ffffff'": "colors.text",
    "'#fff'": "colors.text",
    "'#FFF'": "colors.text",
    "'#94A3B8'": "colors.textMuted",
    "'#94a3b8'": "colors.textMuted",
    "'#334155'": "colors.border",
    "'rgba(255,255,255,0.05)'": "colors.border",
    "'rgba(255, 255, 255, 0.05)'": "colors.border",
    "'rgba(255,255,255,0.1)'": "colors.border",
    "'rgba(255, 255, 255, 0.1)'": "colors.border",
};

walkDir(screensDir, (filePath) => {
    if (!filePath.endsWith('.jsx')) return;

    let content = fs.readFileSync(filePath, 'utf8');

    // Skip if already converted
    if (content.includes('getStyles(colors)')) {
        console.log(`Skipping ${path.basename(filePath)} (Already converted)`);
        return;
    }

    // 1. Add import 'useTheme' if not present
    if (!content.includes('useTheme')) {
        const depth = filePath.split(path.sep).length - screensDir.split(path.sep).length;
        const relativePath = depth === 1 ? '../ThemeContext' : '../../ThemeContext';
        // Note: the ThemeContext is actually in standard context folder? Wait... 
        // Previously my view_file failed for 'context/ThemeContext'. 
        // Let's dynamically resolve the path to ThemeContext.
        const themePathOffset = depth === 1 ? '../ThemeContext' : '../../ThemeContext';

        // Find last import
        const lastImportIndex = content.lastIndexOf('import ');
        const endOfLastImport = content.indexOf('\n', lastImportIndex);
        content = content.slice(0, endOfLastImport + 1) + `import { useTheme } from '${themePathOffset}';\n` + content.slice(endOfLastImport + 1);
    } else {
        // If it imports useTheme, make sure it's valid
    }

    // 2. Add `const { theme, colors } = useTheme();` and `const s = getStyles(colors);` into the component
    if (!content.includes('const { theme, colors } = useTheme();')) {
        content = content.replace(/(export default function \w+\(.*\) \{)/, `$1\n    const { theme, colors } = useTheme();\n    const s = getStyles(theme, colors);`);
    }

    // 3. Replace const s = StyleSheet.create({ with const getStyles = (theme, colors) => StyleSheet.create({
    content = content.replace(/const s = StyleSheet.create\(\{/, `const getStyles = (theme, colors) => StyleSheet.create({`);

    // 4. Transform styles block
    let styleMatch = content.match(/const getStyles = \(theme, colors\) => StyleSheet\.create\(\{([\s\S]+?)\}\);/);
    if (styleMatch) {
        let styleBody = styleMatch[1];

        // Replace colors
        for (const [hex, token] of Object.entries(COLOR_MAP)) {
            // Replace exact matches
            styleBody = styleBody.split(hex).join(token);
        }

        // Replace any remaining rgba(255,255,255, X) with theme === 'dark' ? 'rgba(255,255,255,X)' : 'rgba(0,0,0,X)'
        styleBody = styleBody.replace(/'rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)'/g,
            `(theme === 'dark' ? 'rgba(255,255,255,$1)' : 'rgba(0,0,0,$1)')`
        );

        content = content.replace(styleMatch[1], styleBody);
    }

    // 5. Replace inside the component JSX specifically the LinearGradient background that defaults to dark.
    // e.g. <LinearGradient colors={['#0F172A', '#1E293B']}
    content = content.replace(/<LinearGradient colors=\{\['#0F172A', '#1E293B'\]\}/g, `<LinearGradient colors={theme === 'dark' ? ['#0F172A', '#1E293B'] : ['#f8fafc', '#f1f5f9']}`);

    // If it has a direct hex color in JSX like `color="#FFFFFF"` or `color="#0F172A"`
    content = content.replace(/color="#FFFFFF"/g, `color={colors.text}`);
    content = content.replace(/color="#0F172A"/g, `color={colors.background}`);

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${path.basename(filePath)}`);
});
