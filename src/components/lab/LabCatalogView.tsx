'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lab, Apprenant } from '@/types/tip';
import { toggleLabStatusAction } from '@/app/lab/actions';
import { 
  FlaskConical, 
  Trophy, 
  Clock, 
  ArrowRight, 
  Lock, 
  Unlock,
  ShieldCheck, 
  KeyRound, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { TechnicianLoginScreen } from '@/components/tickets/TechnicianLoginScreen';

interface LabCatalogViewProps {
  labs: Lab[];
  currentStudent?: Apprenant | null;
  isFormateur?: boolean;
}

export const LabCatalogView: React.FC<LabCatalogViewProps> = ({
  labs,
  currentStudent = null,
  isFormateur = false,
}) => {
  const router = useRouter();
  const [student, setStudent] = useState<Apprenant | null>(currentStudent);
  const [labItems, setLabItems] = useState<Lab[]>(labs);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const handleToggleLabStatus = (labId: string, currentStatus: Lab['statut']) => {
    const nextStatus: 'ouvert' | 'a_venir' = currentStatus === 'ouvert' ? 'a_venir' : 'ouvert';
    setTogglingId(labId);
    startTransition(async () => {
      const res = await toggleLabStatusAction(labId, nextStatus);
      if (res.success && res.statut) {
        setLabItems((prev) =>
          prev.map((l) => (l.id === labId ? { ...l, statut: res.statut! } : l))
        );
        router.refresh();
      } else {
        alert(res.error || 'Impossible de modifier le statut de cet atelier.');
      }
      setTogglingId(null);
    });
  };

  const handleLoginSuccess = (newStudent: { id: string; prenom: string; nom: string; points_total: number; palier_actuel: string; equipe: string }) => {
    setStudent(newStudent as unknown as Apprenant);
    router.refresh();
  };

  const activeStudent = isFormateur ? (student || currentStudent) : student;

  return (
    <div className="space-y-8">
      {/* 1. Hero Banner KLF Tech Lab */}
      <div className="relative p-6 sm:p-8 rounded-3xl slate-glass overflow-hidden border border-white/10">
        <div className="absolute -right-12 -top-12 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20">
              <FlaskConical className="w-3.5 h-3.5 text-teal-400" />
              KLF Virtual Tech Lab • Ateliers Pratiques TIP
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-white/5 border border-white/5">
              Promotion C26031A • METAFORE Jarry
            </span>
          </div>

          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-['Lexend'] tracking-tight">
              Ateliers et travaux pratiques KLF
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
              Mettez en pratique vos compétences techniques directement dans l&apos;interface. Téléchargez les fichiers de production de Karukera Logistique &amp; Fret, appliquez vos remédiations en conditions réelles et faites auto-auditer vos classeurs et livrables en direct.
            </p>
          </div>

          {activeStudent && !isFormateur && (
            <div className="pt-2 flex items-center gap-2 text-xs font-mono text-teal-300">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <span>
                Session active : <strong>{activeStudent.prenom} {activeStudent.nom}</strong> ({activeStudent.points_total} pts)
              </span>
            </div>
          )}

          {isFormateur && (
            <div className="pt-2 flex items-center gap-2 text-xs font-mono text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span>
                🛡️ Cockpit de supervision formateur DSI (David JACQUA) • Accès maître actif
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. SI NON CONNECTÉ ET NON FORMATEUR : ÉCRAN DE PRISE DE POSTE PIN */}
      {!activeStudent && !isFormateur ? (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl slate-glass border border-teal-500/30 text-center max-w-xl mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-300 mx-auto shadow-lg shadow-teal-950/40">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white font-['Lexend']">
              Prise de poste requise pour le Tech Lab
            </h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
              Pour accéder aux ateliers pratiques, télécharger les classeurs de production et enregistrer vos points d&apos;audit, veuillez vous identifier avec votre code PIN DSI.
            </p>
          </div>

          <TechnicianLoginScreen onSuccess={handleLoginSuccess} />
        </div>
      ) : (
        /* 3. CATALOGUE DÉVERROUILLÉ DES ATELIERS TP */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white font-['Lexend'] flex items-center gap-2">
              <span>Catalogue des ateliers disponibles</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400 font-mono">
                {labs.length} ateliers
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {labItems.map((lab) => {
              const isOpen = lab.statut === 'ouvert';
              const isToggling = togglingId === lab.id;

              return (
                <div
                  key={lab.id}
                  className={`p-5 rounded-3xl slate-glass border flex flex-col justify-between transition-all ${
                    isOpen
                      ? 'border-white/10 hover:border-teal-500/40 hover:shadow-[0_8px_30px_rgba(0,180,216,0.15)] group'
                      : isFormateur
                        ? 'border-amber-500/30 bg-amber-950/10'
                        : 'border-white/5 opacity-60'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-teal-500/10 text-teal-300 border border-teal-500/20">
                        {lab.domaine.toUpperCase()} • {lab.palier}
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        +{lab.points_total} pts
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-white font-['Lexend'] group-hover:text-teal-300 transition-colors">
                        {lab.titre}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                        {lab.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {lab.duree_estimee}
                      </span>
                      <span>
                        {(lab.jalons?.length ?? 0) > 0 ? `${lab.jalons.length} jalons d'audit` : 'En préparation'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 space-y-2">
                    {isOpen || isFormateur ? (
                      <Link
                        href={`/lab/${lab.id}`}
                        className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold border transition-all shadow-sm active:scale-95 ${
                          isOpen
                            ? 'bg-teal-500/10 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border-teal-500/30'
                            : 'bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border-amber-500/30'
                        }`}
                      >
                        <span>
                          {isOpen ? "Ouvrir l'établi technique" : "Aperçu DSI (Verrouillé stagiaires)"}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono text-slate-500 bg-white/5 border border-white/5 cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Bientôt disponible</span>
                      </div>
                    )}

                    {isFormateur && (
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleToggleLabStatus(lab.id, lab.statut)}
                        className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[11px] font-mono font-bold border transition-all ${
                          isOpen
                            ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/35'
                        }`}
                      >
                        {isOpen ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{isToggling ? 'Verrouillage...' : 'Verrouiller aux stagiaires'}</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>{isToggling ? 'Ouverture...' : 'Ouvrir aux stagiaires (1 clic)'}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
