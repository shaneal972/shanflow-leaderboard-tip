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
    mot: 'Publipostage (Fusion et publipostage)',
    traduction: 'Écrire une seule fiche modèle dans Word et laisser Word la recopier pour 85 personnes différentes depuis Excel.',
    exemple: '1 modèle Word + 85 lignes Excel = 85 fiches personnalisées.',
  },
  {
    mot: 'Bouton ¶ (Afficher tout)',
    traduction: 'Les lunettes à rayons X de Word : montre les espaces (points) et les retours à la ligne (¶) cachés.',
    exemple: 'Indispensable pour voir pourquoi un prénom descend tout seul à la ligne.',
  },
  {
    mot: 'SUPPRESPACE (Excel)',
    traduction: 'Aspirateur à espaces : enlève les espaces inutiles avant et après un nom.',
    exemple: 'Transforme "  JACQUA  " en "JACQUA".',
  },
  {
    mot: 'Format 00000 (Code postal)',
    traduction: 'Force Excel à afficher 5 chiffres même si le code commence par un zéro.',
    exemple: 'Empêche 06000 de devenir 6000.',
  },
  {
    mot: 'Code de champ (Alt + F9)',
    traduction: 'Montre la formule cachée derrière un champ Word entre accolades { ... }.',
    exemple: '{ MERGEFIELD Date_Remise } devient modifiable.',
  },
  {
    mot: 'Commutateur de date (\\@)',
    traduction: 'Consigne ajoutée dans le code de champ pour forcer le format jour/mois/année français.',
    exemple: 'Évite 12/18/2026 à la place de 18/12/2026.',
  },
  {
    mot: 'Règle Si... Alors... Sinon...',
    traduction: 'Affiche automatiquement une phrase différente selon le matériel attribué à l’agent.',
    exemple: 'Tablette Zebra = socle Quai n°3 ; PC Portable = sacoche + Win+L.',
  },
  {
    mot: 'Rétention par code PIN (GPO)',
    traduction: 'Bloque l’impression dans la mémoire du copieur tant que l’agent DSI ne tape pas son code sur l’écran.',
    exemple: 'Évite que des fiches avec codes d’accès traînent dans le bac.',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'c1', label: 'Excel : Espaces parasites supprimés sur Nom et Prénom (=SUPPRESPACE + Collage Valeurs)' },
  { id: 'c2', label: 'Excel : Civilités uniformisées en « M. » et « Mme », codes postaux sur 5 chiffres (06000 OK)' },
  { id: 'c3', label: 'Excel : Les 2 lignes vides supprimées (85 agents continus), puis classeur enregistré et fermé' },
  { id: 'c4', label: 'Word : Bouton ¶ activé, bloc adresse propre sur 3 lignes (Civilité Prénom Nom sur la même ligne)' },
  { id: 'c5', label: 'Word : Défi autonomie — Commutateur de date français appliqué via Alt + F9' },
  { id: 'c6', label: 'Word : Défi autonomie — Règle conditionnelle Si... Alors... Sinon (Tablette Zebra vs PC Portable)' },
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
            <span>ATELIER 4H00 • 75 % GUIDÉ / 25 % DÉFI AUTONOMIE</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white font-['Lexend']">
            Guide pas-à-pas « Zéro Jargon » — Publipostage DSI (85 agents)
          </h2>
          <p className="text-xs text-slate-400">
            Suivez les étapes guidées (75 %), puis relevez les 2 défis d&apos;autonomie Word (25 %) avant de passer à l&apos;auto-audit.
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
          <span>1. Acte 1 : Source Excel (45 min)</span>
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
          <span>2. Acte 2 : Modèle Word &amp; Défis (1h20)</span>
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

      {/* Onglet 1 : Acte 1 Excel */}
      {activeTab === 'acte1' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-300">
                Étape 1 : Télécharger le fichier source brut (85 agents KLF)
              </div>
              <p className="text-[11px] text-slate-300">
                Ouvrez-le dans Excel pour corriger les espaces, civilités, codes postaux et lignes vides.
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
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">1. Nettoyer les espaces en trop (Nom &amp; Prénom)</span>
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
                Créez une colonne temporaire à droite, appliquez <code className="text-teal-300">=SUPPRESPACE(...)</code> sur <strong>Nom</strong> et <strong>Prenom</strong>, puis faites <strong>Copier &gt; Collage spécial &gt; Valeurs</strong> par-dessus les colonnes d&apos;origine.
              </p>
              <div className="flex items-start gap-2 text-[11px] text-amber-300 bg-amber-500/10 p-2 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Attention : collez toujours en <strong>Valeurs</strong> AVANT de supprimer la colonne temporaire (sinon vos noms affichent <code>#REF!</code>).</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">2. Uniformiser les civilités (M. / Mme) &amp; codes postaux (5 chiffres)</div>
              <p className="text-xs text-slate-300">
                <strong>Sélectionnez uniquement la colonne A (<code>Civilite</code>)</strong>, puis utilisez <strong>Ctrl + H</strong> (cochez <em>Options &gt; Totalité du contenu de la cellule</em>) pour remplacer <code className="text-amber-300">Monsieur</code> et <code className="text-amber-300">Mr</code> par <code className="text-emerald-300">M.</code>, et <code className="text-amber-300">Madame</code> par <code className="text-emerald-300">Mme</code>. Pour les codes postaux sur 4 chiffres (<code className="text-amber-300">6000</code>), appliquez le format personnalisé <code className="text-emerald-300">00000</code> ou saisissez <code className="text-emerald-300">&apos;06000</code> en texte.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white">3. Supprimer les 2 lignes vides &amp; fermer Excel</div>
              <p className="text-xs text-slate-300">
                Repérez les 2 lignes vides (vers les lignes 22 et 58) et supprimez-les par clic droit &gt; <strong>Supprimer</strong> (sans supprimer aucun des 85 agents). Enregistrez le classeur, puis <strong>fermez complètement Excel</strong> avant de passer à Word.
              </p>
              <div className="flex items-start gap-2 text-[11px] text-amber-300 bg-amber-500/10 p-2.5 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Piège classique : si Excel reste ouvert, Word risque de bloquer l&apos;accès à la base de données.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onglet 2 : Acte 2 Word (75% guidé + 25% défi) */}
      {activeTab === 'acte2' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-sky-300">
                Étape 1 : Télécharger le modèle Word brut à réparer
              </div>
              <p className="text-[11px] text-slate-300">
                Ouvrez-le dans Microsoft Word et activez tout de suite le bouton <strong>¶</strong> (Onglet Accueil).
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
              <div className="text-xs font-bold text-white">1. Réparer le bloc d&apos;adresse &amp; lier Excel (Guidé)</div>
              <p className="text-xs text-slate-300">
                Supprimez le saut de paragraphe parasite (<strong>¶</strong>) et les espaces multiples pour réunir <code className="text-sky-300">«Civilite» «Prenom» «Nom»</code> sur une seule ligne (un seul espace entre chaque champ). Liez ensuite votre fichier Excel dans <strong>Publipostage &gt; Sélection des destinataires &gt; Utiliser une liste existante</strong> : dans la fenêtre <em>Sélectionner le tableau</em>, choisissez <code className="text-sky-300">Dotations_KLF$</code> en vérifiant que <em>« La première ligne de données contient les en-têtes de colonnes »</em> est cochée.
              </p>
            </div>

            {/* Défi Autonomie 1 (25%) */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>2. Défi autonomie (25 %) : Verrouiller le format de date français</span>
              </div>
              <p className="text-xs text-slate-200">
                Affichez les codes de champ avec <strong>Alt + F9</strong> (ou <code className="text-amber-200">Fn + Alt + F9</code>) et ajoutez vous-même le commutateur de date français (structure <code className="text-amber-200">\@ &quot;...&quot;</code>) à l&apos;intérieur de <code className="text-amber-200">{'{ MERGEFIELD Date_Remise }'}</code> juste avant l&apos;accolade fermante, puis refaites <strong>Alt + F9</strong> et <strong>F9</strong>.
              </p>
              <div className="flex items-start gap-2 text-[11px] text-slate-300 bg-black/30 p-2 rounded-lg">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Indice : dans <code>\@ &quot;...&quot;</code>, mettez jour / mois / année sur 4 chiffres en utilisant <code>MM</code> en majuscules pour le mois (<code>mm</code> en minuscules = minutes !).</span>
              </div>
            </div>

            {/* Défi Autonomie 2 (25%) */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>3. Défi autonomie (25 %) : Règle conditionnelle matériel</span>
              </div>
              <p className="text-xs text-slate-200">
                <strong>Effacez d&apos;abord entièrement la ligne entre crochets</strong> <code>[EFFACER CETTE LIGNE...]</code>, laissez votre curseur à cet emplacement, puis cliquez sur <strong>Publipostage &gt; Règles &gt; Si... Alors... Sinon...</strong> :
              </p>
              <ul className="text-xs text-slate-300 list-disc list-inside space-y-1">
                <li>Nom du champ : <code>Type_Materiel</code> | Comparaison : <strong>Est égal à</strong> | Comparer à : <strong>Tablette Zebra</strong> (respectez les majuscules)</li>
                <li>Insérer ce texte : <em>« Restitution obligatoire sur le socle de charge du Quai n°3 en fin de poste. »</em></li>
                <li>Sinon insérer ce texte : <em>« Transport obligatoire en sacoche fermée et verrouillage de session (Win + L) dès que vous quittez le poste. »</em></li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>4. Contrôle final &amp; confidentialité (Guidé)</span>
              </div>
              <p className="text-xs text-slate-300">
                Vérifiez 5 fiches via <strong>Aperçu des résultats</strong> (Jarry et Fort-de-France), puis lancez <strong>Terminer et fusionner &gt; Modifier des documents individuels</strong>. N&apos;oubliez pas de mentionner dans votre carnet la procédure d&apos;impression sécurisée par code PIN (GPO).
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
