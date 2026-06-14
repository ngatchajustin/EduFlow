/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Course, CourseModule, Certificate, StudentProgress } from '../types';
import { 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Award, 
  Briefcase, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Download,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PromoterDashboardProps {
  courses: Course[];
  modules: CourseModule[];
  certificates: Certificate[];
  studentProgressList: any[]; // List of students and their courses progresses
  studentProgresses: Record<string, StudentProgress>; // current student progress mapping
  onAddModule: (module: CourseModule) => void;
  onDeleteModule: (moduleId: string) => void;
  onIssueCertificate: (certificate: Certificate) => void;
  onRevokeCertificate: (certificateId: string) => void;
  lessons: any[];
}

export default function PromoterDashboard({
  courses,
  modules,
  certificates,
  studentProgressList,
  studentProgresses,
  onAddModule,
  onDeleteModule,
  onIssueCertificate,
  onRevokeCertificate,
  lessons,
}: PromoterDashboardProps) {

  // Form state for creating Module
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');
  const [newModReqScore, setNewModReqScore] = useState<number>(70);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  // Local state for active selected module
  const [selectedModuleId, setSelectedModuleId] = useState<string>(modules[0]?.id || '');

  const activeModule = modules.find(m => m.id === selectedModuleId) || modules[0];

  const handleToggleCourseSelection = (cId: string) => {
    if (selectedCourseIds.includes(cId)) {
      setSelectedCourseIds(selectedCourseIds.filter(id => id !== cId));
    } else {
      setSelectedCourseIds([...selectedCourseIds, cId]);
    }
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim() || selectedCourseIds.length === 0) {
      alert("Veuillez donner un titre et affecter au moins un cours L2 à ce module.");
      return;
    }

    const newModule: CourseModule = {
      id: 'mod-' + Date.now().toString(36),
      title: newModTitle,
      description: newModDesc || 'Aucune description spécifique',
      courseIds: [...selectedCourseIds],
      requiredAverageScore: Number(newModReqScore),
    };

    onAddModule(newModule);
    setSelectedModuleId(newModule.id);

    // reset Form
    setNewModTitle('');
    setNewModDesc('');
    setNewModReqScore(70);
    setSelectedCourseIds([]);
    setShowModuleForm(false);
  };

  // Check if a student qualifies for a module. It calculates the aggregate score across courses of this module.
  const calculateStudentModuleQualification = (studentName: string, module: CourseModule, classesList: any[]) => {
    if (module.courseIds.length === 0) return { validated: false, averageScore: 0, tracking: [] };

    let totalScoreSum = 0;
    let totalCoursesGradesCount = 0;
    const tracking: { courseTitle: string; average: number; lessonsTaken: number; lessonsTotal: number }[] = [];

    // Find custom metrics in the simulated student list
    const candidate = classesList.find(st => st.name === studentName);

    module.courseIds.forEach(cId => {
      const courseObj = courses.find(c => c.id === cId);
      if (!courseObj) return;

      const courseLessons = lessons.filter(l => l.courseId === cId);
      const scores = candidate?.progresses?.[cId]?.evaluationScores || {};
      const completedIds = candidate?.progresses?.[cId]?.completedLessons || [];

      // Average score of the course is sum of lesson quiz results divided by count of lessons
      let courseAggregate = 0;
      if (courseLessons.length > 0) {
        let lessonScoresSum = 0;
        courseLessons.forEach(l => {
          lessonScoresSum += scores[l.id] || 0;
        });
        courseAggregate = Math.round(lessonScoresSum / courseLessons.length);
      }

      totalScoreSum += courseAggregate;
      totalCoursesGradesCount++;

      tracking.push({
        courseTitle: courseObj.title,
        average: courseAggregate,
        lessonsTaken: completedIds.length,
        lessonsTotal: courseLessons.length
      });
    });

    const averageScore = totalCoursesGradesCount > 0 ? Math.round(totalScoreSum / totalCoursesGradesCount) : 0;
    // qualifies if averageScore >= required scale
    const validated = averageScore >= module.requiredAverageScore && tracking.every(tr => tr.lessonsTaken === tr.lessonsTotal);

    return {
      validated,
      averageScore,
      tracking
    };
  };

  return (
    <div className="p-6 max-w-7xl mx-auto" id="promoter-dashboard">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COMPONENT: List of modules */}
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="text-amber-600 h-5 w-5" />
                Modules de Certification
              </h2>
              <p className="text-xs text-slate-500">Regroupement de matières d'examens nationaux (BEPC, BACC, GCE, Univ.)</p>
            </div>
            
            {!showModuleForm && (
              <button
                id="btn-show-module-form"
                onClick={() => setShowModuleForm(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl p-2.5 shadow-md flex items-center justify-center transition-all duration-300"
                title="Créer un nouveau module"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Create Module Popup form */}
          {showModuleForm && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleCreateModule}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl space-y-4"
              id="module-creation-form"
            >
              <h3 className="text-sm font-bold text-slate-800">Concevoir un nouveau Module de Certification</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Nom du module</label>
                  <input
                    type="text"
                    required
                    id="new-module-title"
                    value={newModTitle}
                    onChange={e => setNewModTitle(e.target.value)}
                    placeholder="Ex: Option Web et Base de Données"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Résumé descriptif</label>
                  <textarea
                    id="new-module-desc"
                    value={newModDesc}
                    onChange={e => setNewModDesc(e.target.value)}
                    rows={2}
                    placeholder="Quels types de compétences valide ce module ?"
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Seuil minimal de réussite (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    id="new-module-score-requirement"
                    value={newModReqScore}
                    onChange={e => setNewModReqScore(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Note moyenne attendue (ex: 70% équivaut à 14/20 académique)</p>
                </div>

                {/* Course checklist picker */}
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">Matières L2 à inclure :</span>
                  {courses.length === 0 ? (
                    <p className="text-[11px] text-rose-500">Aucun cours disponible pour la sélection.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto border border-slate-100 p-2 rounded-lg bg-slate-50">
                      {courses.map(course => {
                        const isChecked = selectedCourseIds.includes(course.id);
                        return (
                          <label key={course.id} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              id={`course-checkbox-${course.id}`}
                              onChange={() => handleToggleCourseSelection(course.id)}
                            />
                            <span className="truncate">{course.title}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModuleForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  id="submit-create-module"
                  className="px-4 py-2 text-xs bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Créer le Module
                </button>
              </div>
            </motion.form>
          )}

          {/* Interactive display list of Modules */}
          <div className="space-y-3" id="modules-list-container">
            {modules.map(mod => {
              const isSelected = selectedModuleId === mod.id;
              
              return (
                <div
                  key={mod.id}
                  id={`promoter-module-card-${mod.id}`}
                  onClick={() => setSelectedModuleId(mod.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                    isSelected 
                      ? 'border-amber-600 bg-amber-50/70 shadow-sm' 
                      : 'border-slate-200 bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{mod.title}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">{mod.description}</p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Voulez-vous vraiment supprimer le module "${mod.title}" ?`)) {
                          onDeleteModule(mod.id);
                          if (selectedModuleId === mod.id) {
                            setSelectedModuleId(modules.find(m => m.id !== mod.id)?.id || '');
                          }
                        }
                      }}
                      className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-white"
                      title="Supprimer ce module"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2.5 mt-2.5 border-t border-slate-150">
                    <span>{mod.courseIds.length} cours engagés</span>
                    <span className="font-semibold text-amber-700 bg-amber-100 rounded px-1.5 py-0.5">
                      Moyenne requise: {mod.requiredAverageScore}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COMPONENT: MODULE STATUS & STUDENTS CERTIFICATES */}
        <div className="w-full lg:w-2/3">
          {activeModule ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="module-detail-panel">
              
              <div className="bg-slate-50 p-6 border-b border-slate-100">
                <span className="font-mono text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 uppercase">
                  Module d'Apprentissage National
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{activeModule.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{activeModule.description}</p>
              </div>

              {/* LIST OF STUDENTS ELIGIBLE / VALIDATED AND ASSIGNED DIPLOMAS */}
              <div className="p-6 space-y-6">
                
                <div>
                  <h4 className="text-xs font-extrabold uppercase text-slate-700 tracking-wider mb-2 flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-amber-600" />
                    Statut d'Éligibilité des Candidats
                  </h4>
                  <p className="text-xs text-slate-500">Un apprenant est éligible au certificat si sa moyenne générale de module respecte le seuil configuré par le promoteur.</p>
                </div>

                <div className="space-y-4" id="promoter-student-module-status">
                  {studentProgressList.map((st, idx) => {
                    const status = calculateStudentModuleQualification(st.name, activeModule, studentProgressList);
                    
                    // See if certificate already issued
                    const isIssued = certificates.some(cert => cert.studentName === st.name && cert.moduleId === activeModule.id);
                    const certificateObj = certificates.find(cert => cert.studentName === st.name && cert.moduleId === activeModule.id);

                    return (
                      <div 
                        key={idx}
                        id={`promoter-student-stat-${st.name.replace(/\s+/g, '-')}`}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-3">
                          {/* Student identity header */}
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center uppercase shadow p-2">
                              {st.name.substring(0,2)}
                            </div>
                            <div>
                              <h5 className="font-bold text-slate-800 text-xs">{st.name}</h5>
                              <p className="text-[10px] text-slate-400">Cursus d'Apprentissage Enseignant-Élève</p>
                            </div>
                          </div>

                          {/* Courses breakdown inside this module */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] bg-white p-2.5 rounded-lg border border-slate-100">
                            {status.tracking.map((trObj, trIdx) => {
                              const lessonsDone = trObj.lessonsTaken === trObj.lessonsTotal;

                              return (
                                <div key={trIdx} className="space-y-1">
                                  <div className="flex justify-between font-medium text-slate-700">
                                    <span className="truncate max-w-[150px]">{trObj.courseTitle}:</span>
                                    <span className="font-mono">{trObj.average}%</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[9px] text-slate-400">
                                    <span>{trObj.lessonsTaken}/{trObj.lessonsTotal} chapitres</span>
                                    <span className={lessonsDone ? 'text-emerald-600' : 'text-amber-600'}>
                                      {lessonsDone ? 'Vérifié' : 'Incomplet'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Actions block right direction */}
                        <div className="flex flex-col items-end gap-2 shrink-0 justify-center">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-mono">MOYENNE:</span>
                            <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
                              status.averageScore >= activeModule.requiredAverageScore ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {status.averageScore} %
                            </span>
                          </div>

                          {isIssued ? (
                            <div className="space-y-1 text-right">
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded flex items-center justify-end gap-1">
                                <CheckCircle className="h-3 w-3" />
                                CERTIFICAT ÉMIS
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => window.print()}
                                  className="text-[9px] text-slate-500 hover:text-slate-800 font-mono block underline"
                                >
                                  Imprimer diplôme
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                  onClick={() => {
                                    if (certificateObj) {
                                      onRevokeCertificate(certificateObj.id);
                                    }
                                  }}
                                  className="text-[9px] text-red-500 hover:text-red-700 font-mono block underline"
                                >
                                  Révoquer
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              {status.validated ? (
                                <button
                                  id={`btn-issue-cert-${st.name.replace(/\s+/g, '-')}`}
                                  onClick={() => {
                                    const certObj: Certificate = {
                                      id: 'cert-' + Math.random().toString(36).substring(2, 9),
                                      studentName: st.name,
                                      moduleTitle: activeModule.title,
                                      moduleId: activeModule.id,
                                      issueDate: new Date().toISOString(),
                                      averageScore: status.averageScore
                                    };
                                    onIssueCertificate(certObj);
                                    alert(`Félicitations ! Le certificat du module "${activeModule.title}" a été officiellement attribué à ${st.name}.`);
                                  }}
                                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs py-1.5 px-3 flex items-center gap-1.5 shadow"
                                >
                                  <Award className="h-3.5 w-3.5" />
                                  <span>Attribuer Certificat</span>
                                </button>
                              ) : (
                                <div className="text-right space-y-1">
                                  <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3 text-slate-400" />
                                    NON ÉLIGIBLE
                                  </span>
                                  <p className="text-[9px] text-slate-400 max-w-[140px] leading-tight">Moyenne ou complétion des chapitres insuffisante.</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed rounded-2xl flex flex-col items-center justify-center py-20 text-slate-400">
              <Briefcase className="h-10 w-10 text-slate-300 mb-2" />
              <p className="font-semibold text-xs">Aucun module disponible</p>
              <p className="text-[11px] text-slate-500">Créez votre premier module à l'aide du bouton "+" à gauche.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
