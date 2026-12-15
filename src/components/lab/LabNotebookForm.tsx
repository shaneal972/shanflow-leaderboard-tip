'use client';

import React, { useState, useTransition } from 'react';
import {
  Lab,
  LabSubmission,
  LabAuditSummary,
  LabSubmissionStatus,
  Apprenant,
} from '@/types/tip';
import { saveLabProgressAction } from '@/app/lab/actions';
import { 
  FileText, 
  Send, 
  Save, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  AlertCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  ClipboardPaste
} from 'lucide-react';

interface LabNotebookFormProps {
  lab: Lab;
  student: Apprenant;
  initialSubmission?: LabSubmission | null;
  currentAudit: LabAuditSummary | null;
  onSubmissionSaved?: (result: {
    statut: LabSubmissionStatus;
    pointsAttribues: number;
  }) => void;
}

export const LabNotebookForm: React.FC<LabNotebookFormProps> = ({
  lab,
  student,
  initialSubmission,
  currentAudit,
  onSubmissionSaved,
}) => {
  const [isPending, startTransition] = useTransition();

  const [demarche, setDemarche] = useState<string>(
    initialSubmission?.reponse_demarche || ''
  );
  const [difficultes, setDifficultes] = useState<string>(
    initialSubmission?.reponse_difficultes || ''
  );
  const [enseignements, setEnseignements] = useState<string>(
    initialSubmission?.reponse_enseignements || ''
  );

  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Injection automatique de la preuve d'audit dans la démarche technique
  const handleInjectAuditEvidence = () => {
    if (!currentAudit) {
      alert("Veuillez d'abord déposer et faire auditer votre classeur Excel.");
      return;
    }

    const totalJalons = currentAudit.milestonesCount || lab.jalons.length || 5;
    const demarcheBlock =
      lab.id === 'tp-bur-05-crise-csv-doc'
        ? `DÉMARCHE TECHNIQUE OPÉRATIONNELLE (GESTION DE CRISE DOCUMENTAIRE LIBREOFFICE — 42 RÉFÉRENCES) :
1. Acte 1 (Diagnostic CSV & LibreOffice Calc) : inspection dans le Bloc-notes, réimportation en Unicode (UTF-8), séparateur Virgule, colonne Code_Postal en Texte (06000) et Prix_Unitaire_HT en Anglais (US) ; calcul dynamique Total_HT, TVA Guadeloupe 8,5 %, Total_TTC et =SOMME ; mise en page Paysage 1 page en largeur + export PDF.
2. Acte 2 (Forensique ZIP & LibreOffice Writer) : affichage des extensions Windows, copie du .odt renommée en .zip et extraction du code forensique dans Sauvetage_DSI/preuve_sauvetage.txt ; nettoyage des 5 séquences mojibake (Ctrl + H) et des balises [RECUP_AUTO_CRASH] ; structuration Titre 1/2 et report du bilan chiffré.
3. Prévention DSI : activation de la récupération automatique toutes les 5 minutes + copie de sauvegarde dans LibreOffice (Outils > Options > Chargement/enregistrement) et export PDF conforme.`
        : lab.id === 'tp-bur-04-dsi-dotation'
        ? `DÉMARCHE TECHNIQUE OPÉRATIONNELLE (PUBLIPOSTAGE DSI LIBREOFFICE — 85 AGENTS) :
1. Acte 1 (LibreOffice Calc) : suppression des 2 lignes vides, nettoyage des espaces (=SUPPRESPACE + Ctrl+Maj+V Texte), normalisation des civilités (M./Mme col. A), codes postaux sur 5 chiffres (format 00000) et création des colonnes Date_FR (=TEXTE) et Consigne_Securite (=SI).
2. Acte 2 (LibreOffice Writer) : activation des marques (¶ / Ctrl+F10), assainissement du bloc adresse, liaison de la source Calc (Édition > Changer de base de données > Dotations_KLF), insertion des champs via Ctrl+Maj+F4 et fusion par lettre type (Fichier > Imprimer).
3. Sécurité DSI : impression des fiches de dotation avec rétention par code PIN individuel sur le copieur réseau déployé par GPO.`
        : lab.id === 'tp-bur-03-quai3-pack'
        ? `DÉMARCHE TECHNIQUE OPÉRATIONNELLE (QUAI N°3) :
1. Acte 1 (Excel / Google Sheets) : calcul du poids total (=E4*F4), TVA Guadeloupe (8,5 %) bloquée par $J$2, alerte sécurité chariot 2 500 kg (=SI), liaison RECHERCHEV + SUPPRESPACE + SIERREUR, statistiques SOMME/MOYENNE/MAX/MIN/NB.SI et graphique.
2. Acte 2 (Word / Google Docs) : suppression des appuis Entrée multiples, application des Styles Titre 1/2, saut de page (Ctrl+Entrée), sommaire automatique, insertion des 2 captures Win+Maj+S et du mini-tableau.`
        : `DÉMARCHE TECHNIQUE OPÉRATIONNELLE :
1. Rétablissement des codes postaux : application du format texte sur 5 positions sans perte des zéros.
2. Éradication des #N/A : utilisation de SUPPRESPACE pour purger les espaces parasites en fin de chaîne.
3. Fiscalité locale : calcul dynamique Octroi de mer (8.5%) et TVA (8.5%) avec références bloquées ($H$2 et $I$2).
4. Ergonomie usager : figeage des volets et recette du total général TTC.`;

    const auditSnippet = `[PREUVE D'AUDIT KLF ENGINE - ${currentAudit.fileName}]
- Conformité globale : ${currentAudit.scorePct}% (${currentAudit.validCount}/${totalJalons} jalons atteints)
${currentAudit.details.map((d) => `• ${d.status === 'valide' ? '✓' : '✗'} ${d.message}`).join('\n')}

${demarcheBlock}`;

    setDemarche((prev) => (prev ? `${prev}\n\n${auditSnippet}` : auditSnippet));
    setNotification({
      type: 'success',
      message: 'Preuve technique d\'audit injectée dans votre démarche !',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = (isDraft: boolean) => {
    setNotification(null);

    if (!isDraft && (!demarche || demarche.length < 20)) {
      setNotification({
        type: 'error',
        message: 'Veuillez rédiger une démarche technique d\'au moins 20 caractères avant de soumettre.',
      });
      return;
    }

    startTransition(async () => {
      const res = await saveLabProgressAction({
        labId: lab.id,
        studentId: student.id,
        auditResults: currentAudit || initialSubmission?.audit_results || null,
        reponseDemarche: demarche,
        reponseDifficultes: difficultes,
        reponseEnseignements: enseignements,
        isDraft,
      });

      if (res.success) {
        if (onSubmissionSaved && res.statut) {
          onSubmissionSaved({
            statut: res.statut as LabSubmissionStatus,
            pointsAttribues: res.pointsAttribues ?? 0,
          });
        }
        setNotification({
          type: 'success',
          message: isDraft
            ? 'Brouillon sauvegardé avec succès.'
            : `Compte-rendu transmis à David JACQUA ! (${res.pointsAttribues} pts attribués)`,
        });
      } else {
        setNotification({
          type: 'error',
          message: res.error || 'Erreur lors de la sauvegarde.',
        });
      }
    });
  };

  // Téléchargement du PDF officiel A4 Gotenberg
  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const url = `/api/lab/export-pdf?labId=${lab.id}&studentId=${student.id}`;
      const res = await fetch(url);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Erreur lors de la génération Gotenberg');
      }

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `Compte-Rendu_KLF-Lab_${lab.id}_${student.nom}_${student.prenom}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      alert('Échec de la génération PDF : ' + err.message);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-4">
      
      {/* En-tête du carnet */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-400" />
            <span>Carnet de laboratoire & analyse réflexive</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Documentez votre raisonnement pour le Dossier Professionnel et le jury du Titre Pro.
          </p>
        </div>

        {currentAudit && (
          <button
            type="button"
            onClick={handleInjectAuditEvidence}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-teal-500/10 text-teal-300 hover:bg-teal-500/20 border border-teal-500/30 transition-all"
            title="Injecte la synthèse des jalons validés dans le champ Démarche technique"
          >
            <ClipboardPaste className="w-3 h-3" />
            <span>Injecter la preuve</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 border animate-in fade-in ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Champ 1 : Démarche d'investigation et formules */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-200 flex items-center justify-between">
          <span>1. Démarche technique d&apos;investigation et formules appliquées</span>
          <span className="text-[10px] text-slate-400 font-mono">Obligatoire</span>
        </label>
        <textarea
          value={demarche}
          onChange={(e) => setDemarche(e.target.value)}
          rows={5}
          placeholder="Ex : 1. Constat des erreurs #N/A dues aux espaces parasites en fin de chaîne. 2. Utilisation de =SUPPRESPACE(...) et =SIERREUR(...). 3. Formule Octroi de mer =F4*$H$2 avec le signe $ pour bloquer la ligne de taux..."
          className="w-full p-3 rounded-xl bg-[#070F1E] border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors font-mono resize-y"
        />
      </div>

      {/* Champ 2 : Difficultés & Contournement */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-200 flex items-center justify-between">
          <span>2. Difficultés rencontrées et solutions de contournement</span>
          <span className="text-[10px] text-slate-400 font-mono">Réflexivité</span>
        </label>
        <textarea
          value={difficultes}
          onChange={(e) => setDifficultes(e.target.value)}
          rows={3}
          placeholder="Ex : Difficulté à identifier le décalage de cellule lors de l'étirement sans le symbole $, et compréhension de la perte du zéro initial sur les codes postaux 971..."
          className="w-full p-3 rounded-xl bg-[#070F1E] border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors font-mono resize-y"
        />
      </div>

      {/* Champ 3 : Enseignements pour l'oral */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-200 flex items-center justify-between">
          <span>3. Enseignements DSI pour la pratique professionnelle</span>
          <span className="text-[10px] text-slate-400 font-mono">Posture pro</span>
        </label>
        <textarea
          value={enseignements}
          onChange={(e) => setEnseignements(e.target.value)}
          rows={3}
          placeholder="Ex : Ne jamais coder de taux fiscal en dur dans un tableau partagé en entreprise. Toujours figer les lignes d'en-tête pour les utilisateurs finaux..."
          className="w-full p-3 rounded-xl bg-[#070F1E] border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors font-mono resize-y"
        />
      </div>

      {/* Boutons d'action */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Brouillon</span>
          </button>

          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-teal-500 text-slate-950 hover:bg-teal-400 transition-all shadow-[0_0_15px_rgba(0,180,216,0.25)] disabled:opacity-50 active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Transmettre à David</span>
          </button>
        </div>

        {/* Bouton d'export Gotenberg A4 */}
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={isGeneratingPdf}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition-all disabled:opacity-50 active:scale-95 ml-auto"
          title="Génère un compte-rendu officiel 1-page A4 certifié KLF via Gotenberg"
        >
          {isGeneratingPdf ? (
            <Clock className="w-3.5 h-3.5 animate-spin text-indigo-400" />
          ) : (
            <Download className="w-3.5 h-3.5 text-indigo-400" />
          )}
          <span>{isGeneratingPdf ? 'Génération A4...' : 'Fiche TP A4 (Gotenberg)'}</span>
        </button>
      </div>

    </form>
  );
};
