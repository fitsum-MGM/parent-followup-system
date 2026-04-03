import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const SCREENS_DIR = './screens';

const dashboardFiles = readdirSync(SCREENS_DIR).filter(f => f.endsWith('Dashboard.jsx'));

for (const file of dashboardFiles) {
    const fullPath = join(SCREENS_DIR, file);
    let original = readFileSync(fullPath, 'utf8');
    let updated = original;

    // Shift dashboard profile button slightly to the left to leave room for the global top-right Settings dropdown
    // Finding header style and adding paddingRight if it doesn't exist
    if (updated.includes('header: { flexDirection: \'row\'') && !updated.includes('paddingRight: 55')) {
        updated = updated.replace(
            /(header:\s*{\s*flexDirection:\s*'row'[^}]*justifyContent:\s*'space-between'[^}]*)}/g,
            "$1, paddingRight: 55 }"
        );
    }
    
    // Some dashboards might have `marginRight` instead or `logoutBtn: {` 
    // Wait, let's just make the Profile button share space by modifying header to paddingRight 55
    if (updated !== original) {
        writeFileSync(fullPath, updated, 'utf8');
        console.log(`Updated header padding in ${file} to accommodate settings button.`);
    }
}
