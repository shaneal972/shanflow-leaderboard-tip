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
  Trophy,
  Archive,
} from 'lucide-react';

type GuideTab = 'decodeur' | 'acte1' | 'acte2' | 'bonus' | 'checklist';

const MOTS_SIMPLES = [
  {
    mot: 'Fichier CSV (Valeurs séparées par séparateur)',
    traduction:
      'Un tableau enregistré en texte brut, sans mise en page, où chaque colonne est séparée par une virgule (,) ou un point-virgule (;).',
    exemple: 'Utilisé par tous les logiciels ERP, de caisse et de stock pour exporter des données.',
  },
  {
    mot: 'Encodage UTF-8 vs Windows-1252 (ANSI)',
    traduction:
      'Le dictionnaire qui traduit les octets en lettres accentuées. Si on ouvre un fichier UTF-8 avec le mauvais dictionnaire, les accents deviennent illisibles (mojibake).',
    exemple: '« Réfrigéré » devient « RÃ©frigÃ©rÃ© » et « € » devient « â‚¬ ».',
  },
  {
    mot: 'Séparateur décimal (Point US vs Virgule FR)',
    traduction:
      'Les logiciels anglophones écrivent 149.90 avec un point. Un tableur en français ne le reconnaît pas comme un nombre et renvoie #VALEUR! dans les calculs.',
    exemple: 'À l’import dans Calc, régler la colonne sur « Anglais (US) » règle tout en 1 clic.',
  },
  {
    mot: 'Archive ZIP cachée (.odt / .docx / .xlsx)',
    traduction:
      'Un fichier LibreOffice (.odt) ou Word (.docx) est en réalité un dossier compressé .zip contenant des fichiers XML lisibles même quand le document plante.',
    exemple: 'Copier le .odt → renommer la copie en .zip → explorer content.xml et les fichiers internes.',
  },
  {
    mot: 'Récupération automatique (LibreOffice)',
    traduction:
      'Filet de sécurité qui sauvegarde automatiquement votre travail toutes les X minutes pour ne presque rien perdre lors d’une coupure EDF.',
    exemple: 'Outils > Options > Chargement/enregistrement > Général → 5 minutes.',
  },
  {
    mot: 'Export PDF conforme (Paysage 1 page)',
    traduction:
      'Figer un tableau ou un rapport en fichier PDF non modifiable, sans colonnes coupées sur une deuxième page.',
    exemple: 'Format > Style de page > Paysage + Ajuster en largeur sur 1 page → Exporter en PDF.',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'k1', label: 'Calc : CSV importé en Unicode (UTF-8), séparateur Virgule, 42 articles, 0 accent cassé et 4 codes postaux 06000 préservés' },
  { id: 'k2', label: 'Calc : Prix_Unitaire_HT reconnus en vrais nombres (Anglais US), colonnes Total_HT, TVA_8_5 (8,5 %) et Total_TTC calculées par formules' },
  { id: 'k3', label: 'Calc : Ligne de totaux (=SOMME) en bas du tableau, 0 erreur (#VALEUR!), mise en page Paysage 1 page en largeur + enregistré en .ods/.xlsx' },
  { id: 'k4', label: 'Writer : Les 5 séquences cassées (Ã©, Ã¨, Ã´, Ã , â‚¬) corrigées via Ctrl + H et balises [RECUP_AUTO_CRASH] supprimées' },
  { id: 'k5', label: 'Writer (Défi 1) : Copie .odt renommée en .zip, fichier Sauvetage_DSI/preuve_sauvetage.txt lu et code forensique reporté en section 2' },
  { id: 'k6', label: 'Writer (Défi 2) : Vrais styles Titre 1 / Titre 2 appliqués, totaux HT/TVA/TTC reportés, procédure récupération auto documentée + export PDF' },
];

export const LabCriseGuidePanel: React.FC = () => {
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-[10px] font-mono font-bold text-teal-300">
            <Clock className="w-3 h-3" />
            <span>ATELIER 2H00 • LIBREOFFICE 26.8 CALC &amp; WRITER • 75 % GUIDÉ / 25 % DÉFI + BONUS EXPERT</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white font-['Lexend']">
            Guide pas-à-pas « Zéro jargon » : gestion de crise documentaire &amp; encodage CSV
          </h2>
          <p className="text-xs text-slate-400">
            Mission urgente pour Sandrine MOULIN (Exploitation &amp; Stock Jarry) suite à la micro-coupure EDF de 12h45 : réparez l&apos;export CSV, extrayez la preuve forensique de l&apos;archive .odt et livrez des exports PDF conformes.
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
          <span>Décodeur (Mots simples)</span>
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
          <span>Acte 1 : CSV &amp; Calc (45 min)</span>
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
          <span>Acte 2 : .odt, ZIP &amp; PDF (35 min)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bonus')}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'bonus'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Bonus Expert</span>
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
          <span>Checklist ({checkedCount}/{CHECKLIST_ITEMS.length})</span>
        </button>
      </div>

      {/* ONGLET 0 : DÉCODEUR */}
      {activeTab === 'decodeur' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Réflexe TIP en entreprise :</strong> 90 % des fichiers « cassés » que les utilisateurs croient perdus sont réparables en moins de 5 minutes si l&apos;on connaît l&apos;encodage UTF-8 et la structure ZIP des documents bureautiques.
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MOTS_SIMPLES.map((item) => (
              <div key={item.mot} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="text-xs font-bold text-teal-300 font-mono">{item.mot}</div>
                <p className="text-xs text-slate-200 leading-relaxed">{item.traduction}</p>
                <p className="text-[11px] text-slate-400 italic">Exemple : {item.exemple}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 1 : ACTE 1 — CSV & CALC */}
      {activeTab === 'acte1' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-emerald-300">
                Étape 0 : Téléchargez l&apos;export ERP brut de crise (.csv — 42 références)
              </div>
              <p className="text-[11px] text-slate-300">
                Inspectez-le d&apos;abord dans le Bloc-notes (ou Notepad++), puis importez-le proprement dans <strong>LibreOffice Calc</strong>.
              </p>
            </div>
            <a
              href="/api/lab/download-sample?labId=tp-bur-05-crise-csv-doc&part=csv"
              download="KLF_Stock_Urgence_CSV_BRUT.csv"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger KLF_Stock_Urgence_CSV_BRUT.csv</span>
            </a>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="font-bold text-white">1. Diagnostiquer le CSV brut (5 min — Bloc-notes ou Notepad++)</div>
              <p className="text-slate-300 leading-relaxed">
                Faites un clic droit sur <code className="text-emerald-300">KLF_Stock_Urgence_CSV_BRUT.csv</code> → <strong>Ouvrir avec → Bloc-notes</strong> (ou Notepad++). Repérez immédiatement les 3 caractéristiques techniques : le séparateur est une <strong>virgule (,)</strong>, les prix utilisent un <strong>point anglais (429.90)</strong>, et les accents sont encodés en <strong>UTF-8 sans BOM</strong>. Fermez le Bloc-notes sans enregistrer.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="font-bold text-white">2. Importer proprement dans LibreOffice Calc (Jalon 1)</div>
              <p className="text-slate-300 leading-relaxed">
                Ouvrez <strong>LibreOffice Calc</strong> → <strong>Fichier → Ouvrir</strong> → sélectionnez le fichier <code className="text-emerald-300">.csv</code>. Dans la fenêtre <strong>Import de texte</strong>, vérifiez ces 4 réglages exacts avant de cliquer sur OK :
              </p>
              <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                <li><strong>Jeu de caractères :</strong> choisissez <code className="text-emerald-300">Unicode (UTF-8)</code> (vérifiez dans l&apos;aperçu que « Écran » et « Réfrigération » s&apos;affichent sans « Ã© »).</li>
                <li><strong>Options de séparateur :</strong> cochez uniquement <code className="text-emerald-300">Virgule</code> (vérifiez que les 7 colonnes se séparent proprement).</li>
                <li><strong>Colonne Code_Postal (col. E) :</strong> cliquez sur l&apos;en-tête <code className="text-amber-300">Standard</code> au-dessus de <code className="text-amber-300">Code_Postal</code> dans l&apos;aperçu → changez Type de colonne en <code className="text-emerald-300">Texte</code> (préserve <strong>06000</strong>).</li>
                <li><strong>Colonne Prix_Unitaire_HT (col. G) :</strong> cliquez sur son en-tête <code className="text-amber-300">Standard</code> → changez Type de colonne en <code className="text-emerald-300">Anglais (US)</code> (convertit automatiquement <strong>429.90</strong> en vrai nombre <strong>429,90</strong>).</li>
              </ul>
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  Enregistrez tout de suite au format tableur : <strong>Fichier → Enregistrer sous</strong> → choisissez le type <strong>Classeur ODF (.ods)</strong> (ou Excel .xlsx) sous le nom <code className="text-white">KLF_Stock_Urgence_REPARE.ods</code>. Ne restez jamais en .csv sinon vos formules seront perdues !
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="font-bold text-white">3. Calculer Total HT, TVA Guadeloupe 8,5 % et Total TTC (Jalon 2)</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText('ht', '=F2*G2')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-emerald-300"
                  >
                    {copiedId === 'ht' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>=F2*G2</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText('tva', '=H2*0,085')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-emerald-300"
                  >
                    {copiedId === 'tva' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>=H2*0,085</span>
                  </button>
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Créez 3 nouvelles colonnes sur la ligne 1 : <code className="text-emerald-300">Total_HT</code> (en H1), <code className="text-emerald-300">TVA_8_5</code> (en I1) et <code className="text-emerald-300">Total_TTC</code> (en J1).
              </p>
              <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                <li>En <strong>H2</strong> : <code className="text-emerald-300">=F2*G2</code> (Quantité × Prix unitaire HT)</li>
                <li>En <strong>I2</strong> : <code className="text-emerald-300">=H2*0,085</code> (TVA locale Guadeloupe 8,5 %)</li>
                <li>En <strong>J2</strong> : <code className="text-emerald-300">=H2+I2</code> (Total TTC)</li>
                <li>Sélectionnez <strong>H2:J2</strong> et recopiez jusqu&apos;à la <strong>ligne 43</strong>, puis appliquez le format <strong>Monétaire (€)</strong>.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-white">4. Ligne de totaux (=SOMME) et mise en page PDF Paysage (Jalon 3)</div>
                <button
                  type="button"
                  onClick={() => copyText('somme', '=SOMME(H2:H43)')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-emerald-300"
                >
                  {copiedId === 'somme' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>=SOMME(H2:H43)</span>
                </button>
              </div>
              <p className="text-slate-300 leading-relaxed">
                En ligne <strong>44</strong>, écrivez <code className="text-white">TOTAL GÉNÉRAL KLF</code> en A44, puis calculez les totaux en <strong>H44</strong> (<code className="text-emerald-300">=SOMME(H2:H43)</code>), <strong>I44</strong> (<code className="text-emerald-300">=SOMME(I2:I43)</code>) et <strong>J44</strong> (<code className="text-emerald-300">=SOMME(J2:J43)</code>). Notez ces 3 montants pour l&apos;Acte 2.
              </p>
              <p className="text-slate-400">
                <strong>Export PDF conforme :</strong> allez dans <strong>Format → Style de page</strong> → onglet <strong>Page</strong> : choisissez <strong>Paysage</strong> → onglet <strong>Feuille</strong> : Mode d&apos;échelle = <strong>Ajuster les zones d&apos;impression en largeur/hauteur</strong> (Largeur : <strong>1</strong>, Hauteur : <strong>0</strong>) → OK → <strong>Fichier → Exporter vers → Exporter directement au format PDF</strong>. Enregistrez votre classeur (<code className="text-white">Ctrl + S</code>).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : ACTE 2 — SAUVETAGE .ODT, ZIP & PDF */}
      {activeTab === 'acte2' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-sky-300">
                Étape 0 : Téléchargez le rapport de crise (.odt)
              </div>
              <p className="text-[11px] text-slate-300">
                Ce fichier contient des accents cassés après crash et une preuve technique cachée à l&apos;intérieur de son archive ZIP.
              </p>
            </div>
            <a
              href="/api/lab/download-sample?labId=tp-bur-05-crise-csv-doc&part=odt"
              download="KLF_Rapport_Crise_SAUVETAGE.odt"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger KLF_Rapport_Crise_SAUVETAGE.odt</span>
            </a>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Archive className="w-3.5 h-3.5" />
                  <span>DÉFI 1 (Autonomie — 12 min) : Ouvrir les entrailles ZIP du .odt (Jalon 5)</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-mono text-[10px]">
                  FORENSIQUE TIP
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                Un technicien TIP doit savoir extraire des données d&apos;un document endommagé sans même ouvrir Writer. Sur Windows :
              </p>
              <ol className="list-decimal list-inside text-slate-300 space-y-1 pl-1">
                <li>Dans l&apos;Explorateur Windows, activez l&apos;affichage des extensions (<strong>Affichage → Afficher → Extensions de noms de fichiers</strong>).</li>
                <li>Faites une <strong>copie</strong> de <code className="text-sky-300">KLF_Rapport_Crise_SAUVETAGE.odt</code> (ne modifiez pas l&apos;original !).</li>
                <li>Renommez uniquement la copie en remplaçant <code className="text-amber-300">.odt</code> par <code className="text-emerald-300">.zip</code> (validez l&apos;alerte Windows).</li>
                <li>Double-cliquez sur le <code className="text-emerald-300">.zip</code> : observez <code className="text-slate-200">content.xml</code>, puis ouvrez le dossier <code className="text-amber-300">Sauvetage_DSI</code> et lisez <code className="text-amber-300">preuve_sauvetage.txt</code> pour récupérer le <strong>code forensique DSI</strong>.</li>
              </ol>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="font-bold text-white">1. Réparer les accents cassés et balises de crash dans Writer (Jalon 4)</div>
              <p className="text-slate-300 leading-relaxed">
                Ouvrez le fichier original <code className="text-sky-300">KLF_Rapport_Crise_SAUVETAGE.odt</code> dans <strong>LibreOffice Writer</strong>. Utilisez <strong>Ctrl + H</strong> (Rechercher et remplacer → <strong>Tout remplacer</strong>) sur ces 6 séquences :
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">Ã©</span> → <span className="text-emerald-300">é</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">Ã¨</span> → <span className="text-emerald-300">è</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">Ã´</span> → <span className="text-emerald-300">ô</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">Ã </span> (avec espace) → <span className="text-emerald-300">à</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">â‚¬</span> → <span className="text-emerald-300">€</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-white/10 text-slate-200">
                  <span className="text-rose-300">[RECUP_AUTO_CRASH] </span> → <span className="text-emerald-300">(vide)</span>
                </div>
              </div>
              <p className="text-slate-400">
                Collez ensuite votre <strong>code forensique DSI</strong> (issu du Défi 1) à la place de <code className="text-amber-300">[COLLER ICI LE CODE FORENSIQUE EXTRAIT DU ZIP]</code>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>DÉFI 2 (Autonomie — 15 min) : Styles, bilan chiffré &amp; récupération auto (Jalon 6)</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-mono text-[10px]">
                  25 % AUTONOMIE
                </span>
              </div>
              <ul className="list-disc list-inside text-slate-200 space-y-1 pl-1">
                <li>Appliquez le style <strong>Titre 1</strong> (<code className="text-sky-300">Ctrl + 1</code>) au titre principal du rapport et <strong>Titre 2</strong> (<code className="text-sky-300">Ctrl + 2</code>) aux 4 sections numérotées.</li>
                <li>Dans la section 3, remplacez les 3 crochets par vos vrais montants <strong>Total HT</strong>, <strong>TVA 8,5 %</strong> et <strong>Total TTC</strong> calculés dans Calc.</li>
                <li>Configurez la récupération automatique dans LibreOffice : <strong>Outils → Options → Chargement/enregistrement → Général</strong> → cochez <strong>Enregistrer les informations de récupération automatique toutes les 5 minutes</strong> et <strong>Toujours créer une copie de sauvegarde</strong>.</li>
                <li>Dans la section 4, remplacez le texte entre crochets par votre procédure claire (menu, délai 5 min, sauvegarde réseau/Cloud, export PDF) puis exportez le rapport en <strong>PDF</strong> (<code className="text-sky-300">Fichier → Exporter vers → Exporter directement au format PDF</code>) et enregistrez votre <code className="text-white">.odt</code>.</li>
              </ul>
              <details className="p-2.5 rounded-xl bg-slate-950/60 border border-white/10">
                <summary className="cursor-pointer font-semibold text-teal-300 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Bloqué sur les styles dans Writer ? Cliquer pour voir l&apos;indice</span>
                </summary>
                <p className="mt-2 text-slate-300">
                  Placez le curseur sur une ligne de titre (sans même la sélectionner), ouvrez la liste déroulante des styles en haut à gauche (« Style de paragraphe par défaut ») et choisissez <strong>Titre 1</strong> ou <strong>Titre 2</strong>.
                </p>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 3 : BONUS EXPERT (POUR LES RAPIDES) */}
      {activeTab === 'bonus' && (
        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-start gap-2.5">
            <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Déjà à 6/6 jalons avant 15h00 ?</strong> Passez en mode <strong>Technicien Support Niveau 2</strong> : réalisez ces 3 missions bonus et consignez vos preuves dans votre Carnet pour viser le maximum de points formateur DSI (+100 pts) et enrichir votre Dossier Professionnel !
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-emerald-300">Bonus 1 (Calc) : Tableau croisé dynamique + Alerte stock critique</div>
              <a
                href="/ressources/calc-excel-tableaux-croises-dynamiques"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-mono text-emerald-300 transition-colors"
              >
                <BookOpen className="w-3 h-3" />
                <span>Ouvrir le cours TCD pas-à-pas</span>
              </a>
            </div>
            <p className="text-slate-300 leading-relaxed">
              1. Sur votre classeur réparé, sélectionnez A1:J43 (sans la ligne TOTAL 44) → <strong>Insertion → Tableau croisé dynamique</strong> (Nouvelle feuille) : mettez <code className="text-white">Site</code> en Lignes, <code className="text-white">Categorie</code> en Colonnes et <code className="text-white">Total_TTC</code> en Champs de données pour livrer la ventilation par site à Sandrine MOULIN.
            </p>
            <p className="text-slate-300 leading-relaxed">
              2. Appliquez une <strong>Mise en forme conditionnelle</strong> (<code className="text-white">Format → Conditionnel → Condition</code>) sur la colonne <code className="text-white">Quantite</code> (F2:F43) : fond rouge si la valeur est <strong>inférieure à 5</strong> (identifie les ruptures imminentes de stock).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-1.5">
            <div className="font-bold text-sky-300">Bonus 2 (Writer / Sécurité) : Export PDF/A-1b protégé par mot de passe</div>
            <p className="text-slate-300 leading-relaxed">
              Allez dans <strong>Fichier → Exporter vers → Exporter au format PDF…</strong> (pas l&apos;export direct) : cochez <strong>Archiver (PDF/A)</strong> dans l&apos;onglet Général, puis dans l&apos;onglet <strong>Sécurité</strong> cliquez sur <strong>Définir les mots de passe</strong> pour protéger l&apos;ouverture du rapport DSI. Expliquez dans votre Carnet la différence entre PDF classique et PDF/A.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-1.5">
            <div className="font-bold text-amber-300">Bonus 3 (Valorisation DP — CCP 1) : Prévention post-coupure EDF</div>
            <p className="text-slate-300 leading-relaxed">
              Ajoutez dans votre Carnet les 3 actions d&apos;infrastructure qu&apos;un TIP recommande après une micro-coupure EDF sur l&apos;entrepôt : vérification disque/système (<code className="text-emerald-300">chkdsk /f</code> et <code className="text-emerald-300">sfc /scannow</code>), pose d&apos;un <strong>onduleur (UPS)</strong> sur le NAS/serveur ERP, et activation des <strong>clichés instantanés VSS</strong> (versions précédentes).
            </p>
          </div>
        </div>
      )}

      {/* ONGLET 4 : CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-300">
            Cochez chaque étape terminée avant de déposer votre classeur (<strong>.ods / .xlsx</strong>) et votre rapport (<strong>.odt / .docx</strong>) dans l&apos;auto-auditeur ci-dessous :
          </p>
          <div className="space-y-2">
            {CHECKLIST_ITEMS.map((item) => {
              const isChecked = !!checked[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className={`w-full text-left p-3 rounded-xl border flex items-start gap-2.5 text-xs transition-all ${
                    isChecked
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 line-through opacity-80'
                      : 'bg-white/[0.02] border-white/10 text-slate-200 hover:border-teal-500/40'
                  }`}
                >
                  {isChecked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
