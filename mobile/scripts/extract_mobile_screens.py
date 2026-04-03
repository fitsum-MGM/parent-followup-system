import os
import re

MOBILE_SCREENS_DIR = r"d:\Project\eyu\mobile\screens"

# 1. AdminScreens.jsx
admin_file = os.path.join(MOBILE_SCREENS_DIR, "AdminScreens.jsx")
ADMIN_DIR = os.path.join(MOBILE_SCREENS_DIR, "admin")
os.makedirs(ADMIN_DIR, exist_ok=True)

with open(admin_file, 'r', encoding='utf-8') as f:
    admin_content = f.read()

# Base imports for AdminScreens
admin_imports = """import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useFetchData, useCreateData } from '../../hooks/useApi';

const { width, height } = Dimensions.get('window');

// ─── Shared Header ────────────────────────────────────────────────────────────
export const ScreenHeader = ({ title, navigation }) => (
    <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
    </View>
);
"""

admin_comps = ["AdminUsersScreen", "AdminAnnouncementsScreen"]
for comp in admin_comps:
    match = re.search(r"export function " + comp + r"\s*\(.*?^}", admin_content, re.MULTILINE | re.DOTALL)
    if not match:
        match = re.search(r"export const " + comp + r"\s*=.*?^};", admin_content, re.MULTILINE | re.DOTALL)
    if match:
        code = match.group(0).replace("export function", "export default function").replace("export const", "const")
        if code.startswith("const"):
            code += f"\nexport default {comp};"
        
        # also we need the styles! let's just append the styles block from AdminScreens.jsx
        styles_match = re.search(r"const styles = StyleSheet.create\({.*?^\}\);", admin_content, re.MULTILINE | re.DOTALL)
        styles_code = styles_match.group(0) if styles_match else ""
        
        with open(os.path.join(ADMIN_DIR, f"{comp}.jsx"), 'w', encoding='utf-8') as f:
            f.write(f"{admin_imports}\n{code}\n\n{styles_code}")
        print(f"Extracted {comp}")


# 2. TeacherScreens.jsx
teacher_file = os.path.join(MOBILE_SCREENS_DIR, "TeacherScreens.jsx")
TEACHER_DIR = os.path.join(MOBILE_SCREENS_DIR, "teacher")
os.makedirs(TEACHER_DIR, exist_ok=True)

with open(teacher_file, 'r', encoding='utf-8') as f:
    teacher_content = f.read()

teacher_imports = """import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useFetchData, useCreateData } from '../../hooks/useApi';

const { width, height } = Dimensions.get('window');

export const ScreenHeader = ({ title, navigation }) => (
    <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
    </View>
);
"""

teacher_comps = ["TeacherAttendanceScreen", "TeacherGradesScreen", "TeacherBehaviorScreen", "TeacherMessagesScreen"]
for comp in teacher_comps:
    match = re.search(r"export function " + comp + r"\s*\(.*?^}", teacher_content, re.MULTILINE | re.DOTALL)
    if not match:
        match = re.search(r"export const " + comp + r"\s*=.*?^};", teacher_content, re.MULTILINE | re.DOTALL)
    if match:
        code = match.group(0).replace("export function", "export default function").replace("export const", "const")
        if code.startswith("const"):
            code += f"\nexport default {comp};"
            
        styles_match = re.search(r"const styles = StyleSheet.create\({.*?^\}\);", teacher_content, re.MULTILINE | re.DOTALL)
        styles_code = styles_match.group(0) if styles_match else ""
        
        with open(os.path.join(TEACHER_DIR, f"{comp}.jsx"), 'w', encoding='utf-8') as f:
            f.write(f"{teacher_imports}\n{code}\n\n{styles_code}")
        print(f"Extracted {comp}")
