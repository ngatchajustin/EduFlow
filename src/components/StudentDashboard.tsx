/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Course, Lesson, Evaluation, StudentProgress, CourseModule, Certificate, VirtualClassroom, UserAccount } from '../types';
import { 
  BookOpen, 
  CheckCircle, 
  Circle, 
  FileText, 
  Video, 
  Award, 
  ArrowLeft, 
  Layers, 
  Download, 
  Play, 
  Eye, 
  RefreshCw,
  HelpCircle,
  Users,
  Plus,
  Key,
  ShieldCheck,
  AwardIcon,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudentDashboardProps {
  courses: Course[];
  lessons: Lesson[];
  evaluations: Evaluation[];
  studentProgresses: Record<string, StudentProgress>; // courseId -> progress mapping
  onCompleteEvaluation: (courseId: string, lessonId: string, score: number) => void;
  modules: CourseModule[];
  certificates: Certificate[];
  studentName: string;
  virtualClassrooms: VirtualClassroom[];
  onJoinClassroom: (classroomCode: string) => boolean | { success: boolean; message: string };
  currentUser: UserAccount | null;
}

export default function StudentDashboard({
  courses,
  lessons,
  evaluations,
  studentProgresses,
  onCompleteEvaluation,
  modules,
  certificates,
  studentName,
  virtualClassrooms,
  onJoinClassroom,
  currentUser
}: StudentDashboardProps) {
  
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  
  // Quiz evaluation state
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null); // maps to evaluationId
  const [userSelectedAnswers, setUserSelectedAnswers] = useState<Record<string, number>>({}); // questionId -> selectedOptionIdx
  const [quizResult, setQuizResult] = useState<{ score: number; submitted: boolean } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Active student tab inside home or course: 'courses' | 'certificates'
  const [activeTab, setActiveTab] = useState<'courses' | 'certificates'>('courses');

  // Cameroonian National Curriculum Adaptive Filters State
  const [subsystemFilter, setSubsystemFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [examFilter, setExamFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Local state for classroom coupling code input
  const [classroomJoinCodeInput, setClassroomJoinCodeInput] = useState('');

  // Find joined classrooms
  const studentJoinedClassrooms = virtualClassrooms.filter(cls => 
    cls.studentEmails.some(email => email.toLowerCase() === (currentUser?.email || '').toLowerCase())
  );

  // Find all course IDs that are inside virtual classrooms
  const allClassroomCourseIds = virtualClassrooms.reduce<string[]>((acc, cls) => [...acc, ...cls.courseIds], []);

  // Filter courses visible to this student:
  // - Public courses (not associated to any virtual classroom)
  // - Or courses associated to a virtual classroom this student has joined!
  const studentVisibleCourses = courses.filter(course => {
    const isRestricted = allClassroomCourseIds.includes(course.id);
    if (!isRestricted) return true; // public course
    
    // Check if the student has joined the class hosting this course
    const isJoined = studentJoinedClassrooms.some(cls => cls.courseIds.includes(course.id));
    return isJoined;
  });

  const selectedCourse = studentVisibleCourses.find(c => c.id === selectedCourseId);
  const selectedLesson = lessons.find(l => l.id === selectedLessonId);
  const currentCourseLessons = selectedCourse 
    ? lessons.filter(l => l.courseId === selectedCourse.id).sort((a,b) => a.order - b.order)
    : [];

  const handleSelectCourse = (cId: string) => {
    setSelectedCourseId(cId);
    setSelectedLessonId(null);
    setActiveQuizId(null);
    setQuizResult(null);
  };

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLessonId(lesson.id);
    setActiveQuizId(null);
    setQuizResult(null);
    setUserSelectedAnswers({});
  };

  const currentProgress = selectedCourseId ? studentProgresses[selectedCourseId] : null;

  // Compute course progression in % based on: Average of scores in completed lessons relative to all lesson count
  const calculateCourseProgressPercentage = (courseId: string) => {
    const courseLessons = lessons.filter(l => l.courseId === courseId);
    if (courseLessons.length === 0) return 0;

    const prog = studentProgresses[courseId];
    if (!prog) return 0;

    // Sum scores of all lessons. If an evaluation is taken, use its score (0-100). If not, it contributes 0.
    let totalScoreSum = 0;
    courseLessons.forEach(l => {
      const score = prog.evaluationScores[l.id] || 0;
      totalScoreSum += score;
    });

    return Math.round(totalScoreSum / courseLessons.length);
  };

  const runStartQuiz = (evalEntity: Evaluation) => {
    setActiveQuizId(evalEntity.id);
    setUserSelectedAnswers({});
    setQuizResult(null);
  };

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    setUserSelectedAnswers(prev => ({
      ...prev,
      [qId]: optIdx
    }));
  };

  const handleSubmitQuiz = (evalEntity: Evaluation) => {
    const totalQuestions = evalEntity.questions.length;
    let correctCount = 0;

    evalEntity.questions.forEach(q => {
      if (userSelectedAnswers[q.id] === q.correctAnswerIndex) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    setQuizResult({
      score: scorePercentage,
      submitted: true
    });

    if (selectedCourseId && selectedLessonId) {
      onCompleteEvaluation(selectedCourseId, selectedLessonId, scorePercentage);
    }
  };

  // Find modules the student can claim (where cumulative average score of required courses exceeds threshold)
  const studentCertificates = certificates.filter(cert => cert.studentName === studentName);

  return (
    <div className="p-6 max-w-7xl mx-auto" id="student-dashboard">
      
      {/* Upper Navigation Tabs */}
      {!selectedCourseId && (
        <div className="flex border-b border-slate-200 mb-6 max-w-md">
          <button
            id="st-tab-courses"
            onClick={() => setActiveTab('courses')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 text-center flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'courses'
                ? 'border-indigo-650 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Matières disponibles</span>
          </button>
          
          <button
            id="st-tab-certs"
            onClick={() => setActiveTab('certificates')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 text-center flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'certificates'
                ? 'border-indigo-650 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Vos Certificats ({studentCertificates.length})</span>
          </button>
        </div>
      )}
      {/* RENDER LIST OF DIGITAL COURSES PATHWAYS */}
      {!selectedCourseId && activeTab === 'courses' && (
        <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* LEFT 2/3 COLUMN: Bilingual Welcome Banner */}
            <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 text-white shadow-xl border border-slate-850 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/5 rounded-full translate-x-12 -translate-y-12 rotate-45 border border-amber-400/10 pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-100 border border-amber-300 text-amber-950 font-mono text-[9px] font-black px-2.5 py-1 rounded uppercase flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                    Système Éducatif Camerounais
                  </span>
                  <span className="bg-white/5 border border-white/10 text-slate-350 text-[9px] font-bold px-2 py-1 rounded font-mono uppercase">
                    Bilingue • Général • Technique
                  </span>
                </div>
                <h3 className="text-xl md:text-3xl font-black tracking-tight text-white uppercase font-sans">
                  Bonjour, <span className="text-indigo-900 bg-amber-200 px-3 py-0.5 rounded-xl border border-amber-300 inline-block font-black ml-1 shadow-sm">{studentName || 'Cher Étudiant'} !</span>
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-xl font-medium leading-relaxed">
                  Accédez à vos leçons selon votre section (Francophone / Anglophone) et préparez vos examens officiels nationaux (BACC, GCE, BEPC) avec nos évaluations et certificats de modules d'excellence.
                </p>
              </div>
              
              {/* Cameroun Mini Traditional Flag Ornament */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono">LMS Intelligents & Salles Virtuelles Intégrées</span>
                <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10 text-xs font-mono">
                  <span className="h-3 w-2.5 bg-emerald-600 rounded-sm"></span>
                  <span className="h-3 w-2.5 bg-rose-605 rounded-sm flex items-center justify-center text-[10px] text-yellow-450 font-bold">*</span>
                  <span className="h-3 w-2.5 bg-yellow-400 rounded-sm"></span>
                  <span className="ml-1.5 text-[9px] text-yellow-400 font-bold font-mono">MINESUP / MINESEC</span>
                </div>
              </div>
            </div>

            {/* RIGHT 1/3 COLUMN: Join Virtual Classroom Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between text-slate-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full translate-x-8 -translate-y-8" />
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="h-8 w-8 rounded-lg bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center">
                    <Users className="h-4 w-4 text-teal-600 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold uppercase text-slate-800 font-sans tracking-tight">SALLES VIRTUELLES ({studentJoinedClassrooms.length})</h4>
                    <span className="text-[9px] text-slate-400 block font-mono">Couplage d'excellence</span>
                  </div>
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!classroomJoinCodeInput.trim()) return;
                    
                    const code = classroomJoinCodeInput.trim().toUpperCase();
                    // Call parent to join
                    const res = onJoinClassroom(code);
                    if (typeof res === 'object') {
                      if (res.success) {
                        alert(res.message);
                        setClassroomJoinCodeInput('');
                      } else {
                        alert(res.message);
                      }
                    } else if (res) {
                      alert(`Félicitations ! Vous avez rejoint la classe virtuelle "${code}" !`);
                      setClassroomJoinCodeInput('');
                    } else {
                      alert("Code de classe virtuelle invalide, inexistant ou déjà utilisé.");
                    }
                  }}
                  className="space-y-2 pt-1"
                >
                  <label className="block text-[10px] uppercase font-bold text-slate-500 font-mono tracking-wider">
                    Rejoindre une classe privée :
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Key className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input 
                        type="text"
                        placeholder="EX: CLASSE9"
                        required
                        value={classroomJoinCodeInput}
                        onChange={e => setClassroomJoinCodeInput(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-850 uppercase tracking-widest font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none placeholder-slate-450"
                      />
                    </div>
                    {/* Action Button: Energetic orange highlight */}
                    <button 
                      type="submit"
                      className="bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs px-3.5 rounded-xl transition-all shadow-xs cursor-pointer shrink-0"
                    >
                      Coupler
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-500 leading-normal">
                    💡 Introduisez le code de couplage unique fournit par votre enseignant pour accéder à ses matières.
                  </p>
                </form>
              </div>

              {/* Show currently joined classes names */}
              {studentJoinedClassrooms.length > 0 && (
                <div className="border-t border-slate-100 pt-3 mt-4">
                  <span className="text-[9px] font-black uppercase text-slate-400 font-mono block mb-1.5">Salles connectées :</span>
                  <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                    {studentJoinedClassrooms.map(cls => (
                      <span key={cls.id} className="text-[9px] bg-slate-50 border border-slate-200 text-teal-700 font-mono px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                        <span className="w-1 h-1 bg-teal-500 rounded-full"></span>
                        {cls.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Cameroon Filtering Bento Panel */}
          <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-[0_0_30px_rgba(234,179,8,0.05)] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="bg-red-950/80 border border-red-500/20 text-red-400 p-1.5 rounded-lg">
                  <span className="font-bold text-xs">🇨🇲</span>
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                    Orientation & Filtres de l'Éducation Nationale
                  </h4>
                  <p className="text-[10px] text-slate-400">Filtrez par types d'études, classes d'examens ou recherchez une spécialité.</p>
                </div>
              </div>
              
              {(subsystemFilter !== 'all' || levelFilter !== 'all' || examFilter !== 'all' || searchTerm !== '') && (
                <button
                  onClick={() => {
                    setSubsystemFilter('all');
                    setLevelFilter('all');
                    setExamFilter('all');
                    setSearchTerm('');
                  }}
                  className="text-[10px] font-bold text-red-400 bg-red-950/40 hover:bg-red-900/60 px-2.5 py-1 rounded-lg border border-red-500/35"
                >
                  Réinitialiser
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Subsystem filter */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Sous-Système</label>
                <select
                  value={subsystemFilter}
                  onChange={(e) => setSubsystemFilter(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}
                >
                  <option value="all" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🌐 Tous les Sous-systèmes</option>
                  <option value="francophone" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🇨🇲 Sous-système Francophone</option>
                  <option value="anglophone" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🇬🇧 English subsystem</option>
                  <option value="bilingue" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🌐 Bilingue / Harmonisé</option>
                </select>
              </div>

              {/* Level of application */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Type d'Enseignement</label>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}
                >
                  <option value="all" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🏫 Tous les niveaux</option>
                  <option value="secondaire_general" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>📚 Secondaire Général</option>
                  <option value="secondaire_technique" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>⚙️ Secondaire Technique</option>
                  <option value="superieur" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🎓 Enseignement Supérieur (Univ)</option>
                  <option value="professionnel" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>💼 Formation Pro</option>
                </select>
              </div>

              {/* Official Cameroun Prep Exams */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Examen Ciblé</label>
                <select
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}
                >
                  <option value="all" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>🏆 Tous les diplômes / examens</option>
                  <option value="BACC" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Baccalauréat Camerounais</option>
                  <option value="PROBATOIRE" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Probatoire (Cameroun)</option>
                  <option value="GCE A-Level" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Cameroon GCE A-Level</option>
                  <option value="GCE O-Level" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Cameroon GCE O-Level</option>
                  <option value="BEPC" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Brevet BEPC Camerounais</option>
                  <option value="Licence" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Licence Universitaire (LMD)</option>
                  <option value="Aucun" className="bg-slate-900 text-slate-100" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Aucun Examen direct</option>
                </select>
              </div>

              {/* Target Grade Search */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Recherche de Classe ou Spécialité</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tapez ex: Terminale C, L2, Upper..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-8 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-2 resize-none text-slate-500 hover:text-slate-350 text-[10px] font-extrabold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Filtering Logical Process */}
          {(() => {
            const filteredCourses = studentVisibleCourses.filter(course => {
              if (subsystemFilter !== 'all' && course.subsystem !== subsystemFilter) return false;
              if (levelFilter !== 'all' && course.level !== levelFilter) return false;
              if (examFilter !== 'all' && course.officialExam !== examFilter) return false;
              if (searchTerm.trim() !== '') {
                const q = searchTerm.toLowerCase();
                const titleMatch = course.title.toLowerCase().includes(q);
                const descMatch = course.description.toLowerCase().includes(q);
                const classMatch = (course.gradeClass || '').toLowerCase().includes(q);
                const teacherMatch = (course.teacherName || '').toLowerCase().includes(q);
                if (!titleMatch && !descMatch && !classMatch && !teacherMatch) return false;
              }
              return true;
            });

            if (filteredCourses.length === 0) {
              return (
                <div className="text-center py-16 px-6 bg-white rounded-3xl border border-dashed border-slate-200 max-w-xl mx-auto space-y-3">
                  <BookOpen className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-700 text-xs">Aucune classe ne correspond à ces critères</p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Le LMS n'a pas encore de cours configuré pour l'association sélectionnée. Modifiez vos filtres ou réinitialisez pour voir tous les programmes d'apprentissage.
                  </p>
                  <button
                    onClick={() => {
                      setSubsystemFilter('all');
                      setLevelFilter('all');
                      setExamFilter('all');
                      setSearchTerm('');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs py-2 px-4 shadow transition-all font-semibold"
                  >
                    Voir tous les cours
                  </button>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="student-courses-grid">
                {filteredCourses.map(course => {
                  const currentProgPercentage = calculateCourseProgressPercentage(course.id);
                  const totalLessons = lessons.filter(l => l.courseId === course.id).length;
                  const progressObj = studentProgresses[course.id];
                  const completedCount = progressObj?.completedLessons.length || 0;

                  return (
                    <div
                      key={course.id}
                      id={`student-course-card-${course.id}`}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md hover:border-slate-300 transition-all duration-300 transform hover:-translate-y-1 relative"
                    >
                      {/* Image cover with Cameroon badge */}
                      <div 
                        className="h-32 bg-cover bg-center relative flex flex-col justify-between p-3"
                        style={{ backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.05), rgba(15, 23, 42, 0.5)), url(${course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'})` }}
                      >
                        {/* Upper Badges row */}
                        <div className="flex justify-between items-center w-full">
                          {/* Subsystem label tag */}
                          <span className={`text-[8px] font-sans font-extrabold text-white px-2 py-1 rounded-md uppercase tracking-wide tracking-wider shadow ${
                            course.subsystem === 'francophone' ? 'bg-emerald-650' :
                            course.subsystem === 'anglophone' ? 'bg-indigo-650' : 'bg-amber-450'
                          }`}>
                            {course.subsystem === 'francophone' ? 'FRANCOPHONE 🇨🇲' :
                             course.subsystem === 'anglophone' ? 'ANGLOPHONE 🇬🇧' : 'BILINGUE 🌐'}
                          </span>

                          {/* Level badge tag */}
                          <span className="bg-slate-900/80 backdrop-blur-sm text-white text-[8px] font-bold font-mono px-2 py-0.5 rounded uppercase">
                            {course.level === 'secondaire_general' ? 'Général' :
                             course.level === 'secondaire_technique' ? 'Technique' :
                             course.level === 'superieur' ? 'Supérieur' : 'Pro'}
                          </span>
                        </div>

                        {/* Lower Class and Exam target line */}
                        <div className="flex justify-between items-center w-full bg-slate-950/40 backdrop-blur-[1px] p-1.5 rounded-lg text-white">
                          <span className="text-[9px] font-mono font-bold truncate">
                            Classe : {course.gradeClass || 'N/A'}
                          </span>
                          {course.officialExam && course.officialExam !== 'Aucun' && (
                            <span className="text-[8px] font-extrabold bg-amber-200 text-slate-950 px-1.5 py-0.5 rounded font-mono">
                              {course.officialExam}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1">
                          <span className="font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded uppercase">
                            {course.category}
                          </span>
                          <h4 className="font-bold text-slate-800 text-sm mt-1">{course.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2">{course.description}</p>
                        </div>

                        {/* Progress slider bar dynamic */}
                        <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between text-[11px] text-slate-700">
                            <span className="font-medium text-slate-600">Niveau de progression :</span>
                            <span className="font-mono font-bold text-indigo-700">{currentProgPercentage} %</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-indigo-650 h-1.5 rounded-full transition-all duration-500"
                              style={{ width: `${currentProgPercentage}%` }}
                            />
                          </div>
                          <div className="flex justify-between items-center pt-1.5 text-[9px] text-slate-500 font-mono">
                            <span>{completedCount} / {totalLessons} validés</span>
                            <span className="truncate max-w-[120px] text-indigo-700 font-bold">{course.teacherName}</span>
                          </div>
                        </div>

                        {/* Action Energetic 10% Orange button trigger */}
                        <button
                          id={`btn-open-course-${course.id}`}
                          onClick={() => handleSelectCourse(course.id)}
                          className="w-full bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold py-2.5 flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Ouvrir les leçons</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* RENDER LIST OF EARNED CERTIFICATES */}
      {!selectedCourseId && activeTab === 'certificates' && (
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-2xl p-5 border text-slate-700">
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-2">
              <Award className="text-amber-500 h-5 w-5" />
              Vos Certifications de Modules Universitaires
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Un étudiant parvenant à valider les cours rattachés à un module se voit automatiquement attribuer un certificat imprimable par le promoteur ou lui-même.
            </p>
          </div>

          {studentCertificates.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white rounded-2xl border border-slate-200">
              <Award className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium text-xs">Aucun certificat n'a encore été attribué.</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                Complétez les évaluations théoriques de l'ensemble des cours programmés dans les modules (disponibles dans l'espace promoteur) pour décrocher vos diplômes L2 !
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8" id="student-certificates-grid">
              {studentCertificates.map(cert => (
                <div key={cert.id} className="bg-stone-50 text-slate-900 rounded-3xl p-8 relative overflow-hidden border-4 border-double border-amber-600 shadow-2xl shadow-stone-900/15 max-w-3xl mx-auto w-full">
                  {/* Cameroon flag ribbon on the corner */}
                  <div className="absolute top-0 right-0 w-32 h-32 overflow-hidden pointer-events-none">
                    <div className="absolute transform rotate-45 bg-gradient-to-r from-emerald-600 via-rose-600 to-yellow-400 text-center text-[10px] text-white font-mono font-bold py-1.5 w-48 -right-12 top-8 shadow-lg">
                      CAMEROUN • CERTIFIÉ
                    </div>
                  </div>

                  {/* Top Header of official national certificates */}
                  <div className="text-center space-y-2 border-b-2 border-slate-300 pb-4 mb-6">
                    <div className="flex justify-between text-[8px] font-extrabold text-slate-500 uppercase font-mono tracking-widest leading-normal">
                      <div className="text-left">
                        RÉPUBLIQUE DU CAMEROUN<br />
                        Paix - Travail - Patrie<br />
                        MINISTÈRE DE L'ENSEIGNEMENT SUPÉRIEUR
                      </div>
                      <div className="flex flex-col items-center justify-center">
                        {/* Mini Gold Seal Crest design in CSS */}
                        <div className="w-8 h-8 rounded-full bg-yellow-400 border border-yellow-600 text-slate-900 font-extrabold text-xs flex items-center justify-center shadow">
                          ★
                        </div>
                      </div>
                      <div className="text-right">
                        REPUBLIC OF CAMEROON<br />
                        Peace - Work - Fatherland<br />
                        MINISTRY OF HIGHER EDUCATION
                      </div>
                    </div>
                  </div>

                  {/* Seal watermark in center background */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                    <div className="border-8 border-slate-900 rounded-full w-96 h-96 flex items-center justify-center text-8xl font-black">
                      CMR
                    </div>
                  </div>

                  <div className="text-center space-y-6 relative z-10">
                    <h4 className="font-serif tracking-wide text-2xl font-extrabold text-amber-900 uppercase">
                      Certificat de Validation Académique
                    </h4>
                    <span className="text-xs text-slate-500 italic block font-serif -mt-4">
                      Academic Assessment Validation Diploma
                    </span>

                    <p className="text-sm font-sans text-slate-600 leading-relaxed">
                      La direction académique de la plateforme et le Comité d'évaluation du Promoteur certifient que l'étudiant(e) :
                    </p>

                    <h5 className="font-serif font-black text-3xl text-slate-900 underline decoration-amber-600 underline-offset-8 uppercase tracking-wide py-2">
                      {cert.studentName}
                    </h5>

                    <p className="text-xs text-slate-600">
                      a satisfait avec succès à toutes les exigences et évaluations requises pour le module d'apprentissage :
                    </p>

                    <p className="font-bold text-lg text-indigo-900 font-sans max-w-xl mx-auto leading-normal bg-indigo-50 border border-indigo-100/50 py-3 px-6 rounded-2xl">
                      {cert.moduleTitle}
                    </p>

                    {/* Performance metrics compliant with Cameroon 20-point scale */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-slate-200 max-w-lg mx-auto shadow-sm">
                      <div className="text-center sm:text-left space-y-0.5 sm:border-r border-slate-200 pr-2">
                        <span className="text-[10px] text-slate-400 block font-mono font-bold uppercase tracking-wider">Score Global obtenu</span>
                        <span className="text-2xl font-extrabold font-mono text-emerald-600">{cert.averageScore} %</span>
                        <span className="text-[10px] text-slate-500 block">Moyenne : <strong className="font-bold font-mono">{(cert.averageScore / 5).toFixed(2)}/20</strong></span>
                      </div>
                      <div className="text-center sm:text-right space-y-0.5">
                        <span className="text-[10px] text-slate-400 block font-mono font-bold uppercase tracking-wider">Date d'homologation</span>
                        <span className="text-xs font-bold text-slate-700 block mt-1.5">{new Date(cert.issueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        <span className="text-[10px] text-slate-500 block">Délivré par validation automatique</span>
                      </div>
                    </div>

                    {/* Official signature footer */}
                    <div className="flex justify-between items-end pt-6 border-t border-slate-200 text-xs text-slate-500">
                      <div className="text-left">
                        <span className="italic block text-[10px] text-slate-400">Reference: L2-CMR-{cert.id.substring(0, 8).toUpperCase()}</span>
                        <span className="font-mono text-[9px] text-slate-400 block mt-0.5">LMS Cameroon Certified Engine v1.0</span>
                      </div>
                      
                      <div className="text-right space-y-1">
                        <span className="font-semibold text-slate-800 block">Le Bureau Pédagogique Principal</span>
                        <span className="font-mono text-[10px] text-yellow-600 font-extrabold block">SIGNE NUMÉRIQUEMENT</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between border-t border-slate-200 mt-6 pt-4 text-xs">
                    <span className="text-slate-400 italic">Présentez ce diplôme imprimable pour postuler.</span>
                    <button 
                      onClick={() => window.print()} 
                      className="bg-amber-600 hover:bg-amber-700 text-stone-50 flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-700 shadow-md font-semibold transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Imprimer le Diplôme</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INSIDE SELECTED COURSE (GOOGLE CLASSROOM / MOODLE INTERACTION CARD) */}
      {selectedCourseId && selectedCourse && (
        <div className="space-y-6">
          
          {/* Back button and title */}
          <div className="flex items-center gap-3">
            <button
              id="btn-back-to-courses"
              onClick={() => handleSelectCourse('')}
              className="p-2 border rounded-xl hover:bg-slate-50 text-slate-600 transition-colors"
              title="Retour aux matières"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <span className="text-xs text-slate-400 uppercase tracking-widest font-mono">CLASSE NUMÉRIQUE :</span>
                {selectedCourse.title}
              </h3>
              <p className="text-xs text-slate-500">{selectedCourse.description}</p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* LEFT AREA: COURSE OUTLINE & PROGRESS SYNC */}
            <div className="w-full lg:w-1/3 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Plan d'étude</h4>
                
                <div className="space-y-2" id="lessons-outline-container">
                  {currentCourseLessons.map((lesson, index) => {
                    const isCompleted = currentProgress?.completedLessons.includes(lesson.id);
                    const isSelected = selectedLessonId === lesson.id;
                    const score = currentProgress?.evaluationScores[lesson.id];

                    return (
                      <div
                        key={lesson.id}
                        id={`outline-lesson-${lesson.id}`}
                        onClick={() => handleSelectLesson(lesson)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                          isSelected 
                            ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                            : 'border-slate-100 bg-white hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div>
                            {isCompleted ? (
                              <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="text-slate-300 h-5 w-5 shrink-0" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-700 text-xs">
                              {index + 1}. {lesson.title}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5 uppercase font-mono">
                              Format: {lesson.fileType}
                            </p>
                          </div>
                        </div>

                        {score !== undefined && (
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                            score >= 70 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {score} %
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Course score and progress summary index */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3">
                <h5 className="font-bold text-xs text-emerald-400 uppercase tracking-wide">Indicateur de Validation</h5>
                <p className="text-[11px] text-slate-300">
                  Votre progression est calculée selon le score moyen de vos évaluations. Assurez-vous d'avoir au moins 70% pour viser la validation.
                </p>

                <div className="pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span>Moyenne du cours</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {calculateCourseProgressPercentage(selectedCourse.id)} %
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${calculateCourseProgressPercentage(selectedCourse.id)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT AREA: LESSON STUDY PLAYER & EVALUATION POPUP */}
            <div className="w-full lg:w-2/3">
              {selectedLesson ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="active-lesson-player">
                  
                  {/* Lesson header */}
                  <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase bg-slate-200 rounded px-2 py-0.5 mb-1 inline-block">
                        Format : {selectedLesson.fileType.toUpperCase()}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm">{selectedLesson.title}</h4>
                    </div>

                    {selectedLesson.fileType === 'pdf' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Zoom: {zoomLevel}%</span>
                        <button 
                          onClick={() => setZoomLevel(Math.max(50, zoomLevel - 25))}
                          className="px-2 py-1 border bg-white rounded text-xs select-none hover:bg-slate-50"
                        >
                          -
                        </button>
                        <button 
                          onClick={() => setZoomLevel(Math.min(200, zoomLevel + 25))}
                          className="px-2 py-1 border bg-white rounded text-xs select-none hover:bg-slate-50"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>

                  {/* RENDER THE RESOURCE COMPONENT (PDF DOCUMENT VIEWER OR VIDEO EMBED PLAYER) */}
                  <div className="p-6 space-y-6">
                    
                    {selectedLesson.fileType === 'pdf' ? (
                      /* SIMULATED PDF BOOK READER WIDGET */
                      <div className="bg-slate-100 border rounded-xl overflow-hidden shadow-inner relative max-h-96">
                        <div className="bg-slate-850 p-2 text-white text-[11px] flex justify-between items-center px-4 font-mono select-none">
                          <span className="flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-rose-400" />
                            <span>{selectedLesson.title.substring(0, 30)}...pdf</span>
                          </span>
                          <span>Page 1 sur 3</span>
                        </div>
                        
                        <div className="p-6 sm:p-10 overflow-y-auto max-h-80 bg-white" style={{ fontSize: `${zoomLevel}%` }}>
                          <div className="max-w-xl mx-auto space-y-4">
                            <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded border border-indigo-100 block w-max uppercase">
                              Support PDF Universitaire
                            </span>
                            <h2 className="text-lg font-bold text-slate-900 border-b pb-2">{selectedLesson.title}</h2>
                            <p className="text-xs text-slate-500 italic">Matière de Licence L2 : {selectedCourse.title}</p>
                            
                            {/* Rich simulated text content */}
                            <div className="prose prose-slate text-xs text-slate-700 leading-relaxed whitespace-pre-line pt-2">
                              {selectedLesson.content}
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-2.5 border-t flex justify-end px-4">
                          <a 
                            href={selectedLesson.fileUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-white border text-rose-700 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-rose-50 font-bold transition-all shadow-sm"
                          >
                            <Download className="h-3 w-3" />
                            <span>Télécharger le PDF Original</span>
                          </a>
                        </div>
                      </div>
                    ) : (
                      /* SIMULATED VIDEO INSTRUCTION PLAYER */
                      <div className="space-y-4">
                        <div className="aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-md border relative">
                          {selectedLesson.fileUrl.includes('youtube.com') || selectedLesson.fileUrl.includes('youtu.be') ? (
                            <iframe
                              src={selectedLesson.fileUrl}
                              title="YouTube video player"
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                              className="w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-950">
                              <Video className="h-10 w-10 text-slate-500 mb-2 animate-pulse" />
                              <p className="text-xs font-semibold">Lecteur Vidéo LMS (Simulation)</p>
                              <p className="text-[11px] text-slate-600 mt-1">Lien de la leçon : {selectedLesson.fileUrl}</p>
                              <a 
                                href={selectedLesson.fileUrl} 
                                target="_blank" 
                                className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] py-1.5 px-3 rounded-lg flex items-center gap-1"
                              >
                                <Play className="h-3 w-3" />
                                Ouvrir dans un nouvel onglet
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Video script text context */}
                        <div className="bg-slate-50 border p-4 rounded-xl">
                          <h5 className="font-bold text-slate-700 text-xs mb-2">Synthèse et Notes du Cours</h5>
                          <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium">
                            {selectedLesson.content}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* INTERACTIVE EVALUATION ASSIGNED FOR THIS LESSON */}
                    <div className="border-t border-slate-200 pt-6 mt-6" id="lesson-evaluation-box">
                      {(() => {
                        const lessonEval = evaluations.find(e => e.lessonId === selectedLesson.id);
                        if (!lessonEval) {
                          return (
                            <div className="text-center py-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-700 text-xs">
                              En cours de chargement : Cet enseignant n'a pas encore saisi de questionnaire de validation.
                            </div>
                          );
                        }

                        const existingScore = currentProgress?.evaluationScores[selectedLesson.id];

                        return (
                          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-4">
                              <div>
                                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wide flex items-center gap-1.5">
                                  <Award className="h-4 w-4 text-emerald-600" />
                                  Évaluation Requise : {lessonEval.title}
                                </h5>
                                <p className="text-[10px] text-slate-500 mt-0.5">Le score à cette évaluation calculera directement le pourcentage de validation de la leçon.</p>
                              </div>
                              
                              {existingScore !== undefined && (
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold">
                                    Dernière note : {existingScore} %
                                  </span>
                                  <button
                                    onClick={() => runStartQuiz(lessonEval)}
                                    className="p-1 hover:bg-slate-200 rounded text-slate-500 border bg-white"
                                    title="Repasser l'évaluation"
                                    id="btn-retry-eval"
                                  >
                                    <RefreshCw className="h-3 w-3" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* ACTIVE QUIZ CREATION SCREEN */}
                            {activeQuizId === lessonEval.id ? (
                              <div className="space-y-4" id="quiz-taking-widget">
                                {lessonEval.questions.map((q, qIndex) => (
                                  <div key={q.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                                    <h6 className="font-bold text-slate-800 text-xs">
                                      Question {qIndex + 1} : {q.questionText}
                                    </h6>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" id={`student-question-options-${q.id}`}>
                                      {q.options.map((option, optIdx) => {
                                        const isSelected = userSelectedAnswers[q.id] === optIdx;

                                        return (
                                          <div
                                            key={optIdx}
                                            id={`opt-${q.id}-${optIdx}`}
                                            onClick={() => handleSelectAnswer(q.id, optIdx)}
                                            className={`p-3 rounded-xl border text-xs cursor-pointer select-none transition-colors max-w-full truncate ${
                                              isSelected 
                                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-medium shadow-sm' 
                                                : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-700'
                                            }`}
                                          >
                                            <div className="flex items-center gap-2">
                                              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                                                isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-500'
                                              }`}>
                                                {String.fromCharCode(65 + optIdx)}
                                              </span>
                                              <span>{option}</span>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}

                                {quizResult?.submitted ? (
                                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-2">
                                    <h5 className="font-extrabold text-emerald-800 text-sm">Évaluation Soumise avec succès !</h5>
                                    <p className="text-xs text-emerald-700">
                                      Vous avez obtenu une note de <strong className="text-base font-bold text-emerald-950">{quizResult.score} %</strong> à cette leçon ({quizResult.score / 5}/20 d'indice académique).
                                    </p>
                                    <button
                                      type="button"
                                      id="btn-close-quiz-display"
                                      onClick={() => {
                                        setActiveQuizId(null);
                                        setQuizResult(null);
                                      }}
                                      className="bg-orange-600 hover:bg-orange-500 text-white text-xs px-4 py-1.5 rounded-lg font-bold"
                                    >
                                      Continuer à réviser
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex justify-end pt-2">
                                    <button
                                      type="button"
                                      id="btn-submit-student-quiz"
                                      disabled={lessonEval.questions.some(q => userSelectedAnswers[q.id] === undefined)}
                                      onClick={() => handleSubmitQuiz(lessonEval)}
                                      className="bg-orange-600 hover:bg-orange-500 disabled:bg-slate-200 disabled:cursor-not-allowed text-white text-xs px-5 py-2 font-bold rounded-xl shadow-md transition-colors"
                                    >
                                      Valider les Réponses
                                    </button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-xs text-slate-505 mb-3">
                                  {existingScore !== undefined 
                                    ? "Vous avez validé cette leçon. Vous pouvez repasser l'évaluation pour augmenter votre moyenne." 
                                    : "Prenez le temps de lire calmement les concepts ci-dessus avant de démarrer l'évaluation."}
                                </p>
                                <button
                                  type="button"
                                  id="btn-trigger-quiz"
                                  onClick={() => runStartQuiz(lessonEval)}
                                  className="bg-orange-600 hover:bg-orange-550 text-white font-bold rounded-xl text-xs py-2 px-5 shadow transition-all"
                                >
                                  {existingScore !== undefined ? "Repasser l'évaluation" : "Démarrer l'Évaluation"}
                                </button>
                              </div>
                            )}

                          </div>
                        );
                      })()}
                    </div>

                  </div>

                </div>
              ) : (
                <div className="bg-slate-50 border border-dashed text-slate-400 rounded-2xl flex flex-col items-center justify-center py-24 select-none">
                  <BookOpen className="h-10 w-10 text-slate-300 mb-3" />
                  <p className="font-semibold text-xs text-slate-600">Sélectionnez un chapitre d'étude</p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-xs text-center">Indiquez la leçon que vous souhaitez lire ou évaluer dans la colonne latérale de gauche.</p>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
