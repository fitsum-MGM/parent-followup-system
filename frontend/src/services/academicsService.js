import api from './api';

// Students
export const getStudents = (grade) =>
    api.get('/students/', { params: grade ? { grade } : {} });

export const getStudentById = (id) =>
    api.get(`/students/${id}/`);

export const createStudent = (data) =>
    api.post('/students/', data);

export const updateStudent = (id, data) =>
    api.patch(`/students/${id}/`, data);

export const deleteStudent = (id) =>
    api.delete(`/students/${id}/`);

// Attendance
export const getAttendance = (params = {}) =>
    api.get('/academics/attendance/', { params });

export const markAttendance = (data) =>
    api.post('/academics/attendance/', data);

// Grades
export const getGrades = (params = {}) =>
    api.get('/academics/grades/', { params });

export const recordGrade = (data) =>
    api.post('/academics/grades/', data);

// Behavior Notes
export const getBehaviorNotes = (params = {}) =>
    api.get('/academics/behavior/', { params });

export const addBehaviorNote = (data) =>
    api.post('/academics/behavior/', data);

// Subjects
export const getSubjects = () =>
    api.get('/academics/subjects/');

export const createSubject = (data) =>
    api.post('/academics/subjects/', data);

// Timetable
export const getTimetable = (params = {}) =>
    api.get('/academics/timetable/', { params });

export const createTimetableEntry = (data) =>
    api.post('/academics/timetable/', data);

// Exam Schedules
export const getExams = () =>
    api.get('/academics/exams/');

export const createExam = (data) =>
    api.post('/academics/exams/', data);

// Disciplinary Records
export const getDisciplinaryRecords = (params = {}) =>
    api.get('/academics/disciplinary/', { params });

export const createDisciplinaryRecord = (data) =>
    api.post('/academics/disciplinary/', data);

// Academic Years
export const getAcademicYears = () =>
    api.get('/academics/academic-years/');

export const createAcademicYear = (data) =>
    api.post('/academics/academic-years/', data);

// Classrooms
export const getClassrooms = () =>
    api.get('/academics/classrooms/');

export const createClassroom = (data) =>
    api.post('/academics/classrooms/', data);
