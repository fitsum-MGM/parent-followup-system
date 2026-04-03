import os
import re

FRONTEND_PAGES_DIR = r"d:\Project\eyu\frontend\src\pages"
COMPONENTS_DIR = os.path.join(FRONTEND_PAGES_DIR, "parent")
HELPERS_DIR = os.path.join(r"d:\Project\eyu\frontend\src\components\Shared")

os.makedirs(COMPONENTS_DIR, exist_ok=True)
os.makedirs(HELPERS_DIR, exist_ok=True)

target_file = os.path.join(FRONTEND_PAGES_DIR, "ParentDashboard.jsx")

with open(target_file, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Write ParentHelpers.jsx
helpers_code = """import React from 'react';

export const Spinner = () => <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;
export const Empty = ({ icon = '📭', msg = 'Nothing here yet.' }) => (
    <div className="flex flex-col items-center py-14 text-slate-400">
        <span className="text-5xl mb-3">{icon}</span><p className="text-sm">{msg}</p>
    </div>
);
export const StatusMsg = ({ msg }) => msg ? (
    <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${msg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>
) : null;
export const sc = n => n >= 90 ? 'bg-emerald-100 text-emerald-700' : n >= 75 ? 'bg-blue-100 text-blue-700' : n >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
export const attBadge = { PRESENT: 'bg-emerald-100 text-emerald-700', ABSENT: 'bg-red-100 text-red-700', LATE: 'bg-amber-100 text-amber-700' };
"""
with open(os.path.join(HELPERS_DIR, "ParentHelpers.jsx"), 'w', encoding='utf-8') as f:
    f.write(helpers_code)

# 2. Extract components
comp_names = [
    "ParentOverview", "ChildAttendance", "ChildGrades", "ChildBehavior",
    "ParentMessages", "SchoolAnnouncements", "SchoolEvents", "ChildTimetable",
    "ChildExams", "ChildDisciplinary", "ChildLibrary"
]

base_imports = """import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/ParentHelpers';
"""

for comp_name in comp_names:
    match = re.search(r"function " + comp_name + r"\s*\(.*?^}", content, re.MULTILINE | re.DOTALL)
    if match:
        comp_code = match.group(0)
        file_path = os.path.join(COMPONENTS_DIR, f"{comp_name}.jsx")
        file_content = f"{base_imports}\n{comp_code}\n\nexport default {comp_name};\n"
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(file_content)
        print(f"Extracted {comp_name}")

# 3. Clean ParentDashboard.jsx
lines = content.split('\n')
new_lines = []
skip = False

base_imports_dash = """import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import api from '../api';
import { useLanguage } from '../i18n';

// Subcomponents
import ParentOverview from './parent/ParentOverview';
import ChildAttendance from './parent/ChildAttendance';
import ChildGrades from './parent/ChildGrades';
import ChildBehavior from './parent/ChildBehavior';
import ParentMessages from './parent/ParentMessages';
import SchoolAnnouncements from './parent/SchoolAnnouncements';
import SchoolEvents from './parent/SchoolEvents';
import ChildTimetable from './parent/ChildTimetable';
import ChildExams from './parent/ChildExams';
import ChildDisciplinary from './parent/ChildDisciplinary';
import ChildLibrary from './parent/ChildLibrary';
"""

# Grab only what's below // ── Shell ──────────────────────────────────────────────────
shell_match = re.search(r"// ── Shell ──────────────────────────────────────────────────.*", content, re.MULTILINE | re.DOTALL)
if shell_match:
    shell_code = shell_match.group(0)
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(f"{base_imports_dash}\n{shell_code}\n")
    print("Cleaned ParentDashboard")

