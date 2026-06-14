/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Course, Lesson, Evaluation, QuizQuestion, VirtualClassroom, UserAccount } from '../types';
import { 
  Plus, 
  BookOpen, 
  FileText, 
  Video, 
  Trash2, 
  CheckCircle, 
  HelpCircle, 
  Users, 
  FileCheck, 
  Layers, 
  ArrowRight,
  GraduationCap,
  Share2,
  Key,
  Mail,
  PlusSquare,
  Sparkles,
  Clipboard,
  ShieldCheck,
  UserCheck,
  Download,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TeacherDashboardProps {
  courses: Course[];
  lessons: Lesson[];
  evaluations: Evaluation[];
  onAddCourse: (course: Course) => void;
  onAddLesson: (lesson: Lesson, evalEntity: Evaluation) => void;
  onDeleteCourse: (courseId: string) => void;
  studentName: string;
  studentProgressList: any[]; 
  virtualClassrooms: VirtualClassroom[];
  onAddClassroom: (name: string, description: string, courseIds: string[], customCode?: string) => any;
  onAddTeacherToClassroom: (classroomCode: string, teacherEmail: string) => void;
  onUpdateClassroomCourses: (classroomCode: string, courseIds: string[]) => void;
  userAccounts: UserAccount[];
  currentUser: UserAccount | null;
  onImportCoursePackage?: (courseData: any) => Course;
}

export default function TeacherDashboard({
  courses,
  lessons,
  evaluations,
  onAddCourse,
  onAddLesson,
  onDeleteCourse,
  studentName,
  studentProgressList,
  virtualClassrooms,
  onAddClassroom,
  onAddTeacherToClassroom,
  onUpdateClassroomCourses,
  userAccounts,
  currentUser,
  onImportCoursePackage
}: TeacherDashboardProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');

  // Upper navigation mode switcher
  const [dashboardMode, setDashboardMode] = useState<'courses' | 'classrooms'>('courses');

  // Virtual classroom management states
  const [showClassroomForm, setShowClassroomForm] = useState(false);
  const [classroomName, setClassroomName] = useState('');
  const [classroomDesc, setClassroomDesc] = useState('');
  const [classroomCustomCode, setClassroomCustomCode] = useState('');
  const [classroomSelectedCourses, setClassroomSelectedCourses] = useState<string[]>([]);
  const [inviteEmailMap, setInviteEmailMap] = useState<Record<string, string>>({});

  // Forms states for Adding Course
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('Ingénierie Web');
  const [newCourseTeacher, setNewCourseTeacher] = useState('Dr. Jean Dupont');
  const [newCourseSubsystem, setNewCourseSubsystem] = useState<'francophone' | 'anglophone' | 'bilingue'>('francophone');
  const [newCourseLevel, setNewCourseLevel] = useState<'secondaire_general' | 'secondaire_technique' | 'superieur' | 'professionnel'>('superieur');
  const [newCourseGradeClass, setNewCourseGradeClass] = useState('Licence 2 (L2)');
  const [newCourseOfficialExam, setNewCourseOfficialExam] = useState('Licence');

  // Forms states for Adding Lesson
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDesc, setNewLessonDesc] = useState('');
  const [newLessonFileType, setNewLessonFileType] = useState<'pdf' | 'video'>('pdf');
  const [newLessonFileUrl, setNewLessonFileUrl] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  
  // Quiz creator states
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    {
      id: 'q-temp-1',
      questionText: 'Est-ce que le protocole HTTP est sans état (stateless) ?',
      options: ['Oui', 'Non', 'Seulement par requêtes AJAX', 'Seulement en PHP'],
      correctAnswerIndex: 0
    }
  ]);

  const [currentQText, setCurrentQText] = useState('');
  const [currentOptions, setCurrentOptions] = useState<string[]>(['', '', '', '']);
  const [currentCorrectIndex, setCurrentCorrectIndex] = useState<number>(0);

  // Active sub-tab inside course detail: 'lessons' | 'progress'
  const [activeTab, setActiveTab] = useState<'lessons' | 'progress'>('lessons');

  const selectedCourse = courses.find(c => c.id === selectedCourseId) || courses[0];

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim() || !newCourseDesc.trim()) return;

    const courseId = 'cours-' + Date.now().toString(36);
    const newCourseObj: Course = {
      id: courseId,
      title: newCourseTitle,
      description: newCourseDesc,
      category: newCourseCategory,
      teacherName: newCourseTeacher,
      createdAt: new Date().toISOString(),
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
      subsystem: newCourseSubsystem,
      level: newCourseLevel,
      gradeClass: newCourseGradeClass,
      officialExam: newCourseOfficialExam
    };

    onAddCourse(newCourseObj);
    setSelectedCourseId(courseId);
    
    // reset form
    setNewCourseTitle('');
    setNewCourseDesc('');
    setNewCourseGradeClass('Licence 2 (L2)');
    setShowCourseForm(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json || (!json.course && !json.title)) {
          alert("Format de fichier invalide. Veuillez importer un fichier JSON de cours valide.");
          return;
        }

        let courseToImport = json.course ? json.course : json;
        let lessonsToImport = json.lessons || [];
        let evaluationsToImport = json.evaluations || [];

        const packageData = {
          course: {
            title: courseToImport.title,
            description: courseToImport.description,
            category: courseToImport.category,
            teacherName: courseToImport.teacherName || (currentUser?.name || 'Dr. Jean Dupont'),
            subsystem: courseToImport.subsystem,
            level: courseToImport.level,
            gradeClass: courseToImport.gradeClass,
            officialExam: courseToImport.officialExam,
            image: courseToImport.image
          },
          lessons: lessonsToImport,
          evaluations: evaluationsToImport
        };

        if (onImportCoursePackage) {
          const newCourse = onImportCoursePackage(packageData);
          if (newCourse) {
            setSelectedCourseId(newCourse.id);
            alert(`Succès : Le cours "${newCourse.title}" et ses ${lessonsToImport.length} leçons ont été importés avec succès depuis votre ordinateur !`);
          }
        }
      } catch (error) {
        console.error(error);
        alert("Erreur lors de la lecture du fichier JSON. Assurez-vous qu'il s'agit d'un format de cours valide.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportSelectedCourse = () => {
    if (!selectedCourse) {
      alert("Aucun cours sélectionné pour l'exportation.");
      return;
    }

    const courseLessons = lessons.filter(l => l.courseId === selectedCourse.id);
    const lessonIds = courseLessons.map(l => l.id);
    const courseEvals = evaluations.filter(ev => lessonIds.includes(ev.lessonId));

    const exportData = {
      course: selectedCourse,
      lessons: courseLessons,
      evaluations: courseEvals
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    const safeTitle = selectedCourse.title.toLowerCase().replace(/[^a-z0-9]/g, "_");
    downloadAnchor.setAttribute("download", `cours_${safeTitle}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDownloadTemplate = () => {
    const samplePack = {
      course: {
        title: "Algorithmes de Routage IP",
        description: "Cours approfondi sur OSPF, BGP et le routage sous IPV6.",
        category: "Réseaux & Protocoles",
        teacherName: currentUser?.name || "Dr. Jean Dupont",
        subsystem: "bilingue",
        level: "superieur",
        gradeClass: "Licence 2 (L2)",
        officialExam: "Licence"
      },
      lessons: [
        {
          id: "lesson-sample-1",
          title: "Introduction au routage dynamique",
          description: "Définition des protocoles à vecteur de distance vs état de lien.",
          fileType: "pdf",
          fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          content: "Le routage dynamique est le processus par lequel les routeurs communiquent entre eux pour échanger des informations sur l'état des réseaux connectés. Il existe deux grandes familles de protocoles : IGP (Interior Gateway Protocol) et EGP (Exterior Gateway Protocol). Dans l'IGP, on distingue les protocoles à vecteur de distance comme RIP et EIGRP, et les protocoles à état de lien comme OSPF. OSPF utilise l'algorithme de Dijkstra (Shortest Path First) pour calculer la route la plus courte vers chaque réseau.",
          order: 1
        }
      ],
      evaluations: [
        {
          lessonId: "lesson-sample-1",
          title: "Évaluation : Introduction au routage dynamique",
          questions: [
            {
              id: "q-sample-1",
              questionText: "Quel algorithme est utilisé par le protocole OSPF ?",
              options: [
                "Algorithme de Dijkstra",
                "Algorithme de Bellman-Ford",
                "Algorithme de Floyd-Warshall",
                "Algorithme de Prim"
              ],
              correctAnswerIndex: 0
            }
          ]
        }
      ]
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(samplePack, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "modele_cours_eduflow.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleAddQuestion = () => {
    if (!currentQText.trim() || currentOptions.some(opt => !opt.trim())) {
      alert("Veuillez saisir la question et toutes les 4 options.");
      return;
    }

    const newQuestion: QuizQuestion = {
      id: 'q-' + Date.now() + Math.random().toString(36).substring(2, 5),
      questionText: currentQText,
      options: [...currentOptions],
      correctAnswerIndex: currentCorrectIndex
    };

    setQuizQuestions([...quizQuestions, newQuestion]);

    // reset question creator form
    setCurrentQText('');
    setCurrentOptions(['', '', '', '']);
    setCurrentCorrectIndex(0);
  };

  const handleRemoveQuestion = (qId: string) => {
    setQuizQuestions(quizQuestions.filter(q => q.id !== qId));
  };

  const handleCreateLessonAndQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim() || !newLessonContent.trim()) {
      alert("Veuillez remplir au moins le titre et le contenu théorique de la leçon.");
      return;
    }

    if (quizQuestions.length === 0) {
      alert("Pour valider la leçon, vous devez ajouter au moins une question d'évaluation pour les étudiants.");
      return;
    }

    const lessonId = 'lesson-' + Date.now().toString(36);
    const courseLessons = lessons.filter(l => l.courseId === selectedCourseId);
    
    const newLessonObj: Lesson = {
      id: lessonId,
      courseId: selectedCourseId,
      title: newLessonTitle,
      description: newLessonDesc || 'Aucune description fournie',
      fileType: newLessonFileType,
      fileUrl: newLessonFileUrl || (newLessonFileType === 'pdf' ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : 'https://www.youtube.com/embed/OEV8gMkGK90'),
      content: newLessonContent,
      order: courseLessons.length + 1
    };

    const newEvalObj: Evaluation = {
      id: 'eval-' + lessonId,
      lessonId: lessonId,
      title: `Évaluation : ${newLessonTitle}`,
      questions: [...quizQuestions]
    };

    onAddLesson(newLessonObj, newEvalObj);

    // reset all lesson creation state
    setNewLessonTitle('');
    setNewLessonDesc('');
    setNewLessonFileUrl('');
    setNewLessonContent('');
    setSelectedCourseId(selectedCourseId);
    setQuizQuestions([
      {
        id: 'q-temp-def',
        questionText: 'Question de révision 1 ?',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswerIndex: 0
      }
    ]);
    setShowLessonForm(false);
  };

  const teacherClassrooms = virtualClassrooms.filter(cls => 
    cls.createdBy.toLowerCase() === (currentUser?.email || '').toLowerCase() ||
    cls.allowedTeacherEmails.some(email => email.toLowerCase() === (currentUser?.email || '').toLowerCase())
  );

  const handleCreateNewClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classroomName.trim() || !classroomDesc.trim()) {
      alert("Veuillez remplir le nom et la description de la classe virtuelle.");
      return;
    }
    const result = onAddClassroom(classroomName, classroomDesc, classroomSelectedCourses, classroomCustomCode);
    if (result === null) {
      // Means code is duplicate and creation was aborted
      return;
    }
    setClassroomName('');
    setClassroomDesc('');
    setClassroomCustomCode('');
    setClassroomSelectedCourses([]);
    setShowClassroomForm(false);
  };

  const currentCourseLessons = lessons.filter(l => l.courseId === (selectedCourse?.id || ''));

  // Handle default selected class
  const [selectedClassCode, setSelectedClassCode] = useState<string>('');
  const selectedClassroom = teacherClassrooms.find(cls => cls.code.toUpperCase() === selectedClassCode.toUpperCase()) || teacherClassrooms[0];

  const getStudentNameFromEmail = (email: string) => {
    const foundAcc = userAccounts.find(acc => acc.email.toLowerCase() === email.toLowerCase());
    return foundAcc ? foundAcc.name : email.split('@')[0];
  };

  return (
    <div className="p-6 max-w-7xl mx-auto" id="teacher-dashboard">
      
      {/* State-of-the-art interactive Header block with bilingual accents */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200/80 pb-5 mb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 rounded-full text-[10px] uppercase tracking-[0.1em] text-red-650 font-mono mb-2 shadow-sm font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-650 animate-pulse"></span>
            PORTAIL ACADÉMIQUE PROFESSIONNEL
          </div>
          <h1 className="text-2xl font-black text-slate-950 tracking-tight uppercase flex items-center gap-2">
            <span>TABLEAU DE BORD</span>
            <span className="text-red-650 bg-gradient-to-r from-red-650 to-amber-500 bg-clip-text text-transparent">ENSEIGNANT</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Bienvenue, <strong className="text-slate-800">{currentUser?.name || "Enseignant LMS"}</strong> ({currentUser?.email || "prof@minesec"}). Gérez vos ressources pédagogiques.</p>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 max-w-md shrink-0">
          <button
            type="button"
            onClick={() => setDashboardMode('courses')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
              dashboardMode === 'courses'
                ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Programmes & Leçons
          </button>
          <button
            type="button"
            onClick={() => {
              setDashboardMode('classrooms');
              if (teacherClassrooms.length > 0 && !selectedClassCode) {
                setSelectedClassCode(teacherClassrooms[0].code);
              }
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
              dashboardMode === 'classrooms'
                ? 'bg-white text-teal-600 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Classes Virtuelles ({teacherClassrooms.length})
          </button>
        </div>
      </div>

      {dashboardMode === 'courses' ? (
        <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COLUMN: List of Courses */}
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <BookOpen className="text-indigo-600 h-5 w-5" />
                Vos Cours et Matières
              </h2>
              <p className="text-xs text-slate-500">Sélectionnez ou créez vos programmes de Licence L2</p>
            </div>
            
            <button
              id="btn-show-course-form"
              onClick={() => setShowCourseForm(!showCourseForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-2.5 shadow-md flex items-center justify-center transition-all duration-300"
              title="Ajouter un nouveau cours"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* New Course Form Popup-Inline */}
          {showCourseForm && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleCreateCourse}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl space-y-4"
              id="course-creation-form"
            >
              <h3 className="text-sm font-semibold text-slate-800">Création d'une nouvelle matière L2</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Intitulé de la matière</label>
                  <input
                    type="text"
                    required
                    id="new-course-title"
                    value={newCourseTitle}
                    onChange={e => setNewCourseTitle(e.target.value)}
                    placeholder="Ex: Analyse Numérique, Programmation Web avancée"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Catégorie</label>
                  <select
                    value={newCourseCategory}
                    id="new-course-category"
                    onChange={e => setNewCourseCategory(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white text-slate-800"
                    style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                  >
                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Ingénierie Web">Ingénierie Web</option>
                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Systèmes de Données">Systèmes de Données</option>
                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Sciences de l'Ingénierie">Sciences de l'Ingénierie</option>
                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Mathématiques & Algorithmes">Mathématiques & Algorithmes</option>
                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Réseaux & Protocoles">Réseaux & Protocoles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Enseignant responsable</label>
                  <input
                    type="text"
                    required
                    id="new-course-teacher"
                    value={newCourseTeacher}
                    onChange={e => setNewCourseTeacher(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                {/* Cameroonian National Framework Classification Details */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">Sous-Système</label>
                    <select
                      value={newCourseSubsystem}
                      onChange={e => setNewCourseSubsystem(e.target.value as any)}
                      className="w-full border border-slate-200 bg-white rounded-lg px-2 py-1 text-[11px] focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700 font-sans"
                      style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                    >
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="francophone">Francophone 🇨🇲</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="anglophone">Anglophone 🇬🇧</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="bilingue">Bilingue / Commun 🌐</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">Type Enseignement</label>
                    <select
                      value={newCourseLevel}
                      onChange={e => setNewCourseLevel(e.target.value as any)}
                      className="w-full border border-slate-200 bg-white rounded-lg px-2 py-1 text-[11px] focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700 font-sans"
                      style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                    >
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="secondaire_general">Secondaire Général</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="secondaire_technique">Secondaire Technique</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="superieur">Supérieur (Univ)</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="professionnel">Formation Pro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">Classe Cible</label>
                    <input
                      type="text"
                      required
                      value={newCourseGradeClass}
                      onChange={e => setNewCourseGradeClass(e.target.value)}
                      placeholder="Ex: Terminale C, L2, Form 3"
                      className="w-full border border-slate-200 bg-white rounded-lg px-2 py-1 text-[11px] focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">Examen Officiel</label>
                    <select
                      value={newCourseOfficialExam}
                      onChange={e => setNewCourseOfficialExam(e.target.value)}
                      className="w-full border border-slate-200 bg-white rounded-lg px-2 py-1 text-[11px] focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-700 font-sans"
                      style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                    >
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Aucun">Aucun examen</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="BACC">Baccalauréat</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="PROBATOIRE">Probatoire</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="GCE A-Level">GCE A-Level</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="GCE O-Level">GCE O-Level</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="BEPC">BEPC</option>
                      <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="Licence">Licence</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Description pédagogique et Objectifs</label>
                  <textarea
                    required
                    id="new-course-desc"
                    value={newCourseDesc}
                    onChange={e => setNewCourseDesc(e.target.value)}
                    rows={3}
                    placeholder="Qu'est-ce que l'étudiant L2 va maîtriser à la fin de cette matière ?"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCourseForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  id="submit-create-course"
                  className="px-5 py-2 text-xs bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-md transition-colors selection:bg-orange-705"
                >
                  Enregistrer
                </button>
              </div>
            </motion.form>
          )}

          {/* Import/Export Course Quick Tools Panel */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 font-mono">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
              Échange de cours (.json)
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Partagez instantanément des cours complets (avec leçons & quiz QCM) ou importez un cours sauvegardé sur votre ordinateur.
            </p>
            
            <div className="flex gap-2 pt-1">
              {/* Import Button Trigger */}
              <label className="flex-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-1 cursor-pointer transition-all shadow-xs">
                <Upload className="h-3.5 w-3.5 text-indigo-600" />
                <span>Importer</span>
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleFileImport} 
                  className="hidden" 
                />
              </label>

              {/* Export Selected Button */}
              <button
                type="button"
                onClick={handleExportSelectedCourse}
                disabled={!selectedCourse}
                className="flex-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 disabled:opacity-40 disabled:hover:bg-white text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-1 cursor-pointer transition-all shadow-xs"
                title={selectedCourse ? `Exporter "${selectedCourse.title}"` : "Sélectionnez un cours à exporter"}
              >
                <Download className="h-3.5 w-3.5 text-emerald-600" />
                <span>Exporter</span>
              </button>
            </div>

            {/* Template Download Link */}
            <div className="flex justify-between items-center text-[10px] pt-1 text-indigo-600 font-medium border-t border-slate-200/60 mt-1">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="hover:underline flex items-center gap-1 text-indigo-700 font-bold"
              >
                📥 Télécharger le modèle (.json)
              </button>
            </div>
          </div>

          {/* Courses List Cards */}
          <div className="space-y-3" id="courses-list-container">
            {courses.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                Aucun cours n'a été créé. Cliquez sur le bouton "+" pour démarrer.
              </p>
            ) : (
              courses.map(course => {
                const countLessons = lessons.filter(l => l.courseId === course.id).length;
                const isSelected = selectedCourseId === course.id;

                return (
                  <div
                    key={course.id}
                    id={`teacher-course-card-${course.id}`}
                    onClick={() => {
                      setSelectedCourseId(course.id);
                      setShowLessonForm(false);
                    }}
                    className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer ${
                      isSelected 
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-md' 
                        : 'border-slate-200 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <span className="font-mono text-[9px] font-bold text-indigo-600 bg-indigo-100/60 px-2 py-0.5 rounded-full uppercase">
                          {course.category}
                        </span>
                        <h4 className="font-semibold text-slate-900 text-sm mt-1.5 group-hover:text-indigo-600">
                          {course.title}
                        </h4>
                        <p className="text-slate-500 text-xs mt-1 line-clamp-1">{course.description}</p>
                      </div>
                      
                      {/* Delete course button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Voulez-vous vraiment supprimer le cours "${course.title}" ? Cela supprimera toutes les leçons rattachées.`)) {
                            onDeleteCourse(course.id);
                            if (selectedCourseId === course.id) {
                              setSelectedCourseId(courses.find(c => c.id !== course.id)?.id || '');
                            }
                          }
                        }}
                        className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-white transition-colors"
                        title="Supprimer la matière"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t mt-3 border-slate-200/50">
                      <span className="flex items-center gap-1 font-medium text-slate-600">
                        {course.teacherName}
                      </span>
                      <span className="bg-slate-200/60 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                        {countLessons} {countLessons > 1 ? 'leçons' : 'leçon'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>


        {/* RIGHT COLUMN: Selected Course Detail view, adding Lessons */}
        <div className="w-full lg:w-2/3">
          {selectedCourse ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="course-details-panel">
              
              {/* Cover Banner */}
              <div 
                className="h-36 bg-cover bg-center relative flex items-end p-6 border-b border-slate-100"
                style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.8)), url(${selectedCourse.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'})` }}
              >
                <div>
                  <h3 className="text-lg md:text-2xl font-bold text-white tracking-tight">{selectedCourse.title}</h3>
                  <p className="text-indigo-200 text-xs mt-1.5 flex items-center gap-1.5 font-mono">
                    Responsable : <span className="text-white font-sans">{selectedCourse.teacherName}</span>
                  </p>
                </div>
              </div>

              {/* Navigation in Course: Lessons vs Students progression reports */}
              <div className="flex border-b border-slate-100 bg-slate-50/50">
                <button
                  id="tab-btn-lessons"
                  onClick={() => setActiveTab('lessons')}
                  className={`flex-1 py-3 text-xs font-semibold tracking-wide border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'lessons'
                      ? 'border-indigo-600 text-indigo-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Séquences de Leçons & Évaluations</span>
                </button>
                <button
                  id="tab-btn-progress"
                  onClick={() => setActiveTab('progress')}
                  className={`flex-1 py-3 text-xs font-semibold tracking-wide border-b-2 flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'progress'
                      ? 'border-indigo-600 text-indigo-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  <span>Résultats & Notes obtenues (L2)</span>
                </button>
              </div>

              <div className="p-6">
                
                {activeTab === 'lessons' ? (
                  <div className="space-y-6">
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Programme d'enseignement ({currentCourseLessons.length} leçons)
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">La validation de chaque chapitre intermédiaire s'accompagne d'un test obligatoire.</p>
                      </div>
                      
                      {!showLessonForm && (
                        <button
                          id="btn-show-lesson-form"
                          onClick={() => {
                            setShowLessonForm(true);
                            // seed simple placeholder question
                            setQuizQuestions([
                              {
                                id: 'q-temp-def',
                                questionText: 'Parmi ces propositions, laquelle définit au mieux le concept enseigné ?',
                                options: ['Réponse correcte 1', 'Réponse alternative 2', 'Réponse alternative 3', 'Réponse alternative 4'],
                                correctAnswerIndex: 0
                              }
                            ]);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-medium px-4 py-2 flex items-center gap-1.5 shadow-md shadow-indigo-600/10 transition-all duration-300"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Ajouter un chapitre</span>
                        </button>
                      )}
                    </div>

                    {/* Show form when teacher clicks on Adding Lesson */}
                    <AnimatePresence>
                      {showLessonForm && (
                        <motion.form
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleCreateLessonAndQuiz}
                          className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-5"
                          id="lesson-creation-form"
                        >
                          <div className="border-b border-indigo-100 pb-3">
                            <h4 className="text-sm font-bold text-indigo-900">Nouveau Chapitre et Évaluation</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">Indiquez la théorie, le format de ressource (PDF où Vidéo) et définissez le questionnaire obligatoire.</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div>
                                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Titre de la leçon/chapitre</label>
                                <input
                                  type="text"
                                  required
                                  id="new-lesson-title"
                                  value={newLessonTitle}
                                  onChange={e => setNewLessonTitle(e.target.value)}
                                  placeholder="Ex: Leçon 3 : Gestion du Cache d'API"
                                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Résumé court</label>
                                <input
                                  type="text"
                                  id="new-lesson-desc"
                                  value={newLessonDesc}
                                  onChange={e => setNewLessonDesc(e.target.value)}
                                  placeholder="Ex: Développer les aspects asynchrones avancés"
                                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Format de support</label>
                                  <select
                                    value={newLessonFileType}
                                    id="new-lesson-file-type"
                                    onChange={e => setNewLessonFileType(e.target.value as 'pdf' | 'video')}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white text-slate-800 font-sans"
                                    style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                                  >
                                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="pdf">📄 Document d'étude (PDF)</option>
                                    <option style={{ backgroundColor: '#ffffff', color: '#1e293b' }} value="video">🎥 Leçon Vidéo (YouTube Embed)</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Lien du document / Vidéo</label>
                                  <input
                                    type="text"
                                    id="new-lesson-url"
                                    value={newLessonFileUrl}
                                    onChange={e => setNewLessonFileUrl(e.target.value)}
                                    placeholder={newLessonFileType === 'pdf' ? 'https://...' : 'https://www.youtube.com/embed/...'}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-mono"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Contenu théorique (Markdown ou Texte brut d'apprentissage)</label>
                                <textarea
                                  required
                                  id="new-lesson-content"
                                  value={newLessonContent}
                                  onChange={e => setNewLessonContent(e.target.value)}
                                  rows={8}
                                  placeholder="Rédigez ici le cours théorique complet. Ce texte sera lu par l'étudiant à la place ou en complément du fichier PDF..."
                                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-sans resize-none"
                                />
                              </div>
                            </div>

                            {/* RIGHT PART of Lesson form: Quiz builder questions */}
                            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4">
                              <div className="border-b border-indigo-50 pb-2">
                                <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                  <FileCheck className="h-4 w-4 text-emerald-600" />
                                  Concepteur du QCM : Évaluation Obligatoire
                                </h5>
                                <p className="text-[10px] text-slate-400">Ce QCM sera proposé à l'étudiant directement après la lecture du cours.</p>
                              </div>

                              {/* Questions stack listed */}
                              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                {quizQuestions.length === 0 ? (
                                  <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded border border-amber-100 text-center">
                                    Attention : Ajoutez au moins une question pour sauvegarder la leçon.
                                  </p>
                                ) : (
                                  quizQuestions.map((q, idx) => (
                                    <div key={q.id} className="text-[11px] bg-slate-50 p-2 rounded border border-slate-100 flex items-start justify-between">
                                      <div className="space-y-1">
                                        <p className="font-semibold text-slate-700">Q{idx+1} : {q.questionText}</p>
                                        <p className="text-emerald-600 font-medium">Réponse correcte : {q.options[q.correctAnswerIndex]}</p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveQuestion(q.id)}
                                        className="text-slate-400 hover:text-red-500 p-1"
                                        title="Retirer cette question"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ))
                                )}
                              </div>

                              {/* Form to create a single question */}
                              <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 space-y-3">
                                <p className="text-[10px] font-bold text-slate-600 uppercase">Ajouter une question de contrôle :</p>
                                
                                <div>
                                  <input
                                    type="text"
                                    id="question-text-input"
                                    value={currentQText}
                                    onChange={e => setCurrentQText(e.target.value)}
                                    placeholder="Libellé de la question..."
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  {currentOptions.map((opt, oIdx) => (
                                    <div key={oIdx} className="flex flex-col gap-1">
                                      <input
                                        type="text"
                                        id={`option-input-${oIdx}`}
                                        value={opt}
                                        onChange={e => {
                                          const nextOpts = [...currentOptions];
                                          nextOpts[oIdx] = e.target.value;
                                          setCurrentOptions(nextOpts);
                                        }}
                                        placeholder={`Option ${oIdx + 1}`}
                                        className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] outline-none"
                                      />
                                      <label className="flex items-center gap-1.5 cursor-pointer text-[9px] text-slate-500 select-none px-1">
                                        <input
                                          type="radio"
                                          name="correct_choice_radio"
                                          checked={currentCorrectIndex === oIdx}
                                          onChange={() => setCurrentCorrectIndex(oIdx)}
                                        />
                                        <span>Correcte</span>
                                      </label>
                                    </div>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  id="btn-add-question-to-stack"
                                  onClick={handleAddQuestion}
                                  className="w-full bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50 rounded-lg text-xs py-1.5 font-bold flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Plus className="h-3 w-3" />
                                  Insérer cette question
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Footer Actions of Lesson Form */}
                          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                            <button
                              type="button"
                              onClick={() => setShowLessonForm(false)}
                              className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-200 rounded-xl transition-colors"
                            >
                              Annuler
                            </button>
                            <button
                              type="submit"
                              id="btn-save-lesson-and-quiz"
                              className="px-5 py-2 text-xs bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
                            >
                              Valider et Publier le Chapitre
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Published lessons list */}
                    <div className="space-y-3" id="published-lessons-container">
                      {currentCourseLessons.length === 0 ? (
                        <div className="text-center py-10 px-4 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          <Layers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-slate-500 font-medium text-xs">Aucune leçon publiée dans cette matière.</p>
                          <p className="text-[11px] text-slate-400 mt-1">Créez votre première session d'apprentissage contenant vos résumés et questionnaires.</p>
                        </div>
                      ) : (
                        currentCourseLessons
                          .sort((a,b) => a.order - b.order)
                          .map((lesson, idx) => {
                            const lessonEval = evaluations.find(e => e.lessonId === lesson.id);
                            const questionCount = lessonEval?.questions.length || 0;

                            return (
                              <div
                                key={lesson.id}
                                id={`lesson-item-${lesson.id}`}
                                className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                              >
                                <div className="flex items-start gap-3">
                                  <div className={`p-2 rounded-lg mt-0.5 ${
                                    lesson.fileType === 'pdf' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                                  }`}>
                                    {lesson.fileType === 'pdf' ? (
                                      <FileText className="h-4.5 w-4.5" />
                                    ) : (
                                      <Video className="h-4.5 w-4.5" />
                                    )}
                                  </div>
                                  <div>
                                    <h5 className="font-semibold text-slate-800 text-xs">
                                      Chapitre {idx+1} : {lesson.title}
                                    </h5>
                                    <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-1">{lesson.description}</p>
                                    <div className="flex items-center gap-2 mt-1.5">
                                      <span className="text-[10px] font-mono text-slate-500 bg-slate-100 rounded px-1.5 py-0.5">
                                        Type: {lesson.fileType.toUpperCase()}
                                      </span>
                                      <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 rounded px-1.5 py-0.5 flex items-center gap-1">
                                        <CheckCircle className="h-3 w-3 text-indigo-500" />
                                        Quiz actif ({questionCount} questions)
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 self-end md:self-auto">
                                  <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded border">
                                    Ordre: {lesson.order}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>

                  </div>
                ) : (
                  /* PROGRESS SUB-TAB: SHOW STUDENT GRADES */
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-slate-850 uppercase tracking-wider">
                        Rapports académiques et Suivi de Progression
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">Consultez l'historique et les notes de vos étudiants à l'ensemble des évaluations du cours.</p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl border border-slate-150 overflow-hidden" id="teacher-student-progress-table">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200">
                            <th className="p-3 text-[10px] uppercase font-mono tracking-wider text-slate-600">Nom de l'étudiant</th>
                            <th className="p-3 text-[10px] uppercase font-mono tracking-wider text-slate-600">Séquences Validées</th>
                            <th className="p-3 text-[10px] uppercase font-mono tracking-wider text-slate-600">Moyenne obtenue (notes)</th>
                            <th className="p-3 text-[10px] uppercase font-mono tracking-wider text-slate-600">Avancement Global %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-xs text-slate-700 bg-white">
                          
                          {/* Loop over our simulated list of students */}
                          {studentProgressList.map((st, idx) => {
                            // Find their progress entity for this particular course
                            const progressKey = `${st.name}_${selectedCourse.id}`;
                            const lessonsOfThisCourse = lessons.filter(l => l.courseId === selectedCourse.id);
                            
                            // Let's mock a standard response if it's the current user or simulated class entities
                            const scores = st.progresses?.[selectedCourse.id]?.evaluationScores || {};
                            const completedIds = st.progresses?.[selectedCourse.id]?.completedLessons || [];
                            
                            const scoreKeys = Object.keys(scores);
                            const averageScore = scoreKeys.length > 0 
                              ? Math.round(scoreKeys.reduce((acc, k) => acc + scores[k], 0) / scoreKeys.length)
                              : 0;

                            // Calculate overall progression in % based on evaluated completed lessons versus total
                            const totalLessonsCount = lessonsOfThisCourse.length;
                            const progressPercentage = totalLessonsCount > 0
                              ? Math.round((completedIds.length / totalLessonsCount) * 100)
                              : 0;

                            return (
                              <tr key={idx} className="hover:bg-slate-50/50">
                                <td className="p-3 font-semibold text-slate-800 flex items-center gap-2">
                                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-slate-400 to-indigo-500 flex items-center justify-center text-[10px] text-white uppercase font-bold">
                                    {st.name.substring(0, 2)}
                                  </div>
                                  <span>{st.name} {st.name === studentName ? '(Vous)' : ''}</span>
                                </td>
                                <td className="p-3 text-slate-500 font-mono text-[11px]">
                                  {completedIds.length} / {totalLessonsCount} chapitres
                                </td>
                                <td className="p-3">
                                  {scoreKeys.length > 0 ? (
                                    <div className="flex items-center gap-1.5">
                                      <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                                        averageScore >= 70 ? 'bg-emerald-100 text-emerald-800' :
                                        averageScore >= 55 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                                      }`}>
                                        {averageScore} %
                                      </span>
                                      <span className="text-[11px] text-slate-400 font-mono">({averageScore / 5}/20)</span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 text-[11px] italic">Aucune note</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <div className="w-24 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                      <div 
                                        className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                                        style={{ width: `${progressPercentage}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-[11px] font-bold text-slate-700">{progressPercentage} %</span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>

            </div>
          ) : (
            <div className="bg-slate-100/50 text-slate-400 border border-dashed rounded-2xl flex flex-col items-center justify-center py-20 px-6">
              <BookOpen className="h-10 w-10 text-slate-300 mb-3" />
              <p className="font-medium text-xs">Sélectionnez une matière L2 dans la colonne de gauche ou créez-en une nouvelle.</p>
            </div>
          )}
        </div>

      </div>
      ) : (
        /* VIRTUAL CLASSROOMS CONTROL DECK - TAB 2 */
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Classroom lists & Form */}
          <div className="w-full lg:w-1/3 space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950 tracking-tight flex items-center gap-2 uppercase">
                  <span className="w-1.5 h-4 bg-teal-600 rounded"></span>
                  Vos Classes Virtuelles
                </h2>
                <p className="text-[11px] text-slate-500">Sélectionnez la classe ou ouvrez un nouveau corridor virtuel d'enseignement.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowClassroomForm(!showClassroomForm)}
                className="bg-teal-600 hover:bg-teal-750 text-white rounded-xl p-2.5 shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer"
                title="Créer une nouvelle classe"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Create Classroom Form Inline */}
            {showClassroomForm && (
              <motion.form
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleCreateNewClassroom}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl space-y-4 text-slate-800"
              >
                <div className="border-b pb-2 mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 font-mono flex items-center gap-1">
                    <PlusSquare className="h-4 w-4 text-teal-600 animate-pulse" />
                    Créer Salle de Classe Virtuelle
                  </span>
                  <span className="text-[9px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-bold font-mono font-semibold">AUTOMATIQUE</span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1 font-mono">Nom de la classe</label>
                    <input 
                      type="text"
                      required
                      value={classroomName}
                      onChange={e => setClassroomName(e.target.value)}
                      placeholder="Ex: L2 Génie Logiciel de Douala"
                      className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-teal-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1 font-mono">Description / Syllabus</label>
                    <textarea 
                      required
                      value={classroomDesc}
                      onChange={e => setClassroomDesc(e.target.value)}
                      rows={2}
                      placeholder="Ex: Regroupement de travaux pratiques pour les étudiants L2."
                      className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-teal-500 resize-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1 font-mono">
                      Code de Partage Enseignant / Co-Enseignant (Créez votre code personnalisé)
                    </label>
                    <input 
                      type="text"
                      value={classroomCustomCode}
                      onChange={e => setClassroomCustomCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
                      placeholder="Ex: BACC-PHY-G3"
                      className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-teal-500 transition-colors uppercase font-mono tracking-widest font-bold placeholder:normal-case placeholder:font-sans"
                    />
                    <p className="text-[9px] text-slate-400 mt-1 font-mono font-medium">
                      💡 Créez un code unique. Vous pourrez le partager avec vos collègues pour qu'ils collaborent dans cette même classe virtuelle. Laissez vide pour génération automatique.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-extrabold text-slate-500 mb-1 font-mono">Associer des Matières Directement :</label>
                    {courses.length === 0 ? (
                      <p className="text-[10px] text-slate-400">Aucun cours disponible pour l'association virtuelle.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-32 overflow-y-auto bg-slate-50 border p-2.5 rounded-xl">
                        {courses.map(course => {
                          const isSelected = classroomSelectedCourses.includes(course.id);
                          return (
                            <label key={course.id} className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer p-0.5 hover:bg-slate-100 rounded transition-colors font-semibold">
                              <input 
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  setClassroomSelectedCourses(prev => 
                                    isSelected ? prev.filter(id => id !== course.id) : [...prev, course.id]
                                  );
                                }}
                                className="rounded text-teal-600 focus:ring-teal-500"
                              />
                              <span className="truncate">{course.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t">
                  <button
                    type="button"
                    onClick={() => setShowClassroomForm(false)}
                    className="px-3 py-1.5 text-xs text-slate-405 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer font-semibold"
                  >
                    Créer la Classe
                  </button>
                </div>
              </motion.form>
            )}

            {/* List of accounts classrooms cards */}
            <div className="space-y-3">
              {teacherClassrooms.length === 0 ? (
                <div className="p-10 border border-dashed border-slate-200 text-center rounded-2xl flex flex-col items-center justify-center bg-slate-50/50">
                  <Users className="h-8 w-8 text-slate-300 mb-2 shrink-0 animate-pulse-slow" />
                  <p className="text-slate-700 font-bold text-xs uppercase font-mono">Aucune classe virtuelle active</p>
                  <p className="text-slate-450 text-[11px] mt-1 leading-normal">Créez un corridor de cours d'excellence en cliquant sur le bouton "+" ci-dessus.</p>
                </div>
              ) : (
                teacherClassrooms.map(cls => {
                  const isSelected = selectedClassroom?.id === cls.id;
                  const isCreator = cls.createdBy.toLowerCase() === (currentUser?.email || '').toLowerCase();
                  return (
                    <div
                      key={cls.id}
                      onClick={() => {
                        setSelectedClassCode(cls.code);
                      }}
                      className={`p-4 rounded-xl border transition-all duration-350 cursor-pointer text-slate-800 ${
                        isSelected 
                          ? 'border-teal-500 bg-teal-50/70 shadow-md scale-[1.01]' 
                          : 'border-slate-200 bg-white hover:bg-slate-55/60'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 bg-slate-900 border border-slate-750 text-teal-400 rounded leading-none">
                          CODE: {cls.code}
                        </span>
                        <span className="text-[9px] font-bold font-mono">
                          {isCreator ? (
                            <span className="text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 font-bold">Fondateur</span>
                          ) : (
                            <span className="text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200 font-bold">Co-Prof</span>
                          )}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-950 text-[13px] sm:text-sm mt-3 leading-tight">{cls.name}</h4>
                      <p className="text-slate-500 text-xs mt-1.5 line-clamp-2">{cls.description}</p>

                      <div className="flex justify-between items-center pt-3 border-t mt-3 border-slate-200/50 text-[10px] text-slate-500 font-mono font-semibold">
                        <span>📖 {cls.courseIds.length} cours</span>
                        <span>👥 {cls.studentEmails.length} élèves connectés</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Classroom Control & co-student lists */}
          <div className="w-full lg:w-2/3">
            {selectedClassroom ? (
              <div className="bg-white border rounded-2xl shadow-sm overflow-hidden p-6 text-slate-800 animate-fadeIn">
                <div className="flex flex-wrap justify-between items-center pb-4 border-b border-slate-150 mb-6 gap-3">
                  <div>
                    <span className="text-[9px] font-mono tracking-wider text-slate-450 uppercase font-bold">SÉRIE NUMÉRIQUE ACADÉMIQUE CAMEROUNAISE</span>
                    <h3 className="text-lg md:text-xl font-black text-slate-950 tracking-tight uppercase flex items-center gap-2 mt-1">
                      <span>CORRIDOR : {selectedClassroom.name}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-semibold">{selectedClassroom.description}</p>
                  </div>

                  {/* Creator details badge */}
                  <div className="bg-slate-50 border p-2.5 rounded-xl flex flex-col font-mono text-[10px] border-slate-200 shadow-sm">
                    <span className="text-slate-400 uppercase font-extrabold leading-none mb-1">Responsable Fondateur :</span>
                    <span className="text-slate-900 font-bold">{selectedClassroom.createdBy}</span>
                  </div>
                </div>

                {/* Secure Copyable Class Code Badges */}
                <div className="bg-teal-50 border-2 border-teal-500/20 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <span className="text-[10px] uppercase tracking-widest font-extrabold text-teal-850 font-mono block">PARTAGE ACADÉMIQUE DIRECT 🇨🇲</span>
                    <p className="text-xs text-teal-950 font-semibold leading-normal mt-0.5">
                      Pour connecter des étudiants camerounais à cette classe virtuelle, communiquez-leur ce code de couplage :
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-white border border-teal-300 rounded-xl py-2 px-3 ml-auto shrink-0 shadow-sm relative group">
                    <Key className="h-4 w-4 text-teal-600 animate-spin-slow animate-bounce" />
                    <span className="font-mono font-black tracking-widest text-teal-700 text-sm select-all">
                      {selectedClassroom.code}
                    </span>
                    <button 
                      type="button" 
                      onClick={() => {
                        navigator.clipboard.writeText(selectedClassroom.code);
                        alert(`Code unique "${selectedClassroom.code}" copié avec succès ! Communiquez ce code aux élèves.`);
                      }} 
                      className="text-[10px] font-mono font-black text-white bg-teal-600 hover:bg-slate-950 px-2.5 py-1 rounded transition-colors cursor-pointer"
                    >
                      Copier le code
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Grid element 1: Associated courses config */}
                  <div className="space-y-4">
                    {/* Courses associated list */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-inner">
                      <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest border-b pb-2 mb-3 flex items-center gap-1.5 font-mono text-teal-850">
                        <Layers className="h-4 w-4 text-indigo-500" />
                        Matières affectées ({selectedClassroom.courseIds.length})
                      </h4>

                      <div className="space-y-2 max-h-60 overflow-y-auto mb-2">
                        {courses.length === 0 ? (
                          <p className="text-[11px] text-slate-400">Aucun cours n'est encore disponible sur l'application.</p>
                        ) : (
                          courses.map(crs => {
                            const isAssigned = selectedClassroom.courseIds.includes(crs.id);
                            return (
                              <label key={crs.id} className="flex items-center gap-2.5 p-2 bg-white border border-slate-200/70 rounded-xl hover:bg-slate-100/50 transition-all cursor-pointer text-xs font-medium">
                                <input 
                                  type="checkbox"
                                  checked={isAssigned}
                                  onChange={() => {
                                    const nextCourseIds = isAssigned
                                      ? selectedClassroom.courseIds.filter(id => id !== crs.id)
                                      : [...selectedClassroom.courseIds, crs.id];
                                    onUpdateClassroomCourses(selectedClassroom.code, nextCourseIds);
                                  }}
                                  className="rounded text-teal-600 focus:ring-teal-500 shrink-0 cursor-pointer"
                                />
                                <div className="truncate">
                                  <p className="font-bold text-slate-900 truncate leading-none">{crs.title}</p>
                                  <p className="text-[9px] text-indigo-600 font-mono mt-1 uppercase">Type: {crs.category}</p>
                                </div>
                              </label>
                            );
                          })
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 font-mono leading-tight pt-1">💡 Cochez pour lier instantanément vos ressources et évaluations de cours dans cette classe.</p>
                    </div>

                    {/* Co-teaching grant access form */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-inner">
                      <h4 className="text-xs font-black text-slate-950 uppercase tracking-widest border-b pb-2 mb-3 flex items-center gap-1.5 font-mono text-amber-700">
                        <Share2 className="h-4 w-4" />
                        Partage avec un autre Enseignant
                      </h4>
                      
                      <p className="text-[11px] text-slate-600 mb-3 leading-relaxed font-semibold">
                        Collaborez avec un collègue en lui accordant l'accès. Il verra cette classe dans son espace, pourra y dispenser des cours et voir les notes des étudiants.
                      </p>

                      {/* Display authorised teacher list */}
                      {selectedClassroom.allowedTeacherEmails.length === 0 ? (
                        <p className="text-slate-400 text-[10px] font-mono mb-3 bg-white p-2.5 border border-dashed rounded-xl">Aucun co-enseignant invité pour le moment.</p>
                      ) : (
                        <div className="space-y-1.5 mb-3 max-h-32 overflow-y-auto">
                          {selectedClassroom.allowedTeacherEmails.map(email => (
                            <div key={email} className="flex items-center justify-between text-[11px] font-mono bg-white p-2 border rounded-xl shadow-sm border-slate-200 font-semibold">
                              <span className="text-slate-800">📧 {email}</span>
                              <span className="text-[8px] bg-emerald-50 text-emerald-850 border-emerald-200 font-bold px-2 rounded-full border">CO-PROF AUTORISÉ</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          const inviteEmail = inviteEmailMap[selectedClassroom.id] || '';
                          if (!inviteEmail.trim() || !inviteEmail.includes('@')) {
                            alert("Veuillez introduire une adresse email de collègue valide.");
                            return;
                          }
                          onAddTeacherToClassroom(selectedClassroom.code, inviteEmail);
                          setInviteEmailMap(prev => ({ ...prev, [selectedClassroom.id]: '' }));
                        }} 
                        className="flex gap-2"
                      >
                        <input 
                          type="email"
                          placeholder="Email: collegue.enseignant@yahoo.fr"
                          required
                          value={inviteEmailMap[selectedClassroom.id] || ''}
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-teal-500 font-mono font-semibold"
                          onChange={(e) => setInviteEmailMap(prev => ({ ...prev, [selectedClassroom.id]: e.target.value }))}
                        />
                        <button 
                          type="submit"
                          className="bg-red-650 hover:bg-neutral-900 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer font-mono font-bold shrink-0"
                        >
                          Accorder Accès
                        </button>
                      </form>
                    </div>

                  </div>

                  {/* Grid Element 2: Associated Students logs */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-inner">
                      
                      <div className="flex justify-between items-center border-b pb-2 mb-3">
                        <h4 className="text-[11px] font-black text-slate-950 uppercase tracking-widest flex items-center gap-1.5 font-mono text-teal-850">
                          <Users className="h-4 w-4" />
                          Emails des Élèves Connectés ({selectedClassroom.studentEmails.length})
                        </h4>
                        <span className="text-[9px] bg-slate-900 text-teal-400 px-2 py-0.5 rounded font-mono font-bold">ACTIFS 🇨🇲</span>
                      </div>

                      {/* Explicitly lists all emails of students connected to this virtual class */}
                      <p className="text-[11px] text-slate-600 mb-3 leading-normal font-semibold">
                        Voici les courriels de tous les élèves authentifiés et connectés à votre corridor virtuel :
                      </p>

                      {selectedClassroom.studentEmails.length === 0 ? (
                        <div className="text-center py-12 bg-white border rounded-2xl border-dashed">
                          <Users className="h-8 w-8 text-slate-300 mx-auto animate-pulse mb-1 shrink-0" />
                          <p className="text-xs font-mono text-slate-400 font-bold leading-none">Aucun élève n'a rejoint pour le moment.</p>
                          <p className="text-[10px] text-slate-400 mt-1.5">Partagez votre code unique de classe avec vos apprenants.</p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-[340px] overflow-y-auto">
                          {selectedClassroom.studentEmails.map(email => {
                            const fullStudentName = getStudentNameFromEmail(email);
                            return (
                              <div key={email} className="bg-white p-3 border border-slate-205 rounded-xl flex items-center gap-3 shadow-sm hover:scale-[1.01] transition-all">
                                <div className="h-8 w-8 rounded-full bg-slate-900 text-teal-400 font-black flex items-center justify-center text-xs border border-teal-500/20 shrink-0">
                                  {fullStudentName.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="truncate">
                                  <p className="text-xs font-bold text-slate-950 leading-none truncate">{fullStudentName}</p>
                                  <p className="text-[10px] text-indigo-600 font-mono mt-1.5 select-all font-bold">📧 {email}</p>
                                </div>
                                <span className="ml-auto text-[8px] bg-emerald-50 text-emerald-800 border border-emerald-250 rounded px-1.5 py-0.5 font-bold font-mono tracking-tighter shrink-0">
                                  ● INSCRIT
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <div className="bg-slate-100/50 text-slate-400 border border-dashed rounded-2xl flex flex-col items-center justify-center py-24 px-6">
                <Users className="h-10 w-10 text-slate-300 mb-3 shrink-0 animate-pulse" />
                <p className="font-semibold text-xs leading-none">Sélectionnez une classe virtuelle dans l'annuaire de gauche.</p>
                <p className="text-[11px] text-slate-400 mt-1 font-semibold">Vous pourrez y affecter des matières, des co-enseignants et inspecter les courriels.</p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
