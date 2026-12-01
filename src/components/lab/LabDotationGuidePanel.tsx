'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  FileSpreadsheet,
  FileText,
  Download,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  CheckSquare,
  Square,
  Lightbulb,
  Clock,
  HelpCircle,
} from 'lucide-react';

type GuideTab = 'decodeur' | 'acte1' | 'acte2' | 'checklist';

const MOTS_SIMPLES = [
  {
    mot: 'Publipostage (Lettre type LibreOffice)',
    traduction: 'Écrire une seule fiche modèle dans LibreOffice Writer et laisser Writer la recopier pour 85 personnes différentes depuis LibreOffice Calc.',
    exemple: '1 modèle Writer (.odt) + 85 lignes Calc (.ods/.xlsx) = 85 fiches personnalisées.',
  },
  {
    mot: 'Bouton ¶ (Ctrl + F10 dans Writer)',
    traduction: 'Les lunettes à rayons X de Writer : affiche les espaces (points) et les retours à la ligne (¶) cachés.',
    exemple: 'Indispensable pour repérer pourquoi un prénom descend tout seul à la ligne.',
  },
  {
    mot: 'SUPPRESPACE (LibreOffice Calc)',
    traduction: 'Aspirateur à espaces : enlève les espaces inutiles avant et après un nom.',
    exemple: 'Transforme "  JACQUA  " en "JACQUA".',
  },
  {
    mot: 'Collage spécial Texte (Ctrl + Maj + V)',
    traduction: 'Colle uniquement le résultat propre (sans garder la formule) pour éviter l’erreur #REF! quand on supprime la colonne temporaire.',
    exemple: 'Dans Calc : Ctrl + Maj + V → cocher uniquement Texte.',
  },
  {
    mot: 'Format 00000 (Code postal)',
    traduction: 'Force Calc à afficher 5 chiffres même si le code postal commence par un zéro.',
    exemple: 'Empêche 06000 de devenir 6000.',
  },
  {
    mot: 'Sources de données (Ctrl + Maj + F4)',
    traduction: 'Affiche votre tableau Calc en haut de LibreOffice Writer pour glisser-déposer les colonnes directement dans la lettre.',
    exemple: 'On glisse l’en-tête <Date_FR> ou <Consigne_Securite> dans le texte.',
  },
  {
    mot: 'Formule =SI(...) ou Texte conditionnel',
    traduction: 'Affiche automatiquement une consigne différente selon le matériel attribué à l’agent.',
    exemple: 'Tablette Zebra = socle Quai n°3 ; PC Portable = sacoche + Win+L.',
  },
  {
    mot: 'Rétention par code PIN (GPO)',
    traduction: 'Bloque l’impression dans la mémoire du copieur tant que l’agent DSI ne tape pas son code sur l’écran.',
    exemple: 'Évite que des fiches avec codes d’accès traînent dans le bac.',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'c1', label: 'Calc : Les 2 lignes vides supprimées (85 agents continus de la ligne 2 à 86)' },
  { id: 'c2', label: 'Calc : Espaces parasites nettoyés sur Nom & Prénom (=SUPPRESPACE + Ctrl+Maj+V Texte)' },
  { id: 'c3', label: 'Calc : Civilités en « M. » / « Mme » (col. A), codes postaux sur 5 chiffres (format 00000)' },
  { id: 'c4', label: 'Calc (Défis) : Colonnes Date_FR (=TEXTE) et Consigne_Securite (=SI) préparées, puis enregistré (.ods ou .xlsx)' },
  { id: 'c5', label: 'Writer : Bouton ¶ (Ctrl+F10) activé, bloc adresse propre sur 3 lignes, source Calc liée (Édition > Changer de base de données)' },
  { id: 'c6', label: 'Writer : Champs Date_FR et Consigne_Securite insérés via Ctrl+Maj+F4, fusion testée (Fichier > Imprimer > Lettre type)' },
];

export const LabDotationGuidePanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GuideTab>('acte1');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleCheck = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="p-5 sm:p-6 rounded-3xl slate-glass border border-teal-500/20 bg-slate-900/60 space-y-5">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-[10px] font-mono font-bold text-teal-300">
            <Clock className="w-3 h-3" />
            <span>ATELIER 4H00 • LIBREOFFICE CALC &amp; WRITER • 75 % GUIDÉ / 25 % DÉFI</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white font-['Lexend']">
            Guide pas-à-pas « Zéro Jargon » — Publipostage DSI sur LibreOffice (85 agents)
          </h2>
          <p className="text-xs text-slate-400">
            Suivez les étapes guidées sur LibreOffice Calc &amp; Writer (75 %), puis relevez les 2 défis d&apos;autonomie (25 %) avant de passer à l&apos;auto-audit.
          </p>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('decodeur')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'decodeur'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>0. Décodeur (8 mots simples)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('acte1')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'acte1'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>1. Acte 1 : Source Calc (45 min)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('acte2')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'acte2'
              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
              : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>2. Acte 2 : Modèle Writer &amp; Défis (1h20)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('checklist')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'checklist'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
              : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          <span>3. Checklist ({checkedCount}/6)</span>
        </button>
      </div>

      {/* Onglet 0 : Décodeur */}
      {activeTab === 'decodeur' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MOTS_SIMPLES.map((item) => (
            <div key={item.mot} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-xs font-bold text-amber-300 font-mono">{item.mot}</div>
              <p className="text-xs text-slate-200 leading-relaxed">{item.traduction}</p>
              <div className="text-[11px] text-teal-300/90 font-mono bg-teal-500/10 px-2 py-1 rounded-lg">
                Exemple : {item.exemple}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onglet 1 : Acte 1 LibreOffice Calc */}
      {activeTab === 'acte1' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-300">
                Étape 1 : Télécharger le fichier source brut (85 agents KLF)
              </div>
              <p className="text-[11px] text-slate-300">
                Ouvrez-le avec <strong>LibreOffice Calc</strong> pour nettoyer les lignes vides, espaces, civilités et codes postaux.
              </p>
            </div>
            <a
              href="/api/lab/download-sample?labId=tp-bur-04-dsi-dotation&part=xlsx"
              download="KLF_DSI_Dotations_85_BRUT.xlsx"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>KLF_DSI_Dotations_85_BRUT.xlsx</span>
            </a>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">1. Supprimer les 2 lignes vides (en commençant par le bas)</div>
              <p className="text-xs text-slate-300">
                Clic droit sur le numéro de ligne <strong>58</strong> → <strong>Supprimer des lignes</strong>, puis clic droit sur la ligne <strong>22</strong> → <strong>Supprimer des lignes</strong>. Vous devez obtenir exactement <strong>85 agents</strong> (lignes 2 à 86).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">2. Nettoyer les espaces en trop (Nom en col. B &amp; Prénom en col. C)</span>
                <button
                  type="button"
                  onClick={() => copyText('supprespace', '=SUPPRESPACE(B2)')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-white/10 hover:bg-white/20 text-teal-300"
                >
                  {copiedId === 'supprespace' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>=SUPPRESPACE(B2)</span>
                </button>
              </div>
              <p className="text-xs text-slate-300">
                En <strong>L2</strong>, tapez <code className="text-teal-300">=SUPPRESPACE(B2)</code> et en <strong>M2</strong>, <code className="text-teal-300">=SUPPRESPACE(C2)</code>. Recopiez jusqu&apos;à la ligne 86, faites <strong>Ctrl + C</strong>, cliquez sur <strong>B2</strong> puis <strong>Ctrl + Maj + V</strong> (<em>Collage spécial</em>) → cliquez sur <strong>Valeurs uniquement</strong> (en haut de la fenêtre, ou cochez uniquement <strong>Texte</strong> sans <em>Formules</em>) → <strong>OK</strong>. Supprimez ensuite les colonnes L et M.
              </p>
              <div className="flex items-start gap-2 text-[11px] text-amber-300 bg-amber-500/10 p-2 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Attention : faites toujours le <strong>Collage spécial &gt; Valeurs uniquement (Ctrl + Maj + V)</strong> AVANT de supprimer les colonnes L et M (sinon erreur <code>#REF!</code>).</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">3. Uniformiser les civilités (col. A) &amp; codes postaux (col. E)</div>
              <p className="text-xs text-slate-300">
                <strong>Sélectionnez uniquement la colonne A (<code>Civilite</code>)</strong>, appuyez sur <strong>Ctrl + H</strong>, cochez <strong>Cellules entières</strong> et <strong>Sélection active uniquement</strong>, puis remplacez <code className="text-amber-300">Monsieur</code> et <code className="text-amber-300">Mr</code> par <code className="text-emerald-300">M.</code>, et <code className="text-amber-300">Madame</code> par <code className="text-emerald-300">Mme</code> (sans point).
                <br />
                Ensuite, sélectionnez <strong>E2:E86</strong> → <strong>Ctrl + 1</strong> (<em>Formater les cellules</em>) → onglet <strong>Nombres</strong> → montez <strong>Zéros non significatifs</strong> de <code>1</code> à <code className="text-emerald-300">5</code> (ou <em>Description de format</em> : <code className="text-emerald-300">00000</code> + coche ✓) → OK (les <code>6000</code> passent en <code>06000</code>).
              </p>
            </div>

            {/* Préparation des 2 défis dans Calc */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>4. Défis autonomie dans Calc (25 %) : colonnes Date_FR &amp; Consigne_Securite</span>
              </div>
              <p className="text-xs text-slate-200">
                Pour rendre le publipostage LibreOffice Writer 100 % fiable, ajoutez <strong>2 colonnes calculées</strong> à droite de votre tableau :
              </p>
              <ul className="text-xs text-slate-300 list-disc list-inside space-y-1">
                <li><strong>Colonne L — En-tête <code>Date_FR</code> :</strong> écrivez une formule <code>=TEXTE(J2; &quot;...&quot;)</code> pour formater <code>Date_Remise</code> en jour/mois/année français (ex. <code>13/12/2026</code>), puis recopiez jusqu&apos;à la ligne 86.</li>
                <li><strong>Colonne M — En-tête <code>Consigne_Securite</code> :</strong> écrivez une formule <code>=SI(H2=&quot;Tablette Zebra&quot;; ... ; ...)</code> affichant <em>« Restitution obligatoire sur le socle de charge du Quai n°3 en fin de poste. »</em> pour Zebra, et sinon <em>« Transport obligatoire en sacoche fermée et verrouillage de session (Win + L) dès que vous quittez le poste. »</em>.</li>
              </ul>
              <div className="flex items-start gap-2 text-[11px] text-amber-200 bg-black/30 p-2 rounded-lg">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Enregistrez votre classeur (<strong>Fichier &gt; Enregistrer sous &gt; Classeur ODF (.ods)</strong> ou gardez <code>.xlsx</code>), puis <strong>fermez Calc</strong> avant d&apos;ouvrir Writer.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onglet 2 : Acte 2 LibreOffice Writer */}
      {activeTab === 'acte2' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-sky-300">
                Étape 1 : Télécharger le modèle brut et l&apos;ouvrir avec LibreOffice Writer
              </div>
              <p className="text-[11px] text-slate-300">
                Ouvrez-le dans <strong>LibreOffice Writer</strong>, enregistrez-le en <strong><code>.odt</code></strong> (<em>Fichier &gt; Enregistrer sous</em>) et activez le bouton <strong>¶ (Ctrl + F10)</strong>.
              </p>
            </div>
            <a
              href="/api/lab/download-sample?labId=tp-bur-04-dsi-dotation&part=docx"
              download="KLF_Modele_Dotation_DSI_BRUT.docx"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>KLF_Modele_Dotation_DSI_BRUT.docx</span>
            </a>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">1. Réparer le bloc d&apos;adresse (Guidé)</div>
              <p className="text-xs text-slate-300">
                Avec <strong>¶ (Ctrl + F10)</strong> activé, supprimez le retour à la ligne parasite et les espaces multiples pour aligner <code className="text-sky-300">«Civilite» «Prenom» «Nom»</code> sur une seule ligne (un seul espace entre chaque champ).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">2. Lier votre tableau LibreOffice Calc (Guidé)</div>
              <p className="text-xs text-slate-300">
                Allez dans <strong>Édition &gt; Changer de base de données...</strong> → cliquez sur <strong>Parcourir</strong> → sélectionnez votre fichier Calc corrigé (<code>.ods</code> ou <code>.xlsx</code>) → cliquez sur la petite flèche à gauche de son nom → sélectionnez <code className="text-sky-300">Dotations_KLF</code> → cliquez sur <strong>Définir</strong>.
                <br />
                Appuyez ensuite sur <strong>Ctrl + Maj + F4</strong> (<em>Affichage &gt; Sources de données</em>) et ouvrez <strong>Tables &gt; <code>Dotations_KLF</code></strong> : votre tableau apparaît en haut de l&apos;écran !
              </p>
            </div>

            {/* Défi Autonomie Writer */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>3. Défi autonomie Writer (25 %) : Glisser vos champs Date_FR &amp; Consigne_Securite</span>
              </div>
              <ul className="text-xs text-slate-200 list-disc list-inside space-y-1.5">
                <li><strong>Bloc adresse &amp; matériel :</strong> remplacez les champs texte par les vrais champs liés en glissant-déposant les en-têtes (<code>Civilite</code>, <code>Prenom</code>, <code>Nom</code>, <code>Adresse</code>, <code>Code_Postal</code>, <code>Ville</code>, <code>Site</code>, <code>Type_Materiel</code>, <code>Numero_Serie</code>) depuis le panneau <strong>Ctrl + Maj + F4</strong>.</li>
                <li><strong>Date française :</strong> remplacez <code>«Date_Remise»</code> en glissant-déposant votre colonne <strong><code>Date_FR</code></strong>.</li>
                <li><strong>Consigne dynamique :</strong> <strong>effacez la ligne <code>[EFFACER CETTE LIGNE...]</code></strong> et glissez-déposez votre colonne <strong><code>Consigne_Securite</code></strong> à cet endroit <em>(ou utilisez Insertion &gt; Champ &gt; Autres champs &gt; Fonctions &gt; Texte conditionnel)</em>.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>4. Générer les 85 fiches &amp; déposer pour auto-audit (Guidé)</span>
              </div>
              <p className="text-xs text-slate-300">
                Enregistrez votre modèle <strong><code>.odt</code></strong> (<strong>Ctrl + S</strong>) : c&apos;est <strong>ce modèle <code>.odt</code></strong> (avec les champs) que vous déposez dans l&apos;auto-auditeur ci-dessous.
                <br />
                Pour générer les 85 fiches fusionnées : <strong>Fichier &gt; Imprimer</strong> → répondez <strong>Oui</strong> à <em>« Voulez-vous imprimer une lettre type ? »</em> → choisissez <strong>Sortie : Fichier</strong> → <strong>Enregistrer comme document unique</strong> (puis exportez en PDF). Mentionnez dans votre carnet la sécurité d&apos;impression par code PIN (GPO).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Onglet 3 : Checklist */}
      {activeTab === 'checklist' && (
        <div className="space-y-2.5">
          {CHECKLIST_ITEMS.map((item) => {
            const isDone = !!checked[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`w-full text-left p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  isDone
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                }`}
              >
                {isDone ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
