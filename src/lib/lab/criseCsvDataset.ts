import * as XLSX from 'xlsx';

export interface CriseStockRow {
  ref: string;
  designation: string;
  categorie: string;
  site: string;
  codePostal: string;
  quantite: number;
  prixUnitaireHt: number;
}

export const CRISE_TVA_RATE = 0.085;
export const CRISE_FORENSIC_TOKEN = 'KLF-RESCUE-971';

export const CRISE_STOCK_DATASET: CriseStockRow[] = [
  { ref: 'KLF-STK-001', designation: 'Écran tactile durci 10" Zebra', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 6, prixUnitaireHt: 429.9 },
  { ref: 'KLF-STK-002', designation: 'Câble réseau blindé Cat6A 5m', categorie: 'Réseau', site: 'Jarry (971)', codePostal: '97122', quantite: 24, prixUnitaireHt: 14.5 },
  { ref: 'KLF-STK-003', designation: 'Sonde température réfrigérée -25°C', categorie: 'Réfrigération', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 3, prixUnitaireHt: 185.75 },
  { ref: 'KLF-STK-004', designation: 'Étiquettes thermiques Zebra (rouleau)', categorie: 'Consommables', site: 'Jarry (971)', codePostal: '97122', quantite: 40, prixUnitaireHt: 12.8 },
  { ref: 'KLF-STK-005', designation: 'Bâche étanche sécurité quai', categorie: 'Sécurité', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 8, prixUnitaireHt: 94.6 },
  { ref: 'KLF-STK-006', designation: 'Batterie de secours ondulée 1500VA', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 4, prixUnitaireHt: 239.5 },
  { ref: 'KLF-STK-007', designation: 'Étagère inox chambre froide n°2', categorie: 'Réfrigération', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 5, prixUnitaireHt: 312.4 },
  { ref: 'KLF-STK-008', designation: 'Clé de chiffrement matérielle USB-C', categorie: 'Sécurité', site: 'Nice Transit (06)', codePostal: '06000', quantite: 12, prixUnitaireHt: 48.9 },
  { ref: 'KLF-STK-009', designation: 'Lecteur code-barres sans fil IP67', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 7, prixUnitaireHt: 179.25 },
  { ref: 'KLF-STK-010', designation: 'Joint étanchéité porte frigorifique', categorie: 'Réfrigération', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 2, prixUnitaireHt: 128.4 },
  { ref: 'KLF-STK-011', designation: 'Switch industriel 8 ports PoE+', categorie: 'Réseau', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 3, prixUnitaireHt: 264.8 },
  { ref: 'KLF-STK-012', designation: 'Gilet haute visibilité réfléchissant', categorie: 'Sécurité', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 30, prixUnitaireHt: 11.9 },
  { ref: 'KLF-STK-013', designation: 'Ruban transfert thermique résine', categorie: 'Consommables', site: 'Jarry (971)', codePostal: '97122', quantite: 25, prixUnitaireHt: 19.6 },
  { ref: 'KLF-STK-014', designation: 'Borne Wi-Fi 6 extérieure étanche', categorie: 'Réseau', site: 'Jarry (971)', codePostal: '97122', quantite: 4, prixUnitaireHt: 295.5 },
  { ref: 'KLF-STK-015', designation: 'Détecteur fuite fluide frigorigène', categorie: 'Réfrigération', site: 'Nice Transit (06)', codePostal: '06000', quantite: 2, prixUnitaireHt: 214.3 },
  { ref: 'KLF-STK-016', designation: 'Station d’accueil USB-C double écran', categorie: 'Électronique', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 6, prixUnitaireHt: 139.9 },
  { ref: 'KLF-STK-017', designation: 'Cadenas consignation électrique', categorie: 'Sécurité', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 18, prixUnitaireHt: 16.75 },
  { ref: 'KLF-STK-018', designation: 'Câble fibre optique OM4 LC-LC 10m', categorie: 'Réseau', site: 'Jarry (971)', codePostal: '97122', quantite: 10, prixUnitaireHt: 34.2 },
  { ref: 'KLF-STK-019', designation: 'Thermomètre infrarouge calibré', categorie: 'Réfrigération', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 5, prixUnitaireHt: 89.5 },
  { ref: 'KLF-STK-020', designation: 'Cartouche toner noir haute capacité', categorie: 'Consommables', site: 'Jarry (971)', codePostal: '97122', quantite: 9, prixUnitaireHt: 74.9 },
  { ref: 'KLF-STK-021', designation: 'Étiqueteuse portable industrielle', categorie: 'Électronique', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 4, prixUnitaireHt: 158.4 },
  { ref: 'KLF-STK-022', designation: 'Brassard de protection froid -20°C', categorie: 'Sécurité', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 14, prixUnitaireHt: 27.6 },
  { ref: 'KLF-STK-023', designation: 'Boîtier étanche IP65 rail DIN', categorie: 'Réseau', site: 'Nice Transit (06)', codePostal: '06000', quantite: 7, prixUnitaireHt: 52.8 },
  { ref: 'KLF-STK-024', designation: 'Sachets déshydratants conteneur (lot)', categorie: 'Consommables', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 20, prixUnitaireHt: 23.4 },
  { ref: 'KLF-STK-025', designation: 'Écran LED 24" antireflet bureau', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 5, prixUnitaireHt: 169.9 },
  { ref: 'KLF-STK-026', designation: 'Aérosol dépoussiérant sec 400ml', categorie: 'Consommables', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 16, prixUnitaireHt: 9.85 },
  { ref: 'KLF-STK-027', designation: 'Rideau lanières PVC chambre froide', categorie: 'Réfrigération', site: 'Jarry (971)', codePostal: '97122', quantite: 3, prixUnitaireHt: 194.2 },
  { ref: 'KLF-STK-028', designation: 'Casque antibruit certifié quai', categorie: 'Sécurité', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 12, prixUnitaireHt: 31.5 },
  { ref: 'KLF-STK-029', designation: 'Injecteur PoE+ Gigabit 30W', categorie: 'Réseau', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 8, prixUnitaireHt: 41.9 },
  { ref: 'KLF-STK-030', designation: 'Socle de charge 4 emplacements Zebra', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 2, prixUnitaireHt: 349.5 },
  { ref: 'KLF-STK-031', designation: 'Trousse premiers secours réglementaire', categorie: 'Sécurité', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 6, prixUnitaireHt: 44.8 },
  { ref: 'KLF-STK-032', designation: 'Scellés de sécurité numérotés (boîte)', categorie: 'Consommables', site: 'Nice Transit (06)', codePostal: '06000', quantite: 15, prixUnitaireHt: 29.9 },
  { ref: 'KLF-STK-033', designation: 'Enregistreur température USB réutilisable', categorie: 'Réfrigération', site: 'Jarry (971)', codePostal: '97122', quantite: 10, prixUnitaireHt: 64.5 },
  { ref: 'KLF-STK-034', designation: 'Bandeau multiprise parafoudre 8 prises', categorie: 'Électronique', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 11, prixUnitaireHt: 38.75 },
  { ref: 'KLF-STK-035', designation: 'Testeur de câble RJ45 numérique', categorie: 'Réseau', site: 'Jarry (971)', codePostal: '97122', quantite: 4, prixUnitaireHt: 72.4 },
  { ref: 'KLF-STK-036', designation: 'Panneau signalétique zone réfrigérée', categorie: 'Sécurité', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 10, prixUnitaireHt: 18.2 },
  { ref: 'KLF-STK-037', designation: 'Ramette papier A4 80g certifié', categorie: 'Consommables', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 35, prixUnitaireHt: 6.4 },
  { ref: 'KLF-STK-038', designation: 'Disque dur externe chiffré 2 To', categorie: 'Électronique', site: 'Jarry (971)', codePostal: '97122', quantite: 4, prixUnitaireHt: 149.9 },
  { ref: 'KLF-STK-039', designation: 'Lampe frontale LED rechargeable', categorie: 'Sécurité', site: 'Pointe-à-Pitre (971)', codePostal: '97110', quantite: 9, prixUnitaireHt: 26.8 },
  { ref: 'KLF-STK-040', designation: 'Jarretière RJ45 blindée 2m jaune', categorie: 'Réseau', site: 'Fort-de-France (972)', codePostal: '97200', quantite: 22, prixUnitaireHt: 7.9 },
  { ref: 'KLF-STK-041', designation: 'Alarme sonore ouverture porte froide', categorie: 'Réfrigération', site: 'Jarry (971)', codePostal: '97122', quantite: 3, prixUnitaireHt: 118.6 },
  { ref: 'KLF-STK-042', designation: 'Lingettes nettoyantes écran antistatiques', categorie: 'Consommables', site: 'Baie-Mahault (971)', codePostal: '97122', quantite: 18, prixUnitaireHt: 11.2 },
];

export interface CriseExpectedTotals {
  rowCount: number;
  totalHt: number;
  totalTva: number;
  totalTtc: number;
}

export function computeCriseExpectedTotals(): CriseExpectedTotals {
  let totalHt = 0;
  for (const r of CRISE_STOCK_DATASET) {
    totalHt += r.quantite * r.prixUnitaireHt;
  }
  const roundedHt = Math.round(totalHt * 100) / 100;
  const roundedTva = Math.round(roundedHt * CRISE_TVA_RATE * 100) / 100;
  const roundedTtc = Math.round((roundedHt + roundedTva) * 100) / 100;
  return {
    rowCount: CRISE_STOCK_DATASET.length,
    totalHt: roundedHt,
    totalTva: roundedTva,
    totalTtc: roundedTtc,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Génère le fichier CSV brut de crise :
 * - Encodage UTF-8 SANS BOM (provoque des accents cassés Ã©/Ã¨ si ouvert en Windows-1252)
 * - Séparateur virgule (,) au lieu du point-virgule français
 * - Décimales anglaises avec point (149.90)
 * - 4 codes postaux débutant par 0 (06000)
 */
export function buildCriseBrutCsvBuffer(): Buffer {
  const header = [
    'Ref_Article',
    'Designation',
    'Categorie',
    'Site',
    'Code_Postal',
    'Quantite',
    'Prix_Unitaire_HT',
  ].join(',');

  const lines = CRISE_STOCK_DATASET.map((row) =>
    [
      escapeCsvCell(row.ref),
      escapeCsvCell(row.designation),
      escapeCsvCell(row.categorie),
      escapeCsvCell(row.site),
      escapeCsvCell(row.codePostal),
      row.quantite,
      row.prixUnitaireHt.toFixed(2),
    ].join(',')
  );

  // UTF-8 sans BOM volontaire pour l'exercice de diagnostic d'encodage
  return Buffer.from([header, ...lines].join('\r\n') + '\r\n', 'utf8');
}

/**
 * Génère le classeur CORRIGÉ DSI (.xlsx OpenXML avec vraies formules typées .f / .v / .z).
 */
export function buildCriseCorrigeWorkbook(): XLSX.WorkBook {
  const ws: XLSX.WorkSheet = {};
  const headers = [
    'Ref_Article',
    'Designation',
    'Categorie',
    'Site',
    'Code_Postal',
    'Quantite',
    'Prix_Unitaire_HT',
    'Total_HT',
    'TVA_8_5',
    'Total_TTC',
  ];

  headers.forEach((h, c) => {
    ws[XLSX.utils.encode_cell({ r: 0, c })] = { t: 's', v: h };
  });

  CRISE_STOCK_DATASET.forEach((row, idx) => {
    const r = idx + 1;
    const excelRow = r + 1;
    const lineHt = Math.round(row.quantite * row.prixUnitaireHt * 100) / 100;
    const lineTva = Math.round(lineHt * CRISE_TVA_RATE * 100) / 100;
    const lineTtc = Math.round((lineHt + lineTva) * 100) / 100;

    ws[XLSX.utils.encode_cell({ r, c: 0 })] = { t: 's', v: row.ref };
    ws[XLSX.utils.encode_cell({ r, c: 1 })] = { t: 's', v: row.designation };
    ws[XLSX.utils.encode_cell({ r, c: 2 })] = { t: 's', v: row.categorie };
    ws[XLSX.utils.encode_cell({ r, c: 3 })] = { t: 's', v: row.site };
    ws[XLSX.utils.encode_cell({ r, c: 4 })] = { t: 's', v: row.codePostal, z: '@' };
    ws[XLSX.utils.encode_cell({ r, c: 5 })] = { t: 'n', v: row.quantite, z: '#,##0' };
    ws[XLSX.utils.encode_cell({ r, c: 6 })] = { t: 'n', v: row.prixUnitaireHt, z: '#,##0.00 "€"' };
    ws[XLSX.utils.encode_cell({ r, c: 7 })] = { t: 'n', f: `F${excelRow}*G${excelRow}`, v: lineHt, z: '#,##0.00 "€"' };
    ws[XLSX.utils.encode_cell({ r, c: 8 })] = { t: 'n', f: `H${excelRow}*0.085`, v: lineTva, z: '#,##0.00 "€"' };
    ws[XLSX.utils.encode_cell({ r, c: 9 })] = { t: 'n', f: `H${excelRow}+I${excelRow}`, v: lineTtc, z: '#,##0.00 "€"' };
  });

  const totals = computeCriseExpectedTotals();
  const totalRowIdx = CRISE_STOCK_DATASET.length + 1; // Row 44 (0-indexed 43)
  const lastDataRow = CRISE_STOCK_DATASET.length + 1; // 43

  ws[XLSX.utils.encode_cell({ r: totalRowIdx, c: 0 })] = { t: 's', v: 'TOTAL GÉNÉRAL KLF' };
  ws[XLSX.utils.encode_cell({ r: totalRowIdx, c: 7 })] = {
    t: 'n',
    f: `SUM(H2:H${lastDataRow})`,
    v: totals.totalHt,
    z: '#,##0.00 "€"',
  };
  ws[XLSX.utils.encode_cell({ r: totalRowIdx, c: 8 })] = {
    t: 'n',
    f: `SUM(I2:I${lastDataRow})`,
    v: totals.totalTva,
    z: '#,##0.00 "€"',
  };
  ws[XLSX.utils.encode_cell({ r: totalRowIdx, c: 9 })] = {
    t: 'n',
    f: `SUM(J2:J${lastDataRow})`,
    v: totals.totalTtc,
    z: '#,##0.00 "€"',
  };

  ws['!ref'] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: totalRowIdx, c: 9 },
  });
  ws['!cols'] = [
    { wch: 15 },
    { wch: 40 },
    { wch: 16 },
    { wch: 22 },
    { wch: 13 },
    { wch: 11 },
    { wch: 17 },
    { wch: 15 },
    { wch: 14 },
    { wch: 15 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Stock_Urgence_KLF');
  return wb;
}
