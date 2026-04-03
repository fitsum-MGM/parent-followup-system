import os

target_file = r"d:\Project\eyu\frontend\src\pages\AdminDashboard.jsx"

with open(target_file, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
skip = False

for line in lines:
    if line.startswith("// ════════════════════════════════════════════════════════"):
        if "SHARED HELPERS" in "".join(lines[lines.index(line):lines.index(line)+2]):
            skip = True
    
    if line.startswith("export default function AdminDashboard() {"):
        skip = False
        # remove the preceding 3 lines if they are shell comment
        if len(new_lines) >= 3 and "// SHELL" in new_lines[-2]:
            new_lines = new_lines[:-3]
    
    if not skip:
        new_lines.append(line)

with open(target_file, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("AdminDashboard cleaned.")
