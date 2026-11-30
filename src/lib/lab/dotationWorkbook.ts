import * as XLSX from 'xlsx';

interface AgentRow {
  civilite: string;
  nom: string;
  prenom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  site: 'Jarry (971)' | 'Fort-de-France (972)';
  typeMateriel: 'Tablette Zebra' | 'PC Portable';
  numeroSerie: string;
  dayOfDec2026: number;
  email: string;
}

const NOMS = [
  'ABDILLAH', 'ALIDOR', 'ARISTIDE', 'BABIN', 'BAPTISTE', 'BERNARD', 'BLANCHARD',
  'BONIFACE', 'CADET', 'CALIXTE', 'CAREME', 'CELESTIN', 'CHALON', 'CLAIRVILLE',
  'CORVO', 'DARIUS', 'DELACROIX', 'DESIR', 'DORIVAL', 'DUBREUIL', 'ELISEE',
  'EMILE', 'ETIENNE', 'FAUSTIN', 'FERDINAND', 'FLAVIEN', 'GABRIEL', 'GASPARD',
  'GOURGUE', 'GUILLAUME', 'HECTOR', 'HENRY', 'HIPPOLYTE', 'JACQUA', 'JEAN-BAPTISTE',
  'JOSEPH', 'JULIEN', 'LAURENT', 'LEBLANC', 'LIMA', 'LOUIS', 'LUCAS', 'MARCELIN',
];

const PRENOMS = [
  'Lucas', 'Chloé', 'Maëlle', 'Yohan', 'Noah', 'Élodie', 'Kévin', 'Anaïs',
  'Sébastien', 'Mélissa', 'Jordan', 'Sarah', 'Dorian', 'Inès', 'Théo', 'Léa',
  'Fabien', 'Camille', 'Enrick', 'Nadia', 'Wilfried', 'Océane', 'Cédric',
];

const ADRESSES_JARRY = [
  { adr: '14 Rue de l’Industrie, ZI Jarry', cp: 97122, ville: 'Baie-Mahault' },
  { adr: '8 Impasse des Palétuviers', cp: 97110, ville: 'Pointe-à-Pitre' },
  { adr: '27 Lotissement Boisripeaux', cp: 97139, ville: 'Les Abymes' },
  { adr: '5 Avenue du Marquisat de Houelbourg', cp: 97122, ville: 'Baie-Mahault' },
  { adr: '19 Rue Ferdinand Forest', cp: 97122, ville: 'Baie-Mahault' },
  { adr: '3 Résidence Caraïbe', cp: 97190, ville: 'Le Gosier' },
];

const ADRESSES_FDF = [
  { adr: '12 Boulevard Général de Gaulle', cp: 97200, ville: 'Fort-de-France' },
  { adr: '41 Rue de la République', cp: 97200, ville: 'Fort-de-France' },
  { adr: '6 ZAC de Manhity', cp: 97232, ville: 'Le Lamentin' },
  { adr: '18 Quartier Châteauboeuf', cp: 97200, ville: 'Fort-de-France' },
];

/**
 * Convertit une date (année, mois 1-12, jour) en numéro de série Excel exact (sans décalage timezone).
 */
function toExcelSerialDate(year: number, month1Based: number, day: number): number {
  const utcMs = Date.UTC(year, month1Based - 1, day);
  const excelEpochMs = Date.UTC(1899, 11, 30);
  return Math.round((utcMs - excelEpochMs) / 86400000);
}

function buildBaseAgents(): AgentRow[] {
  const rows: AgentRow[] = [];
  for (let i = 0; i < 85; i++) {
    const nom = NOMS[i % NOMS.length];
    const prenom = PRENOMS[i % PRENOMS.length];
    const isFemale = i % 2 === 1;
    const isFdf = i % 3 === 2;
    const isZebra = i % 2 === 0;

    // 4 agents en mobilité / détachement avec code postal commençant par 0 pour tester le format 00000
    const isZeroPrefixCp = i === 7 || i === 23 || i === 49 || i === 71;

    const loc = isFdf
      ? ADRESSES_FDF[i % ADRESSES_FDF.length]
      : ADRESSES_JARRY[i % ADRESSES_JARRY.length];

    const cpValue = isZeroPrefixCp ? '06000' : String(loc.cp);
    const villeValue = isZeroPrefixCp ? 'Nice (Détachement)' : loc.ville;

    // Jours entre le 13 et le 28 décembre 2026 pour rendre l'inversion US (12/18/2026) immédiatement visible
    const dayOfDec2026 = 13 + (i % 16);
    const slug = `${prenom}.${nom}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z.]/g, '');

    rows.push({
      civilite: isFemale ? 'Mme' : 'M.',
      nom,
      prenom,
      adresse: loc.adr,
      codePostal: cpValue,
      ville: villeValue,
      site: isFdf ? 'Fort-de-France (972)' : 'Jarry (971)',
      typeMateriel: isZebra ? 'Tablette Zebra' : 'PC Portable',
      numeroSerie: isZebra
        ? `ZBR-TC57-${String(1001 + i)}`
        : `DELL-LAT-${String(4201 + i)}`,
      dayOfDec2026,
      email: `${slug}@klf-caraibes.fr`,
    });
  }
  return rows;
}

const HEADERS = [
  'Civilite',
  'Nom',
  'Prenom',
  'Adresse',
  'Code_Postal',
  'Ville',
  'Site',
  'Type_Materiel',
  'Numero_Serie',
  'Date_Remise',
  'Email',
];

const COL_WIDTHS = [
  { wch: 11 },
  { wch: 18 },
  { wch: 16 },
  { wch: 34 },
  { wch: 13 },
  { wch: 20 },
  { wch: 22 },
  { wch: 16 },
  { wch: 16 },
  { wch: 14 },
  { wch: 30 },
];

/**
 * Génère le classeur Excel BRUT (85 agents + anomalies volontaires à nettoyer, vraies dates Excel).
 */
export function generateDotationBrutWorkbook(): XLSX.WorkBook {
  const agents = buildBaseAgents();
  const aoa: (string | number)[][] = [HEADERS];
  const dateRowIndices: number[] = [];

  agents.forEach((a, idx) => {
    let civ = a.civilite;
    if (idx % 11 === 1) civ = 'Monsieur';
    else if (idx % 11 === 4) civ = 'Mr';
    else if (idx % 11 === 7) civ = 'Madame';

    const nom = idx % 4 === 0 ? `  ${a.nom}   ` : a.nom;
    const prenom = idx % 5 === 0 ? ` ${a.prenom}  ` : a.prenom;
    const cp: string | number = a.codePostal === '06000' ? 6000 : Number(a.codePostal);
    const serialDate = toExcelSerialDate(2026, 12, a.dayOfDec2026);

    aoa.push([
      civ,
      nom,
      prenom,
      a.adresse,
      cp,
      a.ville,
      a.site,
      a.typeMateriel,
      a.numeroSerie,
      serialDate,
      a.email,
    ]);
    dateRowIndices.push(aoa.length); // 1-based Excel row index

    // 2 lignes vides parasites à supprimer
    if (idx === 19 || idx === 54) {
      aoa.push(['', '', '', '', '', '', '', '', '', '', '']);
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  // Appliquer le vrai format date Excel dd/mm/yyyy sur toute la colonne J (Date_Remise)
  for (const rowNum of dateRowIndices) {
    const cell = ws[`J${rowNum}`];
    if (cell) {
      cell.t = 'n';
      cell.z = 'dd/mm/yyyy';
    }
  }
  ws['!cols'] = COL_WIDTHS;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dotations_KLF');
  return wb;
}

/**
 * Génère le classeur Excel CORRIGÉ (référence Formateur DSI, vraies dates Excel + 06000 préservé).
 */
export function buildDotationCorrigeWorkbook(): XLSX.WorkBook {
  const agents = buildBaseAgents();
  const aoa: (string | number)[][] = [
    HEADERS,
    ...agents.map((a) => [
      a.civilite,
      a.nom,
      a.prenom,
      a.adresse,
      String(a.codePostal).padStart(5, '0'),
      a.ville,
      a.site,
      a.typeMateriel,
      a.numeroSerie,
      toExcelSerialDate(2026, 12, a.dayOfDec2026),
      a.email,
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  for (let r = 2; r <= agents.length + 1; r++) {
    const cpCell = ws[`E${r}`];
    if (cpCell) {
      cpCell.t = 's';
      cpCell.z = '00000';
    }
    const dateCell = ws[`J${r}`];
    if (dateCell) {
      dateCell.t = 'n';
      dateCell.z = 'dd/mm/yyyy';
    }
  }
  ws['!cols'] = COL_WIDTHS;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dotations_KLF');
  return wb;
}
