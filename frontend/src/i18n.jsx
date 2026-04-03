import { createContext, useContext, useState } from 'react';

const translations = {
    en: {
        // ─── Common / Shared ────────────────────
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

        // ─── Login Page ─────────────────────────
        login_title: 'Secure Login',
        username: 'Username',
        password: 'Password',
        login_btn: 'Secure Login',
        login_error: 'Invalid credentials. Please try again.',
        school_name: 'Tana Hayk General Secondary School',
        school_motto: 'Excellence in Education',
        school_est: 'Est. 1965 • Bahir Dar, Ethiopia',

        // ─── Admin Dashboard ────────────────────
        admin_portal: 'Admin Portal',
        admin_overview: 'Admin Overview',
        total_users: 'Total Users',
        total_teachers: 'Total Teachers',
        total_students: 'Total Students',
        total_parents: 'Total Parents',
        manage_users: 'Manage Users',
        user_management: 'User Management',
        create_user: 'Create User',
        user: 'User',
        users: 'Users',
        system_admin: 'System Admin',
        system_management: 'System Management',
        assigned_class: 'Assigned Class',
        student_count: 'Students',
        remaining: 'Remaining',
        capacity: 'Capacity',
        first_name: 'First Name',
        last_name: 'Last Name',

        // ─── Navigation / Sections ──────────────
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
        disciplinary: 'Disciplinary',
        library: 'Library',
        books: 'Books',
        loans: 'Loans',

        // ─── Attendance ─────────────────────────
        present: 'Present',
        absent: 'Absent',
        late: 'Late',
        attendance_rate: 'Attendance Rate',
        mark_attendance: 'Mark Attendance',
        attendance_records: 'Attendance Records',

        // ─── Grades ─────────────────────────────
        grade: 'Grade',
        score: 'Score',
        subject: 'Subject',
        average: 'Average',
        add_grade: 'Add Grade',
        grade_report: 'Grade Report',

        // ─── Announcements ──────────────────────
        title: 'Title',
        content: 'Content',
        post_announcement: 'Post Announcement',
        new_announcement: 'New Announcement',
        target_audience: 'Target Audience',

        // ─── Events ─────────────────────────────
        event_date: 'Event Date',
        location: 'Location',
        description: 'Description',
        create_event: 'Create Event',
        upcoming_events: 'Upcoming Events',

        // ─── Messages ───────────────────────────
        send_message: 'Send Message',
        recipient: 'Recipient',
        message: 'Message',
        inbox: 'Inbox',
        sent: 'Sent',

        // ─── Teacher Dashboard ──────────────────
        teacher_portal: 'Teacher Portal',
        my_students: 'My Students',
        my_classes: 'My Classes',

        // ─── Student Dashboard ──────────────────
        student_portal: 'Student Portal',
        my_grades: 'My Grades',
        my_attendance: 'My Attendance',

        // ─── Parent Dashboard ───────────────────
        parent_portal: 'Parent Portal',
        child_attendance: 'Child Attendance',
        child_grades: 'Child Grades',
        child_behavior: 'Child Behavior',

        // ─── Principal Dashboard ────────────────
        principal_portal: 'Principal Portal',
        school_overview: 'School Overview',
        staff_management: 'Staff Management',

        // ─── Department Head ────────────────────
        dept_head_portal: 'Department Head',
        department: 'Department',
        dept_overview: 'Department Overview',
        dept_teachers: 'Department Teachers',

        // ─── Librarian ──────────────────────────
        librarian_portal: 'Librarian Portal',
        book_inventory: 'Book Inventory',
        add_book: 'Add Book',
        book_title: 'Book Title',
        author: 'Author',
        isbn: 'ISBN',
        available: 'Available',
        borrowed: 'Borrowed',
        overdue: 'Overdue',
        return_book: 'Return Book',
        issue_book: 'Issue Book',
        total_books: 'Total Books',

        // ─── Language Toggle ────────────────────
        switch_lang: 'አማርኛ',
        quick_actions: 'Quick Actions',
    },
    am: {
        // ─── Common / Shared ────────────────────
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

        // ─── Login Page ─────────────────────────
        login_title: 'ደህንነቱ የተጠበቀ ግንኙነት',
        username: 'ተጠቃሚ ስም',
        password: 'የመግቢያ ቃል',
        login_btn: 'ግባ',
        login_error: 'ልክ ያልሆነ ማረጋገጫ። እባክዎ እንደገና ይሞክሩ።',
        school_name: 'ጣና ሃይቅ ጠቅላላ ሁለተኛ ደረጃ ት/ቤት',
        school_motto: 'በትምህርት ልቀት',
        school_est: 'ከ1965 ጀምሮ • ባህር ዳር፣ ኢትዮጵያ',

        // ─── Admin Dashboard ────────────────────
        admin_portal: 'የአስተዳደር ፖርታል',
        admin_overview: 'የአስተዳዳሪ አጠቃላይ እይታ',
        total_users: 'ጠቅላላ ተጠቃሚዎች',
        total_teachers: 'ጠቅላላ መምህራን',
        total_students: 'ጠቅላላ ተማሪዎች',
        total_parents: 'ጠቅላላ ወላጆች',
        manage_users: 'ተጠቃሚዎችን ያስተዳድሩ',
        user_management: 'ተጠቃሚ ማስተዳደር',
        create_user: 'ተጠቃሚ ፍጠር',
        user: 'ተጠቃሚ',
        users: 'ተጠቃሚዎች',
        system_admin: 'ሲስተም አስተዳዳሪ',
        system_management: 'ሲስተም አስተዳደር',
        assigned_class: 'የተመደበ ክፍል',
        student_count: 'ተማሪዎች',
        remaining: 'ቀሪ',
        capacity: 'አቅም',
        first_name: 'የመጀመሪያ ስም',
        last_name: 'የአባት ስም',

        // ─── Navigation / Sections ──────────────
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
        academic_years: 'የትምህርት ዓመታት',
        disciplinary: 'ዲሲፕሊን',
        library: 'ቤተ-መጽሐፍት',
        books: 'መጽሐፍት',
        loans: 'ብድሮች',

        // ─── Attendance ─────────────────────────
        present: 'ተገኝቷል',
        absent: 'አልተገኘም',
        late: 'ዘግይቷል',
        attendance_rate: 'የመገኘት መጠን',
        mark_attendance: 'መገኘት ምልክት አድርግ',
        attendance_records: 'የመገኘት ዝርዝር',

        // ─── Grades ─────────────────────────────
        grade: 'ውጤት',
        score: 'ነጥብ',
        subject: 'ርዕሰ ጉዳይ',
        average: 'አማካይ',
        add_grade: 'ውጤት ጨምር',
        grade_report: 'የውጤት ሪፖርት',

        // ─── Announcements ──────────────────────
        title: 'ርዕስ',
        content: 'ይዘት',
        post_announcement: 'ማስታወቂያ ለጥፍ',
        new_announcement: 'አዲስ ማስታወቂያ',
        target_audience: 'ዒላማ ተመልካች',

        // ─── Events ─────────────────────────────
        event_date: 'የዝግጅት ቀን',
        location: 'ቦታ',
        description: 'መግለጫ',
        create_event: 'ዝግጅት ፍጠር',
        upcoming_events: 'መጪ ዝግጅቶች',

        // ─── Messages ───────────────────────────
        send_message: 'መልዕክት ላክ',
        recipient: 'ተቀባይ',
        message: 'መልዕክት',
        inbox: 'የገቡ',
        sent: 'የተላኩ',

        // ─── Teacher Dashboard ──────────────────
        teacher_portal: 'የመምህር ፖርታል',
        my_students: 'ተማሪዎቼ',
        my_classes: 'ክፍሎቼ',

        // ─── Student Dashboard ──────────────────
        student_portal: 'የተማሪ ፖርታል',
        my_grades: 'ውጤቶቼ',
        my_attendance: 'የመገኘት ዝርዝሬ',

        // ─── Parent Dashboard ───────────────────
        parent_portal: 'የወላጅ ፖርታል',
        child_attendance: 'የልጅ መገኘት',
        child_grades: 'የልጅ ውጤቶች',
        child_behavior: 'የልጅ ባህሪ',

        // ─── Principal Dashboard ────────────────
        principal_portal: 'የርዕሰ መምህር ፖርታል',
        school_overview: 'የት/ቤት አጠቃላይ',
        staff_management: 'የሰራተኞች አስተዳደር',

        // ─── Department Head ────────────────────
        dept_head_portal: 'የዲፓርትመንት ኃላፊ',
        department: 'ዲፓርትመንት',
        dept_overview: 'የዲፓርትመንት አጠቃላይ',
        dept_teachers: 'የዲፓርትመንት መምህራን',

        // ─── Librarian ──────────────────────────
        librarian_portal: 'የቤተ-መጽሐፍት ፖርታል',
        book_inventory: 'የመጽሐፍት ዝርዝር',
        add_book: 'መጽሐፍ ጨምር',
        book_title: 'የመጽሐፍ ስም',
        author: 'ደራሲ',
        isbn: 'ISBN',
        available: 'ያለ',
        borrowed: 'የተወሰደ',
        overdue: 'ያለፈበት',
        return_book: 'መጽሐፍ መልስ',
        issue_book: 'መጽሐፍ ስጥ',
        total_books: 'ጠቅላላ መጽሐፍት',

        // ─── Language Toggle ────────────────────
        switch_lang: 'English',
        quick_actions: 'ፈጣን ተግባራት',
    }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('language') || 'en';
    });

    const t = (key) => translations[language][key] || key;

    const toggleLanguage = () => {
        const next = language === 'en' ? 'am' : 'en';
        setLanguage(next);
        localStorage.setItem('language', next);
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
