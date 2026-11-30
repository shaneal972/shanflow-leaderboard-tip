import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock, ArrowLeft } from 'lucide-react';
import { getActiveTechnicianId } from '@/lib/studentAuth';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getAllApprenantsAdmin, getApprenantById, getLabByIdWithStatus, supabaseServer } from '@/lib/supabase';
import { buildLabParticipantsProgress } from '@/core/domain/labProgress';
import { MOCK_APPRENANTS } from '@/data/mockData';
import { LabWorkbench } from '@/components/lab/LabWorkbench';
import { LabLockScreen } from '@/components/lab/LabLockScreen';
import { LabSubmission } from '@/types/tip';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface LabPageProps {
  params: Promise<{ labId: string }>;
}

export default async function LabDetailPage({ params }: LabPageProps) {
  const { labId } = await params;
  const lab = await getLabByIdWithStatus(labId);

  if (!lab) {
    notFound();
  }

  const isFormateur = await isAdminAuthenticated();
  const activeTechnicianId = await getActiveTechnicianId();

  // Verrouillage strict côté serveur si l'atelier est planifié ('a_venir') : seul le formateur DSI y accède
  if (lab.statut !== 'ouvert' && !isFormateur) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 rounded-3xl slate-glass border border-amber-500/30 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
            ATELIER VERROUILLÉ PAR LE FORMATEUR DSI
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-['Lexend']">
            {lab.titre}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Cet atelier n&apos;est pas encore ouvert à la promotion. Le formateur le déverrouillera en direct au début de la séance.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/lab"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold bg-teal-500/15 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border border-teal-500/30 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au catalogue des ateliers</span>
          </Link>
        </div>
      </div>
    );
  }

  // Détermination de l'apprenant actif
  let student = null;
  if (activeTechnicianId) {
    student = await getApprenantById(activeTechnicianId);
  }

  // Si aucun technicien n'est authentifié et qu'on n'est pas en mode formateur :
  // Verrouillage strict par code PIN DSI (comme pour les autres espaces)
  if (!student && !isFormateur) {
    return (
      <div className="w-full">
        <LabLockScreen lab={lab} />
      </div>
    );
  }

  // En mode formateur seul, fallback pour visualisation de test
  const effectiveStudent = student || MOCK_APPRENANTS[0];

  // Chargement parallèle des apprenants de la promotion et des soumissions sur cet atelier
  const [allApprenants, allSubmissions] = await Promise.all([
    getAllApprenantsAdmin(),
    (async (): Promise<LabSubmission[]> => {
      try {
        const { data } = await supabaseServer
          .from('sf_lab_submissions')
          .select('*')
          .eq('lab_id', lab.id);
        return (data || []) as LabSubmission[];
      } catch {
        // Si la table n'est pas encore créée, on retourne une liste vide
        return [];
      }
    })(),
  ]);

  const initialSubmission =
    allSubmissions.find((sub) => sub.apprenant_id === effectiveStudent.id) || null;

  const labParticipants = buildLabParticipantsProgress({
    lab,
    students: allApprenants,
    submissions: allSubmissions,
    isFormateur,
  });

  return (
    <div className="w-full">
      <LabWorkbench
        lab={lab}
        student={effectiveStudent}
        initialSubmission={initialSubmission}
        isFormateur={isFormateur}
        labParticipants={labParticipants}
      />
    </div>
  );
}
