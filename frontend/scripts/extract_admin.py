import os
import re

FRONTEND_PAGES_DIR = r"d:\Project\eyu\frontend\src\pages"
COMPONENTS_DIR = os.path.join(FRONTEND_PAGES_DIR, "admin")

os.makedirs(COMPONENTS_DIR, exist_ok=True)

target_file = os.path.join(FRONTEND_PAGES_DIR, "AdminDashboard.jsx")

with open(target_file, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Extract shared imports
imports_match = re.search(r"^(.*?)(?=\n// ════════════════════════════════════════════════════════)", content, re.DOTALL)
if imports_match:
    base_imports = imports_match.group(1).strip()
else:
    base_imports = "import React, { useState, useEffect } from 'react';\nimport { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../hooks/useApi';\nimport api from '../api';\nimport { useLanguage } from '../i18n';"

# 2. Extract shared helpers
helpers_match = re.search(r"// SHARED HELPERS\n// ════════════════════════════════════════════════════════\n(.*?)// ════════════════════════════════════════════════════════", content, re.DOTALL)
if helpers_match:
    helpers = helpers_match.group(1).strip()
    
    # Write helpers to Shared directory
    shared_dir = os.path.join(FRONTEND_PAGES_DIR, "..", "components", "Shared")
    os.makedirs(shared_dir, exist_ok=True)
    
    # We need to export them
    helpers_exported = re.sub(r"const (roleColors|avatarBg|Avatar|Spinner|Empty|StatusMsg|scoreColor|attBadge) =", r"export const \1 =", helpers)
    
    with open(os.path.join(shared_dir, "AdminHelpers.jsx"), 'w', encoding='utf-8') as f:
        f.write("import React from 'react';\n\n" + helpers_exported)
else:
    helpers = ""

# 3. Component Extraction regex
# Finds functions like `function AdminOverview() { ... }` up to the next `// ═══` separator or end
components = re.finditer(r"// ════════════════════════════════════════════════════════\n// [A-Z ]+\n// ════════════════════════════════════════════════════════\n(function (\w+)\(.*?^})", content, re.MULTILINE | re.DOTALL)

component_names = []

for match in components:
    comp_code = match.group(1)
    comp_name = match.group(2)
    
    if comp_name == "AdminDashboard": # Skip the shell
        continue
        
    component_names.append(comp_name)
    
    file_path = os.path.join(COMPONENTS_DIR, f"{comp_name}.jsx")
    
    file_content = f"""{base_imports}
import {{ roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge }} from '../../components/Shared/AdminHelpers';

{comp_code}

export default {comp_name};
"""
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(file_content)

print(f"Extracted components: {', '.join(component_names)}")
