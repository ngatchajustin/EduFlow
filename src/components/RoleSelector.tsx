/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserRole } from '../types';
import { GraduationCap, BookOpen, ShieldCheck, HelpCircle, LogOut } from 'lucide-react';


interface RoleSelectorProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  studentName: string;
  onStudentNameChange: (name: string) => void;
  onLogout?: () => void;
}

export default function RoleSelector({
  currentRole,
  onRoleChange,
  studentName,
  onStudentNameChange,
  onLogout,
}: RoleSelectorProps) {
  return (
    <div className="bg-slate-900 border-b border-slate-800 text-white py-4 px-6 shadow-sm sticky top-0 z-50">
      {/* Decorative top colored line using sparingly yellow for concentration */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-400" />
      
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
        
        {/* Logo and Academic Context with Futuristic glowing effects */}
        <div className="flex items-center gap-3">
          <div className="relative bg-gradient-to-br from-indigo-600 to-amber-500 text-white p-2.5 rounded-xl shadow-md">
            <GraduationCap className="h-6 w-6" id="logo-icon" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border-2 border-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-amber-400 font-bold">Portail Académique EduFlow</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-450" />
            </div>
            <h1 className="text-xl font-black tracking-tight text-white font-display">
              EduFlow
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">Système National de Formation Hybride & Certifications d'État</p>
          </div>
        </div>

        {/* Quick User Identity Config with Role Indicator Badge */}
        <div className="flex flex-wrap items-center gap-4 py-1.5 px-3.5 bg-slate-800 rounded-xl border border-slate-700">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Utilisateur connecté :</span>
            <span className="text-xs text-white font-bold font-sans">
              {studentName || "Utilisateur"}
            </span>
          </div>
          <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-950">
            {currentRole === 'enseignant' ? '👩‍🏫 Enseignant' : currentRole === 'promoteur' ? '🕵️ Inspecteur' : '🎒 Étudiant'}
          </span>
        </div>

        {/* Roles Toggles and Logout */}
        <div className="flex items-center gap-2.5">
          {onLogout && (
            <button
              onClick={onLogout}
              className="text-slate-300 hover:text-red-400 hover:bg-slate-850 px-4 py-2 rounded-xl border border-slate-700 font-sans text-xs font-bold flex items-center gap-1.5 transition-all duration-300 shadow-sm cursor-pointer"
              title="Quitter la session pour revenir à la page d'accueil"
            >
              <LogOut className="h-4 w-4" />
              <span>Quitter la session</span>
            </button>
          )}
        </div>

      </div>

      {/* Mini Tips bar styled for high end slate theme */}
      <div className="max-w-7xl mx-auto pt-3 mt-3 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="font-mono text-slate-300">
            {currentRole === 'enseignant' && "Terminal Professeur :: Éditez les unités de cours des réformes pédagogiques nationales."}
            {currentRole === 'etudiant' && "Terminal Candidat :: Suivez les chapitres d'examen et validez vos acquis en temps réel."}
            {currentRole === 'promoteur' && "Délégation d'Inspection :: Contrôlez l'éligibilité des élèves et délivrez les certificats nationaux."}
          </span>
        </div>
        <div className="hidden lg:block font-mono text-xs text-slate-500">
          Statut : <span className="text-emerald-400 font-bold">● CONNECTÉ</span>
        </div>
      </div>
    </div>
  );
}

