/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserRole, Course, Lesson, Evaluation, CourseModule, Certificate, StudentProgress, UserAccount, VirtualClassroom } from './types';
import { 
  INITIAL_COURSES, 
  INITIAL_LESSONS, 
  INITIAL_EVALUATIONS, 
  INITIAL_MODULES 
} from './data';
import RoleSelector from './components/RoleSelector';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import PromoterDashboard from './components/PromoterDashboard';
import { 
  GraduationCap, 
  BookOpen, 
  ShieldCheck, 
  Sparkles, 
  Info, 
  TrendingUp, 
  CheckCircle,
  HelpCircle,
  RotateCcw
} from 'lucide-react';

interface StudentClassRecord {
  name: string;
  progresses: Record<string, {
    completedLessons: string[];
    evaluationScores: Record<string, number>; // lessonId -> percentage
  }>;
}

const INITIAL_STUDENTS: StudentClassRecord[] = [
  {
    name: "Alice Kouamé", // Current interactive user by default
    progresses: {
      'cours-web-dynamique': {
        completedLessons: ['lesson-ajax-1'],
        evaluationScores: { 'lesson-ajax-1': 100 }
      }
    }
  },
  {
    name: "Jean-Paul Kamga", // Preset L2 student
    progresses: {
      'cours-web-dynamique': {
        completedLessons: ['lesson-ajax-1', 'lesson-ajax-2'],
        evaluationScores: { 'lesson-ajax-1': 80, 'lesson-ajax-2': 50 }
      },
      'cours-bdd-sql': {
        completedLessons: ['lesson-sql-1'],
        evaluationScores: { 'lesson-sql-1': 60 }
      }
    }
  },
  {
    name: "Marie-Claire Ngo", // High-achiever student
    progresses: {
      'cours-web-dynamique': {
        completedLessons: ['lesson-ajax-1', 'lesson-ajax-2'],
        evaluationScores: { 'lesson-ajax-1': 100, 'lesson-ajax-2': 90 }
      },
      'cours-bdd-sql': {
        completedLessons: ['lesson-sql-1', 'lesson-sql-2'],
        evaluationScores: { 'lesson-sql-1': 100, 'lesson-sql-2': 85 }
      },
      'cours-algo-structures': {
        completedLessons: ['lesson-algo-1'],
        evaluationScores: { 'lesson-algo-1': 90 }
      }
    }
  },
  {
    name: "Arthur Mendy", // Struggles, needs validation
    progresses: {
      'cours-web-dynamique': {
        completedLessons: ['lesson-ajax-1'],
        evaluationScores: { 'lesson-ajax-1': 40 }
      }
    }
  }
];

const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-alice',
    name: "Alice Kouamé",
    email: "alice@gmail.com",
    role: 'etudiant',
    password: 'password123'
  },
  {
    id: 'user-jean',
    name: "Dr. Jean Dupont",
    email: "jean.dupont@gmail.com",
    role: 'enseignant',
    password: 'password123'
  },
  {
    id: 'user-inspector',
    name: "Inspecteur National",
    email: "inspecteur@minesec.gov.cm",
    role: 'promoteur',
    password: 'password123'
  }
];

const DEFAULT_CLASSROOMS: VirtualClassroom[] = [
  {
    id: 'class-gl',
    name: "Génie Logiciel Avancé (Univ Yde I)",
    code: "GLA-2026",
    description: "Classe virtuelle regroupant les cours d'ingénierie web et algorithmique.",
    createdBy: 'jean.dupont@gmail.com',
    courseIds: ['cours-web-dynamique', 'cours-algo-structures'],
    allowedTeacherEmails: [],
    studentEmails: ['alice@gmail.com']
  },
  {
    id: 'class-bacc',
    name: "Préparation Baccalauréat Scientifique (MINESEC)",
    code: "BAC-C-2026",
    description: "Classe virtuelle d'examen camerounais de préparation intensive pour la Terminale C.",
    createdBy: 'jean.dupont@gmail.com',
    courseIds: ['cours-bdd-sql'],
    allowedTeacherEmails: [],
    studentEmails: ['alice@gmail.com', 'jean-paul.kamga@gmail.com']
  }
];

export default function App() {
  const [role, setRole] = useState<UserRole>('etudiant');
  const [studentName, setStudentName] = useState<string>("Alice Kouamé");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  // New multi-account states
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [virtualClassrooms, setVirtualClassrooms] = useState<VirtualClassroom[]>([]);

  // State managed indices
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [classProgressList, setClassProgressList] = useState<StudentClassRecord[]>([]);

  // Toggle quick tutorial sidebar
  const [showQuickTutorial, setShowQuickTutorial] = useState(true);

  // Load state from localStorage on init
  useEffect(() => {
    try {
      const storedCourses = localStorage.getItem('lms_courses');
      const storedLessons = localStorage.getItem('lms_lessons');
      const storedEvals = localStorage.getItem('lms_evaluations');
      const storedModules = localStorage.getItem('lms_modules');
      const storedCerts = localStorage.getItem('lms_certificates');
      const storedName = localStorage.getItem('lms_student_name');
      const storedProgress = localStorage.getItem('lms_class_progress');
      const storedRole = localStorage.getItem('lms_user_role');
      const storedLoggedIn = localStorage.getItem('lms_is_logged_in');

      const storedAccounts = localStorage.getItem('lms_user_accounts');
      const storedCurrUser = localStorage.getItem('lms_current_user');
      const storedClassrooms = localStorage.getItem('lms_virtual_classrooms');

      setCourses(storedCourses ? JSON.parse(storedCourses) : INITIAL_COURSES);
      setLessons(storedLessons ? JSON.parse(storedLessons) : INITIAL_LESSONS);
      setEvaluations(storedEvals ? JSON.parse(storedEvals) : INITIAL_EVALUATIONS);
      setModules(storedModules ? JSON.parse(storedModules) : INITIAL_MODULES);
      setCertificates(storedCerts ? JSON.parse(storedCerts) : []);
      
      const loadedAccounts = storedAccounts ? JSON.parse(storedAccounts) : DEFAULT_ACCOUNTS;
      setUserAccounts(loadedAccounts);
      
      const loadedClassrooms = storedClassrooms ? JSON.parse(storedClassrooms) : DEFAULT_CLASSROOMS;
      setVirtualClassrooms(loadedClassrooms);

      if (storedCurrUser) {
        const parsed = JSON.parse(storedCurrUser);
        setCurrentUser(parsed);
        setStudentName(parsed.name);
        setRole(parsed.role);
      } else {
        if (storedName) setStudentName(storedName);
        if (storedRole) setRole(storedRole as UserRole);
      }

      if (storedLoggedIn === 'true') setIsLoggedIn(true);
      
      setClassProgressList(storedProgress ? JSON.parse(storedProgress) : INITIAL_STUDENTS);
    } catch (err) {
      console.error("Local storage initialization failed, recovery with defaults:", err);
      setCourses(INITIAL_COURSES);
      setLessons(INITIAL_LESSONS);
      setEvaluations(INITIAL_EVALUATIONS);
      setModules(INITIAL_MODULES);
      setCertificates([]);
      setUserAccounts(DEFAULT_ACCOUNTS);
      setVirtualClassrooms(DEFAULT_CLASSROOMS);
      setClassProgressList(INITIAL_STUDENTS);
    }
  }, []);

  // Sync state helpers to localStorage
  const saveCoursesToStorage = (newCourses: Course[]) => {
    setCourses(newCourses);
    localStorage.setItem('lms_courses', JSON.stringify(newCourses));
  };

  const saveLessonsToStorage = (newLessons: Lesson[]) => {
    setLessons(newLessons);
    localStorage.setItem('lms_lessons', JSON.stringify(newLessons));
  };

  const saveEvalsToStorage = (newEvals: Evaluation[]) => {
    setEvaluations(newEvals);
    localStorage.setItem('lms_evaluations', JSON.stringify(newEvals));
  };

  const saveModulesToStorage = (newMods: CourseModule[]) => {
    setModules(newMods);
    localStorage.setItem('lms_modules', JSON.stringify(newMods));
  };

  const saveCertsToStorage = (newCerts: Certificate[]) => {
    setCertificates(newCerts);
    localStorage.setItem('lms_certificates', JSON.stringify(newCerts));
  };

  const saveClassProgressToStorage = (newProgressList: StudentClassRecord[]) => {
    setClassProgressList(newProgressList);
    localStorage.setItem('lms_class_progress', JSON.stringify(newProgressList));
  };

  const handleStudentNameChange = (newName: string) => {
    setStudentName(newName);
    localStorage.setItem('lms_student_name', newName);

    // If the student doesn't exist yet in the class records, insert them instantly to support simulation
    if (newName.trim() && !classProgressList.some(st => st.name.toLowerCase() === newName.toLowerCase())) {
      const updatedList = [...classProgressList, { name: newName, progresses: {} }];
      saveClassProgressToStorage(updatedList);
    }
  };

  const saveUserAccountsToStorage = (newAccounts: UserAccount[]) => {
    setUserAccounts(newAccounts);
    localStorage.setItem('lms_user_accounts', JSON.stringify(newAccounts));
  };

  const saveVirtualClassroomsToStorage = (newClassrooms: VirtualClassroom[]) => {
    setVirtualClassrooms(newClassrooms);
    localStorage.setItem('lms_virtual_classrooms', JSON.stringify(newClassrooms));
  };

  const handleCreateAccount = (name: string, email: string, psw: string, selectedRole: UserRole) => {
    const formattedEmail = email.trim().toLowerCase();
    if (userAccounts.some(u => u.email.toLowerCase() === formattedEmail)) {
      throw new Error("Cette adresse email est déjà enregistrée. Veuillez vous connecter.");
    }
    const newUser: UserAccount = {
      id: 'user-' + Date.now().toString(36),
      name: name.trim(),
      email: formattedEmail,
      role: selectedRole,
      password: psw
    };
    const updated = [...userAccounts, newUser];
    saveUserAccountsToStorage(updated);
    handleLoginWithAccount(newUser);
    return newUser;
  };

  const handleLoginWithAccount = (user: UserAccount) => {
    setCurrentUser(user);
    setRole(user.role);
    setStudentName(user.name);
    setIsLoggedIn(true);
    localStorage.setItem('lms_current_user', JSON.stringify(user));
    localStorage.setItem('lms_is_logged_in', 'true');
    localStorage.setItem('lms_user_role', user.role);
    localStorage.setItem('lms_student_name', user.name);

    if (user.role === 'etudiant' && !classProgressList.some(st => st.name.toLowerCase() === user.name.toLowerCase())) {
      const updatedList = [...classProgressList, { name: user.name, progresses: {} }];
      saveClassProgressToStorage(updatedList);
    }
  };

  const handleLogin = (selectedRole: UserRole, enteredName: string) => {
    // Legacy fallback
    const mockUser: UserAccount = {
      id: 'user-legacy',
      name: enteredName,
      email: enteredName.toLowerCase().replace(/\s/g, "") + "@gmail.com",
      role: selectedRole,
      password: 'password123'
    };
    handleLoginWithAccount(mockUser);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    localStorage.setItem('lms_is_logged_in', 'false');
    localStorage.removeItem('lms_current_user');
  };

  const handleCreateClassroom = (name: string, description: string, courseIds: string[], customCode?: string) => {
    if (!currentUser) {
      alert("Erreur: session utilisateur expirée.");
      return null;
    }
    
    let classroomCode = customCode?.trim().toUpperCase().replace(/\s/g, '') || '';
    if (!classroomCode) {
      classroomCode = 'CL-' + Math.random().toString(36).substring(3, 8).toUpperCase();
    } else {
      // Check for code conflict
      const codeExists = virtualClassrooms.some(cls => cls.code.toUpperCase() === classroomCode);
      if (codeExists) {
        alert(`Erreur: Un corridor de classe avec le code "${classroomCode}" existe déjà ! Saisissez un nouveau code personnalisé pour vos collègues ou laissez le champ vide.`);
        return null;
      }
    }

    const newClass: VirtualClassroom = {
      id: 'classroom-' + Date.now().toString(36),
      name: name.trim(),
      description: description.trim(),
      code: classroomCode,
      createdBy: currentUser.email,
      courseIds,
      allowedTeacherEmails: [],
      studentEmails: []
    };
    const updated = [...virtualClassrooms, newClass];
    saveVirtualClassroomsToStorage(updated);
    return newClass;
  };

  const handleAddTeacherToClassroom = (classroomCode: string, teacherEmail: string) => {
    const emailToInvite = teacherEmail.trim().toLowerCase();
    const updated = virtualClassrooms.map(cls => {
      if (cls.code === classroomCode) {
        if (cls.allowedTeacherEmails.includes(emailToInvite)) {
          alert("Cet enseignant a déjà accès à cette classe !");
          return cls;
        }
        return {
          ...cls,
          allowedTeacherEmails: [...cls.allowedTeacherEmails, emailToInvite]
        };
      }
      return cls;
    });
    saveVirtualClassroomsToStorage(updated);
    alert(`L'enseignant (${emailToInvite}) a été autorisé avec succès à donner des cours dans cette classe.`);
  };

  const handleUpdateClassroomCourses = (classroomCode: string, courseIds: string[]) => {
    const updated = virtualClassrooms.map(cls => {
      if (cls.code === classroomCode) {
        return {
          ...cls,
          courseIds
        };
      }
      return cls;
    });
    saveVirtualClassroomsToStorage(updated);
  };

  const handleJoinClassroom = (classroomCode: string) => {
    if (!currentUser) {
      alert("Veuillez vous connecter pour rejoindre une classe virtuelle.");
      return false;
    }
    const formattedCode = classroomCode.trim().toUpperCase();
    const foundClass = virtualClassrooms.find(cls => cls.code.toUpperCase() === formattedCode);
    if (!foundClass) {
      alert("Code de classe invalide. Veuillez vérifier le code auprès de votre Inspecteur ou de l'Enseignant fondateur.");
      return false;
    }
    if (foundClass.studentEmails.includes(currentUser.email)) {
      alert("Vous êtes déjà connecté(e) à cette classe virtuelle !");
      return true;
    }

    const updated = virtualClassrooms.map(cls => {
      if (cls.id === foundClass.id) {
        return {
          ...cls,
          studentEmails: [...cls.studentEmails, currentUser.email]
        };
      }
      return cls;
    });
    saveVirtualClassroomsToStorage(updated);
    alert(`Félicitations ! Vous avez rejoint la classe virtuelle "${foundClass.name}" avec succès.`);
    return true;
  };

  // Add course (Teacher action)
  const handleAddCourse = (newCourse: Course) => {
    const updated = [...courses, newCourse];
    saveCoursesToStorage(updated);
  };

  // Import complete course package with lessons and quiz evaluations
  const handleImportCoursePackage = (importData: {
    course: any;
    lessons: any[];
    evaluations: any[];
  }) => {
    const importCourse = importData.course;
    if (!importCourse || !importCourse.title || !importCourse.description) {
      throw new Error("Structure de cours non valide.");
    }

    const newCourseId = 'cours-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);

    const newCourseObj: Course = {
      id: newCourseId,
      title: importCourse.title,
      description: importCourse.description,
      category: importCourse.category || 'Ingénierie Web',
      teacherName: importCourse.teacherName || (currentUser?.name || 'Dr. Jean Dupont'),
      createdAt: importCourse.createdAt || new Date().toISOString(),
      image: importCourse.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
      subsystem: importCourse.subsystem || 'francophone',
      level: importCourse.level || 'superieur',
      gradeClass: importCourse.gradeClass || 'Licence 2 (L2)',
      officialExam: importCourse.officialExam || 'Aucun'
    };

    const originalToNewLessonIdMap: Record<string, string> = {};
    const newLessons: Lesson[] = [];
    const newEvals: Evaluation[] = [];

    if (Array.isArray(importData.lessons)) {
      importData.lessons.forEach((l, idx) => {
        if (!l.title || !l.content) return;
        const newLessonId = 'lesson-' + Date.now().toString(36) + '-' + idx;
        if (l.id) {
          originalToNewLessonIdMap[l.id] = newLessonId;
        }

        const newL: Lesson = {
          id: newLessonId,
          courseId: newCourseId,
          title: l.title,
          description: l.description || 'Description de la leçon',
          fileType: l.fileType || 'pdf',
          fileUrl: l.fileUrl || (l.fileType === 'pdf' ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : 'https://www.youtube.com/embed/OEV8gMkGK90'),
          content: l.content,
          order: typeof l.order === 'number' ? l.order : idx + 1
        };
        newLessons.push(newL);
      });
    }

    if (Array.isArray(importData.evaluations)) {
      importData.evaluations.forEach((ev, idx) => {
        const mappedLessonId = originalToNewLessonIdMap[ev.lessonId];
        if (!mappedLessonId) return;

        const questions = Array.isArray(ev.questions) ? ev.questions.map((q: any, qidx: number) => ({
          id: q.id || `q-${idx}-${qidx}-${Date.now()}`,
          questionText: q.questionText || "Question sans texte ?",
          options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ["Option A", "Option B", "Option C", "Option D"],
          correctAnswerIndex: typeof q.correctAnswerIndex === 'number' ? q.correctAnswerIndex : 0
        })) : [];

        const newEv: Evaluation = {
          id: 'eval-' + mappedLessonId,
          lessonId: mappedLessonId,
          title: ev.title || `Évaluation : ${ev.title || 'Leçon'}`,
          questions
        };
        newEvals.push(newEv);
      });
    }

    const updatedCourses = [...courses, newCourseObj];
    const updatedLessons = [...lessons, ...newLessons];
    const updatedEvals = [...evaluations, ...newEvals];

    saveCoursesToStorage(updatedCourses);
    saveLessonsToStorage(updatedLessons);
    saveEvalsToStorage(updatedEvals);

    return newCourseObj;
  };

  // Delete course and related material
  const handleDeleteCourse = (courseId: string) => {
    const nextCourses = courses.filter(c => c.id !== courseId);
    const nextLessons = lessons.filter(l => l.courseId !== courseId);
    saveCoursesToStorage(nextCourses);
    saveLessonsToStorage(nextLessons);
    // also remove from module list references
    const nextModules = modules.map(mod => ({
      ...mod,
      courseIds: mod.courseIds.filter(id => id !== courseId)
    }));
    saveModulesToStorage(nextModules);
  };

  // Add lesson + QCM evaluation (Teacher action)
  const handleAddLesson = (newLesson: Lesson, newEval: Evaluation) => {
    const updatedLessons = [...lessons, newLesson];
    const updatedEvals = [...evaluations, newEval];
    
    saveLessonsToStorage(updatedLessons);
    saveEvalsToStorage(updatedEvals);
  };

  // Add module (Promoter action)
  const handleAddModule = (newMod: CourseModule) => {
    const updated = [...modules, newMod];
    saveModulesToStorage(updated);
  };

  const handleDeleteModule = (modId: string) => {
    const updated = modules.filter(m => m.id !== modId);
    saveModulesToStorage(updated);
  };

  // Complete evaluation (Student action)
  const handleCompleteEvaluation = (courseId: string, lessonId: string, score: number) => {
    // Locate or create the current student's record
    const updatedClassList = classProgressList.map(st => {
      if (st.name.toLowerCase() === studentName.toLowerCase()) {
        const studentCourseObj = st.progresses[courseId] || { completedLessons: [], evaluationScores: {} };
        
        // Add completed lesson if not verified
        const completedLessons = studentCourseObj.completedLessons.includes(lessonId)
          ? studentCourseObj.completedLessons
          : [...studentCourseObj.completedLessons, lessonId];
          
        const evaluationScores = {
          ...studentCourseObj.evaluationScores,
          [lessonId]: score
        };

        return {
          ...st,
          progresses: {
            ...st.progresses,
            [courseId]: { completedLessons, evaluationScores }
          }
        };
      }
      return st;
    });

    saveClassProgressToStorage(updatedClassList);
  };

  // Issue custom certificate (Promoter action)
  const handleIssueCertificate = (newCert: Certificate) => {
    const updated = [...certificates, newCert];
    saveCertsToStorage(updated);
  };

  const handleRevokeCertificate = (certId: string) => {
    const updated = certificates.filter(c => c.id !== certId);
    saveCertsToStorage(updated);
  };

  // Reset entire database back to default initial values to avoid getting stuck
  const handleResetWorkspace = () => {
    if (confirm("Voulez-vous réinitialiser l'application avec les cours et données L2 par défaut ?")) {
      localStorage.clear();
      setCourses(INITIAL_COURSES);
      setLessons(INITIAL_LESSONS);
      setEvaluations(INITIAL_EVALUATIONS);
      setModules(INITIAL_MODULES);
      setCertificates([]);
      setStudentName("Alice Kouamé");
      setClassProgressList(INITIAL_STUDENTS);
      alert("L'application a été réinitialisée !");
    }
  };

  // Extract student record progress parsed in Record mapping format for StudentDashboard component
  const getActiveStudentProgressesParsed = (): Record<string, StudentProgress> => {
    const currentRecord = classProgressList.find(st => st.name.toLowerCase() === studentName.toLowerCase());
    if (!currentRecord) return {};

    const mapping: Record<string, StudentProgress> = {};
    Object.keys(currentRecord.progresses).forEach(courseId => {
      mapping[courseId] = {
        id: `${studentName}_${courseId}`,
        courseId,
        completedLessons: currentRecord.progresses[courseId].completedLessons,
        evaluationScores: currentRecord.progresses[courseId].evaluationScores
      };
    });

    return mapping;
  };

  // Local states for custom Login & Register Form on Welcome page
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState<string>('');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authRole, setAuthRole] = useState<UserRole>('etudiant');
  const [connectionProgress, setConnectionProgress] = useState<number>(0);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);

  const startConnectionSequence = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Softer validation: handle standard emails or flat student/school identifiers/nicknames
    const cleanEmail = authEmail.trim();
    if (authMode === 'register') {
      if (!authName.trim()) {
        alert("Veuillez saisir votre nom complet.");
        return;
      }
      if (cleanEmail.length < 3) {
        alert("Veuillez saisir une adresse email valide ou identifiant d'au moins 3 caractères.");
        return;
      }
      if (!authPassword.trim()) {
        alert("Veuillez saisir un mot de passe d'authentification.");
        return;
      }
    } else {
      if (cleanEmail.length < 3) {
        alert("Veuillez saisir une adresse email valide ou votre identifiant.");
        return;
      }
      if (!authPassword.trim()) {
        alert("Veuillez saisir votre mot de passe.");
        return;
      }
    }

    setIsConnecting(true);
    setConnectionProgress(100);
    
    // Execute instantaneously to avoid browser and iframe sandbox background timer throttling
    try {
      if (authMode === 'register') {
        handleCreateAccount(authName, authEmail, authPassword, authRole);
      } else {
        const found = userAccounts.find(
          u => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === authPassword
        );
        if (!found) {
          alert("Adresse e-mail ou mot de passe invalide. Veuillez réessayer ou créer un nouveau compte.");
          setIsConnecting(false);
          setConnectionProgress(0);
          return;
        }
        handleLoginWithAccount(found);
      }
      setIsConnecting(false);
      setConnectionProgress(0);
    } catch (err: any) {
      alert(err.message || "Erreur d'authentification.");
      setIsConnecting(false);
      setConnectionProgress(0);
    }
  };

  // If NOT logged in, show the clean Google account sign-in/sign-up inspired UI
  if (!isLoggedIn) {
    return (
      <div className="relative min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col items-center justify-center p-4 md:p-8 lg:p-12 overflow-y-auto select-none cyber-grid">
        
        {/* Subtle yellow and blue organic highlights */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-250/20 blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-15%] right-[-5%] w-[55%] h-[55%] rounded-full bg-indigo-100/30 blur-[150px] pointer-events-none" />
        <div className="absolute top-[35%] right-[-10%] w-[35%] h-[35%] rounded-full bg-emerald-500/10 blur-[110px] pointer-events-none" />

        {/* Global Responsive Content Wrapper */}
        <div className="z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch my-auto mt-4 mb-4">
          
          {/* LEFT COLUMN: Premium LMS Information Deck & Certifications Info */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6 text-left p-2">
            
            {/* National Academic Badge */}
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 self-start px-3.5 py-1.5 rounded-full shadow-sm">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2 bg-emerald-650 rounded-sm inline-block"></span>
                <span className="w-2.5 h-2 bg-rose-600 rounded-sm inline-block"></span>
                <span className="w-2.5 h-2 bg-amber-450 rounded-sm inline-block"></span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-600 font-mono">
                Portail Académique National de Formation Hybride (MINESEC / MINESUP)
              </span>
            </div>

            {/* Impressive Main Title */}
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 font-title select-none">
                EduFlow <span className="text-indigo-600 bg-amber-200/65 px-2.5 py-0.5 rounded-xl border border-amber-300">LMS</span>
              </h1>
              <p className="text-sm md:text-base text-slate-600 font-medium max-w-xl leading-relaxed">
                Le système intelligent de formation continue et de validation académique d'État au Cameroun. Suivez vos cours, passez vos examens et obtenez des titres officiels en ligne.
              </p>
            </div>

            <div className="w-full h-[1px] bg-slate-200" />

            {/* SECTION: Certifications Description Grid */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-650 shrink-0" />
                <h2 className="text-base font-bold text-slate-800 uppercase tracking-wider font-mono">
                  Certifications Officielles Édition d'État
                </h2>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                Notre plateforme est accréditée pour délivrer quatre niveaux de titres académiques reconnus selon les moyennes de l'apprenant et les validations d'inspection :
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                
                {/* Certification 1: CAN */}
                <div className="p-4 bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-amber-550/40 rounded-2xl transition-all duration-300 flex gap-3 shadow-xs">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg h-9 w-9 flex items-center justify-center shrink-0 border border-emerald-200">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 font-sans">Certificat d'Aptitude Numérique (CAN)</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Valide la maîtrise initiale des technologies web (comme AJAX, JavaScript). Attribué automatiquement dès la réussite de la première unité d'études.
                    </p>
                  </div>
                </div>

                {/* Certification 2: AVMP */}
                <div className="p-4 bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-amber-550/40 rounded-2xl transition-all duration-300 flex gap-3 shadow-xs">
                  <div className="p-2 bg-amber-50 text-amber-700 rounded-lg h-9 w-9 flex items-center justify-center shrink-0 border border-amber-200">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 font-sans">Attestation de Validation de Module (AVMP)</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Délivré automatiquement une fois l'intégralité d'un module d'enseignement (ex: Ingénierie Web) réussi avec une moyenne <strong className="text-amber-750">≥ 12/20</strong>.
                    </p>
                  </div>
                </div>

                {/* Certification 3: CECH */}
                <div className="p-4 bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-amber-550/40 rounded-2xl transition-all duration-300 flex gap-3 shadow-xs">
                  <div className="p-2 bg-red-50 text-red-650 rounded-lg h-9 w-9 flex items-center justify-center shrink-0 border border-red-100">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 font-sans">Certif. d'État aux Compétences Hybrides (CECH)</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Le couronnement d'excellence académique. Exige une approbation et un audit stricts du corridor d'enseignement par un <strong className="text-red-650">Inspecteur de l'État</strong>.
                    </p>
                  </div>
                </div>

                {/* Certification 4: LRAS */}
                <div className="p-4 bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-amber-550/40 rounded-2xl transition-all duration-300 flex gap-3 shadow-xs">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg h-9 w-9 flex items-center justify-center shrink-0 border border-blue-100">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 font-sans">Label de Réussite Académique Spécialisé</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Distinction honorifique d'excellence pour valoriser les majors nationaux ayant validé les examens avec une moyenne <strong className="text-blue-600">≥ 15/20</strong>.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Description of Inspector Role */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-slate-700 text-xs shadow-xs">
              <span className="font-bold text-amber-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px] font-mono mb-1">
                🕵️ Rôle Spécial d'Inspecteur (Promoteur) :
              </span>
              <p className="leading-relaxed text-[11px] text-slate-600">
                La plateforme intègre de façon autonome un compte <strong className="text-slate-800">Inspecteur (Promoteur)</strong>. Ce rôle fait office de surveillant d'État : il lui est possible de surveiller l’effectif global, d’enrôler les matières approuvées au sein de modules académiques certifiants d'État et de valider unilatéralement la délivrance de certificats après examen des notes des étudiants.
              </p>
            </div>

          </div>

          {/* RIGHT COLUMN: Connection & Account Creation Form */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            
            <div className="z-10 w-full max-w-[440px] bg-white rounded-3xl border border-slate-200 shadow-xl p-8 md:p-10 relative overflow-hidden flex flex-col justify-between min-h-[520px]">
              
              {/* Authentic Google Sliding Blue Progress Bar at Top Side */}
              {isConnecting && (
                <div className="absolute top-0 left-0 right-0 h-[4px] bg-slate-100 overflow-hidden">
                  <div 
                    className="h-full bg-orange-500 transition-all duration-150 animate-pulse"
                    style={{ width: `${connectionProgress}%` }}
                  />
                </div>
              )}

              {/* Card core header */}
              <div className="space-y-6">
                
                {/* Elegant Colorful Branding - beautiful Red-Gold gradient for EduFlow */}
                <div className="flex flex-col items-center text-center">
                  <div className="text-4xl font-extrabold font-display tracking-tight text-indigo-900 select-none font-title">
                    EduFlow
                  </div>
                  
                  <h2 className="text-xl font-bold text-slate-800 mt-4 tracking-tight">
                    {authMode === 'login' ? "Connexion" : "Créer un compte EduFlow"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1.5 font-normal">
                    {authMode === 'login' 
                      ? "Utilisez votre compte EduFlow de Douala & Yaoundé" 
                      : "Saisissez vos informations scolaires et académiques"
                    }
                  </p>
                </div>

                <form onSubmit={startConnectionSequence} className="space-y-4 pt-1">
                  
                  {/* Register Mode Full Name */}
                  {authMode === 'register' && (
                    <div>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={e => setAuthName(e.target.value)}
                        placeholder="Nom complet (ex: Saliou Diallo)"
                        className="w-full bg-slate-55 border border-slate-300 focus:border-indigo-550 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                      />
                    </div>
                  )}

                  {/* Email Address (Both modes) */}
                  <div>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={e => setAuthEmail(e.target.value)}
                      placeholder="Adresse email ou numéro d'étudiant"
                      className="w-full bg-slate-55 border border-slate-300 focus:border-indigo-550 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>

                  {/* Password d'Accès Sécurisé (Both modes) */}
                  <div>
                    <input
                      type="password"
                      required
                      value={authPassword}
                      onChange={e => setAuthPassword(e.target.value)}
                      placeholder="Mot de passe d'accès"
                      className="w-full bg-slate-55 border border-slate-300 focus:border-indigo-550 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-3 text-xs text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium"
                    />
                  </div>

                  {/* Mapped clean dropdown selection for user role choice, mandated by user request */}
                  {authMode === 'register' && (
                    <div className="space-y-1.5">
                      <label htmlFor="authRoleSelect" className="block text-[11px] font-bold text-slate-600 font-mono uppercase tracking-wide">
                        Choisissez votre profil d'apprentissage :
                      </label>
                      <select
                        id="authRoleSelect"
                        value={authRole}
                        onChange={e => setAuthRole(e.target.value as UserRole)}
                        className="w-full border border-slate-300 bg-slate-50 rounded-lg px-3 py-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors font-semibold"
                        style={{ backgroundColor: '#f8fafc', color: '#1e293b' }}
                      >
                        <option className="bg-white text-slate-800 font-sans" style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="enseignant">Enseignant (Professeur, Gestionnaire de corridor)</option>
                        <option className="bg-white text-slate-800 font-sans" style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="etudiant">Étudiant (Enseignement Supérieur, Université)</option>
                      </select>
                    </div>
                  )}

                  {/* Interactive buttons and toggle links matching Google's exact action layout */}
                  <div className="flex items-center justify-between pt-4">
                    
                    {/* Bottom Left Google Toggle Link Action */}
                    {authMode === 'login' ? (
                      <button
                        type="button"
                        onClick={() => setAuthMode('register')}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors bg-transparent border-none outline-none cursor-pointer p-0 font-sans"
                      >
                        Créer un compte
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAuthMode('login')}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors bg-transparent border-none outline-none cursor-pointer p-0 font-sans"
                      >
                        S'identifier à la place
                      </button>
                    )}

                    {/* Bottom Right Blue Solid Button - 10% Energetic Action Orange accent color */}
                    <button
                      type="submit"
                      disabled={isConnecting}
                      className="bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer select-none font-sans active:scale-[0.98] disabled:opacity-50"
                    >
                      {isConnecting 
                        ? "Connexion..." 
                        : authMode === 'login' ? "Suivant" : "S'enregistrer"
                      }
                    </button>

                  </div>

                </form>

                {/* Quick Multi-User test demo credential chooser styled exactly like Google Account list */}
                {authMode === 'login' && !isConnecting && (
                  <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
                    <span className="block text-[10px] font-mono font-extrabold uppercase text-slate-500 tracking-wider">
                      Sélectionner un compte de test rapide (Évaluateur) :
                    </span>
                    
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {[
                        { email: 'alice@gmail.com', name: 'Alice', detail: 'Élève / Étudiante active 🇨🇲', color: 'bg-emerald-600' },
                        { email: 'jean.dupont@gmail.com', name: 'Prof. Jean Dupont', detail: 'Enseignant Fondateur 👨‍🏫', color: 'bg-rose-600' },
                        { email: 'inspecteur@minesec.gov.cm', name: 'Inspecteur National', detail: 'Promoteur / Suivi de l\'État d\'Est 🏛️', color: 'bg-blue-600' }
                      ].map((demoUser) => (
                        <div
                          key={demoUser.email}
                          onClick={() => {
                            setAuthEmail(demoUser.email);
                            setAuthPassword('password123');
                            // Find the account and log in instantly for seamless evaluation
                            const loadedAccountsStr = localStorage.getItem('lms_user_accounts');
                            const accounts = loadedAccountsStr ? JSON.parse(loadedAccountsStr) : DEFAULT_ACCOUNTS;
                            const found = accounts.find(
                              (u: any) => u.email.toLowerCase() === demoUser.email.toLowerCase()
                            );
                            if (found) {
                                handleLoginWithAccount(found);
                            } else {
                              // Fallback to initial list if not updated in state yet
                              const initialFound = DEFAULT_ACCOUNTS.find(
                                u => u.email.toLowerCase() === demoUser.email.toLowerCase()
                              );
                              if (initialFound) {
                                handleLoginWithAccount(initialFound);
                              }
                            }
                          }}
                          className="flex items-center gap-3 p-2 bg-slate-50 hover:bg-amber-50/40 border border-slate-200 hover:border-amber-400 rounded-xl cursor-pointer transition-all duration-200 group"
                        >
                          <div className={`h-7 w-7 rounded-full ${demoUser.color} text-white text-[10px] font-black flex items-center justify-center shrink-0 uppercase shadow-inner`}>
                            {demoUser.name.substring(0, 2)}
                          </div>
                          <div className="truncate flex-1">
                            <p className="text-[11px] font-bold text-slate-800 leading-none truncate group-hover:text-amber-605 transition-colors">{demoUser.name}</p>
                            <p className="text-[8px] font-mono text-slate-500 leading-none mt-1 truncate">{demoUser.email}</p>
                          </div>
                          <span className="text-[8px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5 shrink-0">
                            {demoUser.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Cameroon pride badge overlay */}
              <div className="pt-6 mt-6 border-t border-slate-200 flex items-center justify-between text-[11px] font-sans text-slate-600">
                <span className="flex items-center gap-1 font-medium">
                  <span className="w-2.5 h-1.5 bg-emerald-600 rounded-sm inline-block"></span>
                  <span className="w-2.5 h-1.5 bg-red-650 rounded-sm inline-block"></span>
                  <span className="w-2.5 h-1.5 bg-amber-400 rounded-sm inline-block"></span>
                  EduFlow Cameroun
                </span>
                <span className="text-slate-400 font-semibold font-mono text-[9px] uppercase">G_ACCOUNT.AUTHENTIC</span>
              </div>

            </div>

            {/* Real Authentic Google Sign In Footer */}
            <div className="z-10 w-full max-w-[440px] mt-4 flex items-center justify-between text-xs text-slate-500 px-4 select-none">
              <div>
                <span>Français (Cameroun)</span>
              </div>
              <div className="flex gap-4">
                <a href="#help" onClick={(e) => { e.preventDefault(); alert("Portail d'aide universitaire LMS. Pour de l'assistance composez votre code unique d'accès ou l'email du professeur."); }} className="hover:text-slate-800 transition-colors">Aide</a>
                <a href="#privacy" onClick={(e) => { e.preventDefault(); alert("Politique de protection des données scolaires et informations nationales administratives."); }} className="hover:text-slate-800 transition-colors">Confidentialité</a>
                <a href="#terms" onClick={(e) => { e.preventDefault(); alert("Conditions générales de formation en ligne et de certification pédagogique."); }} className="hover:text-slate-800 transition-colors">Conditions</a>
              </div>
            </div>

          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-105 font-sans text-slate-800" id="lms-application-root">
      
      {/* Dynamic Header & Role Toggle */}
      <RoleSelector 
        currentRole={role} 
        onRoleChange={setRole}
        studentName={studentName}
        onStudentNameChange={handleStudentNameChange}
        onLogout={handleLogout}
      />


      {/* Tutorial splash banner */}
      {showQuickTutorial && (
        <div className="max-w-7xl mx-auto px-6 pt-4" id="tutorial-banner">
          <div className="bg-indigo-600/10 border border-indigo-200 rounded-2xl p-4 flex items-start gap-3 relative">
            <Sparkles className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5 animate-bounce" />
            <div className="text-xs text-indigo-950 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                🎓 Comment explorer facilement ce projet académique ?
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-indigo-900">
                <p>
                  <strong>1. Enseignant 🧑‍🏫 :</strong> Allez sur "Développement Web & AJAX", cliquez sur <i>Ajouter un chapitre</i> pour créer une nouvelle leçon PDF/Vidéo avec ses évaluations QCM.
                </p>
                <p>
                  <strong>2. Étudiant 🎒 :</strong> Suivez un chapitre (lisez la théorie PDF ou regardez la vidéo) puis testez vos connaissances. Votre moyenne et progression (%) recalculent instamment.
                </p>
                <p>
                  <strong>3. Promoteur 🏆 :</strong> Regroupez des cours dans "Modules", suivez les résultats de la classe  et cliquez sur <i>Attribuer Certificat</i> pour l'imprimer en PDF.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowQuickTutorial(false)}
              className="absolute right-3 top-3 text-[10px] bg-indigo-200/40 hover:bg-indigo-200 text-indigo-900 px-2 py-0.5 rounded-lg border border-indigo-300 font-bold"
            >
              Masquer
            </button>
          </div>
        </div>
      )}

      {/* Main Dynamic View switcher */}
      <main className="pb-24">
        {role === 'enseignant' && (
          <TeacherDashboard 
            courses={courses}
            lessons={lessons}
            evaluations={evaluations}
            onAddCourse={handleAddCourse}
            onAddLesson={handleAddLesson}
            onDeleteCourse={handleDeleteCourse}
            studentName={studentName}
            studentProgressList={classProgressList}
            virtualClassrooms={virtualClassrooms}
            onAddClassroom={handleCreateClassroom}
            onAddTeacherToClassroom={handleAddTeacherToClassroom}
            onUpdateClassroomCourses={handleUpdateClassroomCourses}
            userAccounts={userAccounts}
            currentUser={currentUser}
            onImportCoursePackage={handleImportCoursePackage}
          />
        )}

        {role === 'etudiant' && (
          <StudentDashboard 
            courses={courses}
            lessons={lessons}
            evaluations={evaluations}
            studentProgresses={getActiveStudentProgressesParsed()}
            onCompleteEvaluation={handleCompleteEvaluation}
            modules={modules}
            certificates={certificates}
            studentName={studentName}
            virtualClassrooms={virtualClassrooms}
            onJoinClassroom={handleJoinClassroom}
            currentUser={currentUser}
          />
        )}

        {role === 'promoteur' && (
          <PromoterDashboard 
            courses={courses}
            modules={modules}
            certificates={certificates}
            studentProgressList={classProgressList}
            studentProgresses={getActiveStudentProgressesParsed()}
            onAddModule={handleAddModule}
            onDeleteModule={handleDeleteModule}
            onIssueCertificate={handleIssueCertificate}
            onRevokeCertificate={handleRevokeCertificate}
            lessons={lessons}
          />
        )}
      </main>

      {/* Sticky footer with reset or diagnostics indicators to align with university aesthetics */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 py-3 px-6 flex justify-between items-center text-[10px] font-mono text-slate-500 z-40">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>BDD Client AJAX : <strong className="text-slate-800">Synchronisée (Local Storage)</strong></span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetWorkspace}
            className="text-indigo-600 hover:text-red-500 flex items-center gap-1 hover:underline cursor-pointer"
            id="btn-hard-reset"
          >
            <RotateCcw className="h-3 w-3" />
            Remettre les données d'usine
          </button>
          <span className="text-slate-300">|</span>
          <span>Projet L2 © 2026</span>
        </div>
      </footer>

    </div>
  );
}
