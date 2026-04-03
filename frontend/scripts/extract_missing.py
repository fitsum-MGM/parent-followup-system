import os
import re

FRONTEND_PAGES_DIR = r"d:\Project\eyu\frontend\src\pages"
COMPONENTS_DIR = os.path.join(FRONTEND_PAGES_DIR, "admin")

target_file = os.path.join(FRONTEND_PAGES_DIR, "AdminDashboard.jsx")

with open(target_file, 'r', encoding='utf-8') as f:
    content = f.read()

base_imports = "import React, { useState, useEffect } from 'react';\nimport { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';\nimport api from '../../api';\nimport { useLanguage } from '../../i18n';\nimport { Link } from 'react-router-dom';"

# Let's extract any function that starts with function and ends with ^}
missing_names = ["AdminAttendance", "AdminGrades", "AdminEvents"]

for comp_name in missing_names:
    match = re.search(r"function " + comp_name + r"\s*\(.*?^}", content, re.MULTILINE | re.DOTALL)
    if match:
        comp_code = match.group(0)
        file_path = os.path.join(COMPONENTS_DIR, f"{comp_name}.jsx")
        file_content = f"""{base_imports}
import {{ roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge }} from '../../components/Shared/AdminHelpers';

{comp_code}

export default {comp_name};
"""
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(file_content)
        print(f"Extracted {comp_name}")

# Now scrub the AdminDashboard
lines = content.split('\n')
new_lines = []
skip = False

for i, line in enumerate(lines):
    if line.startswith("// ════════════════════════════════════════════════════════") and "SHARED HELPERS" in "\n".join(lines[i:i+3]):
        skip = True
        
    if line.startswith("export default function AdminDashboard() {"):
        skip = False
        if len(new_lines) >= 3 and "// SHELL" in new_lines[-2]:
            new_lines = new_lines[:-3]
            
    if not skip:
        new_lines.append(line)

with open(target_file, 'w', encoding='utf-8') as f:
    f.write("\n".join(new_lines))

print("Cleaned AdminDashboard")
