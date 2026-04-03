import os
import glob

components_dir = r"d:\Project\eyu\frontend\src\pages\admin"

for filepath in glob.glob(os.path.join(components_dir, "*.jsx")):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Fix relative paths from ../ to ../../
    content = content.replace("from '../hooks/useApi'", "from '../../hooks/useApi'")
    content = content.replace("from '../api'", "from '../../api'")
    content = content.replace("from '../i18n'", "from '../../i18n'")
    
    # Add Link if utilized
    if "<Link" in content and "react-router-dom" not in content:
        content = "import { Link } from 'react-router-dom';\n" + content
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print("Imports fixed.")
