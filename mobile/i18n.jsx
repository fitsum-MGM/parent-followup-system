import React, { createContext, useContext, useState, useEffect } from 'react';
import SecureStore from './storage';

const translations = {
    en: {
        // Shared
        welcome: 'Welcome',
        logout: 'Logout',
        loading: 'Loading...',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        add: 'Add',
        search: 'Search',
        filter: 'Filter',
        all: 'All',
        submit: 'Submit',
        actions: 'Actions',
        status: 'Status',
        date: 'Date',
        name: 'Name',
        email: 'Email',
        phone: 'Phone',
        role: 'Role',
        close: 'Close',
        no_data: 'No data available',
        success: 'Success',
        error: 'Error',
        confirm: 'Confirm',

        // Login
        login_btn: 'Secure Login',
        username: 'Username',
        password: 'Password',
        school_name: 'Tana Hayk Secondary',
        school_motto: 'Excellence in Education',

        // Navigation / Sections
        overview: 'Overview',
        dashboard: 'Dashboard',
        attendance: 'Attendance',
        grades: 'Grades',
        students: 'Students',
        teachers: 'Teachers',
        parents: 'Parents',
        subjects: 'Subjects',
        timetable: 'Timetable',
        exams: 'Exams',
        announcements: 'Announcements',
        events: 'Events',
        messages: 'Messages',
        notifications: 'Notifications',
        reports: 'Reports',
        behavior: 'Behavior',
        behavior_notes: 'Behavior Notes',
        classrooms: 'Classrooms',
        academic_years: 'Academic Years',
        disciplinary: 'Discipline',
        library: 'Library',
        books: 'Books',
        loans: 'Loans',

        // Roles
        admin_portal: 'Admin Portal',
        teacher_portal: 'Teacher Portal',
        student_portal: 'Student Portal',
        parent_portal: 'Parent Portal',
        principal_portal: 'Principal Portal',
        dept_head_portal: 'Dept Head Portal',
        librarian_portal: 'Librarian Portal',

        // Language
        switch_lang: 'አማርኛ',
        quick_actions: 'Quick Actions',
    },
    am: {
        // Shared
        welcome: 'እንኳን ደህና መጡ',
        logout: 'ውጣ',
        loading: 'በመጫን ላይ...',
        save: 'አስቀምጥ',
        cancel: 'ሰርዝ',
        delete: 'ሰርዝ',
        edit: 'አርም',
        add: 'ጨምር',
        search: 'ፈልግ',
        filter: 'አጣራ',
        all: 'ሁሉም',
        submit: 'ላክ',
        actions: 'ተግባራት',
        status: 'ሁኔታ',
        date: 'ቀን',
        name: 'ስም',
        email: 'ኢሜይል',
        phone: 'ስልክ',
        role: 'ሚና',
        close: 'ዝጋ',
        no_data: 'ምንም መረጃ የለም',
        success: 'ተሳክቷል',
        error: 'ስህተት',
        confirm: 'አረጋግጥ',

        // Login
        login_btn: 'ግባ',
        username: 'ተጠቃሚ ስም',
        password: 'የመግቢያ ቃል',
        school_name: 'ጣና ሃይቅ 2ኛ ደረጃ',
        school_motto: 'በትምህርት ልቀት',

        // Navigation / Sections
        overview: 'አጠቃላይ',
        dashboard: 'ዳሽቦርድ',
        attendance: 'መገኘት',
        grades: 'ውጤቶች',
        students: 'ተማሪዎች',
        teachers: 'መምህራን',
        parents: 'ወላጆች',
        subjects: 'ርዕሰ ጉዳዮች',
        timetable: 'የጊዜ ሰሌዳ',
        exams: 'ፈተናዎች',
        announcements: 'ማስታወቂያዎች',
        events: 'ዝግጅቶች',
        messages: 'መልዕክቶች',
        notifications: 'ማሳወቂያዎች',
        reports: 'ሪፖርቶች',
        behavior: 'ባህሪ',
        behavior_notes: 'የባህሪ ማስታወሻ',
        classrooms: 'ክፍሎች',
        academic_years: 'የአካዳሚክ ዓመታት',
        disciplinary: 'ዲሲፕሊን',
        library: 'ቤተ-መጽሐፍት',
        books: 'መጽሐፍት',
        loans: 'ብድሮች',

        // Roles
        admin_portal: 'አስተዳደር ፖርታል',
        teacher_portal: 'መምህር ፖርታል',
        student_portal: 'ተማሪ ፖርታል',
        parent_portal: 'ወላጅ ፖርታል',
        principal_portal: 'ርዕሰ መምህር ፖርታል',
        dept_head_portal: 'የዲፓርትመንት ኃላፊ',
        librarian_portal: 'ቤተ-መጽሐፍት ፖርታል',

        // Language
        switch_lang: 'English',
        quick_actions: 'ፈጣን ተግባራት',
    }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('en');
    const [isLangLoaded, setIsLangLoaded] = useState(false);

    useEffect(() => {
        const loadLanguage = async () => {
            try {
                const storedLang = await SecureStore.getItemAsync('language');
                if (storedLang) {
                    setLanguage(storedLang);
                }
            } catch (e) {
                console.error("Failed to load language format", e);
            } finally {
                setIsLangLoaded(true);
            }
        };
        loadLanguage();
    }, []);

    const t = (key) => translations[language]?.[key] || key;

    const toggleLanguage = async () => {
        const next = language === 'en' ? 'am' : 'en';
        setLanguage(next);
        try {
            await SecureStore.setItemAsync('language', next);
        } catch (e) {
            console.error("Failed to save language format", e);
        }
    };

    if (!isLangLoaded) return null; // Or a brief loading skeleton

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
