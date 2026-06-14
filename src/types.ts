/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'enseignant' | 'etudiant' | 'promoteur';

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  teacherName: string;
  image?: string;
  createdAt: string;
  subsystem?: 'francophone' | 'anglophone' | 'bilingue';
  level?: 'secondaire_general' | 'secondaire_technique' | 'superieur' | 'professionnel';
  gradeClass?: string; // e.g. "Terminale C", "Upper Sixth", "Licence 2 (L2)"
  officialExam?: string; // e.g. "BACC", "PROBATOIRE", "GCE A-Level", "GCE O-Level", "BEPC", "Licence", "Aucun"
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  fileType: 'pdf' | 'video';
  fileUrl: string; // URL associated with the document or video
  content: string;  // Detailed course textual content (with reading material)
  order: number;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Evaluation {
  id: string; // usually maps to lessonId
  lessonId: string;
  title: string;
  questions: QuizQuestion[];
}

export interface StudentProgress {
  id: string; // studentId + "_" + courseId
  courseId: string;
  completedLessons: string[]; // lessonIds
  evaluationScores: Record<string, number>; // lessonId -> score in % (0 - 100)
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  courseIds: string[]; // Courses bundled into this module
  requiredAverageScore: number; // minimum average evaluation score to validate (e.g., 70 for 70%)
}

export interface Certificate {
  id: string;
  studentName: string;
  moduleTitle: string;
  moduleId: string;
  issueDate: string;
  averageScore: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'etudiant' | 'enseignant' | 'promoteur';
  password?: string;
}

export interface VirtualClassroom {
  id: string;
  name: string;
  code: string;
  description: string;
  createdBy: string; // Creator teacher's email
  courseIds: string[]; // Course IDs available in this virtual classroom
  allowedTeacherEmails: string[]; // Other teachers authorized to teach/add lessons
  studentEmails: string[]; // Enrolled/connected students' emails
}
