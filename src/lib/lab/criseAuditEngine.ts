import * as XLSX from 'xlsx';
import type { LabAuditDetail, LabAuditSummary } from '@/types/tip';
import { computeCriseExpectedTotals, CRISE_FORENSIC_TOKEN } from './criseCsvDataset';

const MOJIBAKE_REGEX = /Ã©|Ã¨|Ãª|Ã¢|Ã§|Ã‰|Ã´|Ã®|Ã»|Ã |\u00C3\u00A0|â‚¬|\uFFFD/;

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function extractOdtText(xml: string): string {
  return decodeXmlEntities(
    xml
      .replace(/<text:s\s+text:c="(\d+)"\s*\/>/g, (_, n) => ' '.repeat(Number(n) || 1))
      .replace(/<text:s\s*\/>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

function extractWordText(xml: string): string {
  const parts: string[] = [];
  const regex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(xml)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join(' ');
}

function normalizeFormula(f: string): string {
  return f
    .toUpperCase()
    .replace(/^OF:=/, '')
    .replace(/[\[\].$\s]/g, '');
}

/**
 * Audit Client-Side de l'Acte 1 (.ods / .xlsx LibreOffice Calc) pour le TP Gestion de crise documentaire.
 * Vérifie les 3 jalons tableur : c1_encodage_colonnes, c2_nombres_ht_tva, c3_synthese_impression.
 */
export async function auditCriseCalc(
  fileBuffer: ArrayBuffer,
  fileName: string,
  fileSize: number
): Promise<LabAuditSummary> {
  if (fileBuffer.byteLength > 10 * 1024 * 1024 || fileSize > 10 * 1024 * 1024) {
    throw new Error('Le fichier dépasse la limite maximale autorisée de 10 Mo.');
  }

  const workbook = XLSX.read(fileBuffer, {
    type: 'array',
    cellFormula: true,
    cellNF: true,
  });

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('Le classeur ne contient aucune feuille de calcul.');
  }

  const sheet = workbook.Sheets[sheetName];
  const ref = sheet['!ref'];
  if (!ref) {
    throw new Error('La feuille de calcul est vide.');
  }

  const range = XLSX.utils.decode_range(ref);
  const totals = computeCriseExpectedTotals();

  let mojibakeCells = 0;
  let accentedFrenchCells = 0;
  let errorCells = 0;
  let numericPrices = 0;
  let validPostalCount = 0;
  let badPostalCount = 0;
  let zeroSixPostalCount = 0;
  let dataRowsCount = 0;
  let formulaMultiplyCount = 0;
  let formulaTvaCount = 0;
  let formulaTtcCount = 0;
  let sumFormulaCount = 0;
  let foundExpectedHt = false;
  let foundExpectedTtc = false;

  const ERROR_PATTERN = /^#(VALUE!|VALEUR!|REF!|NAME\?|NOM\?|N\/A|DIV\/0!|NUM!)|^Err:/i;

  for (let r = range.s.r; r <= range.e.r; r++) {
    const firstCell = sheet[XLSX.utils.encode_cell({ r, c: 0 })];
    const firstVal = firstCell ? String(firstCell.w ?? firstCell.v ?? '').trim() : '';
    const isArticleRow = /^KLF-STK-\d{3}$/i.test(firstVal);
    if (isArticleRow) {
      dataRowsCount++;

      // Colonne E (index 4) : Code_Postal
      const cpCell = sheet[XLSX.utils.encode_cell({ r, c: 4 })];
      const cpFormatted = cpCell ? String(cpCell.w ?? cpCell.v ?? '').trim() : '';
      if (/^\d{5}$/.test(cpFormatted)) {
        validPostalCount++;
        if (cpFormatted === '06000') zeroSixPostalCount++;
      } else {
        badPostalCount++;
      }

      // Colonne G (index 6) : Prix_Unitaire_HT
      const priceCell = sheet[XLSX.utils.encode_cell({ r, c: 6 })];
      if (priceCell && typeof priceCell.v === 'number' && !Number.isNaN(priceCell.v) && priceCell.v > 0) {
        numericPrices++;
      }
    }

    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })];
      if (!cell) continue;

      const textVal = String(cell.w ?? cell.v ?? '');
      if (MOJIBAKE_REGEX.test(textVal)) {
        mojibakeCells++;
      }
      if (/[éèêàâçÉÈÊÂÇôîû]/.test(textVal)) {
        accentedFrenchCells++;
      }
      if (cell.t === 'e' || ERROR_PATTERN.test(textVal.trim())) {
        errorCells++;
      }

      if (typeof cell.v === 'number' && !Number.isNaN(cell.v)) {
        if (Math.abs(cell.v - totals.totalHt) <= 1.5) foundExpectedHt = true;
        if (Math.abs(cell.v - totals.totalTtc) <= 1.5) foundExpectedTtc = true;
      }

      if (cell.f) {
        const nf = normalizeFormula(cell.f);
        if (nf.includes('SUM(') || nf.includes('SOMME(')) {
          sumFormulaCount++;
        } else if (isArticleRow) {
          if (nf.includes('*0.085') || nf.includes('*0,085') || nf.includes('*8.5%') || nf.includes('*8,5%') || (c >= 8 && nf.includes('*'))) {
            formulaTvaCount++;
          }
          if (nf.includes('*')) {
            formulaMultiplyCount++;
          }
          if (nf.includes('+') || nf.includes('1.085') || nf.includes('1,085')) {
            formulaTtcCount++;
          }
        }
      }
    }
  }

  const c1Ok =
    dataRowsCount >= 40 &&
    mojibakeCells === 0 &&
    accentedFrenchCells >= 10 &&
    badPostalCount === 0 &&
    zeroSixPostalCount >= 4;

  const c2Ok =
    numericPrices >= 40 &&
    formulaMultiplyCount >= 40 &&
    formulaTvaCount >= 35 &&
    formulaTtcCount >= 35 &&
    errorCells === 0;

  const c3Ok =
    sumFormulaCount >= 2 &&
    (foundExpectedHt || foundExpectedTtc) &&
    errorCells === 0;

  const details: LabAuditDetail[] = [
    {
      milestoneId: 'c1_encodage_colonnes',
      status: c1Ok ? 'valide' : 'non_conforme',
      message: c1Ok
        ? `Import UTF-8 parfait : ${dataRowsCount} articles séparés en colonnes, 0 accent cassé et ${zeroSixPostalCount}/4 codes 06000 préservés.`
        : `Import CSV incomplet : ${dataRowsCount}/42 articles détectés, ${mojibakeCells} cellule(s) avec accents cassés (Ã©/Ã¨), ${badPostalCount} code(s) postal(aux) sans 5 chiffres (${zeroSixPostalCount}/4 codes 06000). Réimportez en UTF-8, séparateur Virgule et colonne Code_Postal en Texte.`,
    },
    {
      milestoneId: 'c2_nombres_ht_tva',
      status: c2Ok ? 'valide' : 'non_conforme',
      message: c2Ok
        ? `Calculs Antilles validés : ${numericPrices} prix numériques, formules Total HT, TVA 8,5 % et Total TTC actives sans erreur.`
        : `Calculs HT/TVA/TTC incomplets : ${numericPrices}/42 prix reconnus en nombres (col. G), ${formulaMultiplyCount} formule(s) de multiplication, ${formulaTvaCount} formule(s) TVA 8,5 %, ${formulaTtcCount} formule(s) TTC, ${errorCells} erreur(s) (#VALEUR!). Importez Prix_Unitaire_HT en « Anglais (US) » ou remplacez . par ,.`,
    },
    {
      milestoneId: 'c3_synthese_impression',
      status: c3Ok ? 'valide' : 'non_conforme',
      message: c3Ok
        ? `Synthèse validée : ${sumFormulaCount} formules SOMME actives (Total HT ${totals.totalHt.toFixed(2)} € / TTC ${totals.totalTtc.toFixed(2)} €) et 0 erreur.`
        : `Synthèse incomplète : ${sumFormulaCount} formule(s) SOMME trouvée(s) (minimum 2 attendues sur HT, TVA, TTC), total attendu (${foundExpectedHt || foundExpectedTtc ? 'conforme' : 'non détecté'}), ${errorCells} erreur(s) dans le classeur.`,
    },
  ];

  const validCount = details.filter((d) => d.status === 'valide').length;
  return {
    timestamp: new Date().toISOString(),
    fileName,
    fileSize,
    validCount,
    milestonesCount: 3,
    scorePct: Math.round((validCount / 3) * 100),
    isFullyValid: validCount === 3,
    details,
  };
}

/**
 * Audit Client-Side de l'Acte 2 (.odt LibreOffice Writer ou .docx) pour le TP Gestion de crise documentaire.
 * Vérifie les 3 jalons document : c4_nettoyage_accents, c5_forensic_zip_code, c6_structure_prevention.
 */
export async function auditCriseDocument(
  fileBuffer: ArrayBuffer,
  fileName: string,
  fileSize: number
): Promise<LabAuditSummary> {
  if (fileBuffer.byteLength > 10 * 1024 * 1024 || fileSize > 10 * 1024 * 1024) {
    throw new Error('Le document dépasse la limite maximale autorisée de 10 Mo.');
  }

  const zip = XLSX.CFB.read(new Uint8Array(fileBuffer), { type: 'array' });
  const isOdt = fileName.toLowerCase().endsWith('.odt') || Boolean(XLSX.CFB.find(zip, '/content.xml'));
  const entry = isOdt ? XLSX.CFB.find(zip, '/content.xml') : XLSX.CFB.find(zip, '/word/document.xml');

  if (!entry || !entry.content) {
    throw new Error(
      isOdt
        ? 'Archive .odt invalide : content.xml introuvable.'
        : 'Archive .docx invalide : word/document.xml introuvable.'
    );
  }

  const xml = new TextDecoder('utf-8').decode(new Uint8Array(entry.content));
  const plainText = isOdt ? extractOdtText(xml) : extractWordText(xml);
  const compactText = plainText.replace(/\s+/g, ' ').trim();

  // Jalon 4 : Nettoyage mojibake + balises [RECUP_AUTO_CRASH]
  const hasMojibake = MOJIBAKE_REGEX.test(compactText);
  const hasCrashTag = /\[RECUP_AUTO_CRASH\]/i.test(compactText);
  const c4Ok = !hasMojibake && !hasCrashTag && compactText.length >= 180;

  // Jalon 5 : Défi 1 — Code forensique extrait de l'archive ZIP
  const hasForensicCode = compactText.toUpperCase().includes(CRISE_FORENSIC_TOKEN);
  const hasForensicPlaceholder = /COLLER ICI LE CODE FORENSIQUE/i.test(compactText);
  const c5Ok = hasForensicCode && !hasForensicPlaceholder;

  // Jalon 6 : Défi 2 — Vrais styles de titres + synthèse chiffrée du CSV + procédure récupération auto
  const headingMatches = isOdt
    ? xml.match(/<text:h\b/g) || []
    : xml.match(/w:pStyle\s+w:val="(?:Heading[1-3]|Titre[1-3]|Title)"/gi) || [];
  const hasHeadings = headingMatches.length >= 2;

  const totals = computeCriseExpectedTotals();
  const htInt = String(Math.floor(totals.totalHt));
  const ttcInt = String(Math.floor(totals.totalTtc));
  const digitsOnly = compactText.replace(/[\s\u00A0\u202F.,]/g, '');
  const hasFinancialSummary =
    (digitsOnly.includes(htInt) || digitsOnly.includes(ttcInt)) &&
    !/INSÉRER LE TOTAL/i.test(compactText);

  const hasPreventionProcedure =
    /(r[ée]cup[ée]ration|sauvegarde|enregistrement|auto)/i.test(compactText) &&
    /(option|minute|outil|pdf|cloud|nas|copie)/i.test(compactText) &&
    !/COMPLÉTER LA PROCÉDURE/i.test(compactText);

  const c6Ok = hasHeadings && hasFinancialSummary && hasPreventionProcedure;

  const missingC6: string[] = [];
  if (!hasHeadings) missingC6.push('au moins 2 titres en style Titre 1 / Titre 2');
  if (!hasFinancialSummary) missingC6.push('le Total HT / TTC issu du CSV réparé');
  if (!hasPreventionProcedure) missingC6.push('la procédure de récupération automatique LibreOffice (menu Outils > Options)');

  const details: LabAuditDetail[] = [
    {
      milestoneId: 'c4_nettoyage_accents',
      status: c4Ok ? 'valide' : 'non_conforme',
      message: c4Ok
        ? 'Rapport assaini : zéro caractère cassé (Ã©/Ã¨/â‚¬) et toutes les balises [RECUP_AUTO_CRASH] supprimées.'
        : `Nettoyage incomplet : ${hasMojibake ? 'caractères cassés encore présents (utilisez Ctrl + H pour remplacer Ã©, Ã¨, Ã , Ã´, â‚¬)' : 'accents OK'}, ${hasCrashTag ? 'balises [RECUP_AUTO_CRASH] encore présentes' : 'balises supprimées'}.`,
    },
    {
      milestoneId: 'c5_forensic_zip_code',
      status: c5Ok ? 'valide' : 'non_conforme',
      message: c5Ok
        ? `Code forensique ${CRISE_FORENSIC_TOKEN} vérifié : extraction interne de l'archive .odt/.zip réussie.`
        : 'Code forensique non trouvé dans le rapport : faites une copie du .odt brut, renommez la copie en .zip, ouvrez Sauvetage_DSI/preuve_sauvetage.txt et collez le code dans la section 2.',
    },
    {
      milestoneId: 'c6_structure_prevention',
      status: c6Ok ? 'valide' : 'non_conforme',
      message: c6Ok
        ? `Rapport conforme DSI : ${headingMatches.length} styles de titres, bilan chiffré reporté et procédure de récupération automatique documentée.`
        : `Éléments manquants dans le rapport : ${missingC6.join(' ; ')}.`,
    },
  ];

  const validCount = details.filter((d) => d.status === 'valide').length;
  return {
    timestamp: new Date().toISOString(),
    fileName,
    fileSize,
    validCount,
    milestonesCount: 3,
    scorePct: Math.round((validCount / 3) * 100),
    isFullyValid: validCount === 3,
    details,
  };
}

export function mergeCriseAudits(
  calcAudit: LabAuditSummary | null,
  docAudit: LabAuditSummary | null
): LabAuditSummary | null {
  if (!calcAudit && !docAudit) return null;

  const details: LabAuditDetail[] = [
    ...(calcAudit?.details || []),
    ...(docAudit?.details || []),
  ];
  const validCount = details.filter((d) => d.status === 'valide').length;
  const totalMilestones = 6;
  const names = [calcAudit?.fileName, docAudit?.fileName].filter(Boolean).join(' + ');

  return {
    timestamp: new Date().toISOString(),
    fileName: names || 'Dépôt partiel',
    fileSize: (calcAudit?.fileSize || 0) + (docAudit?.fileSize || 0),
    validCount,
    milestonesCount: totalMilestones,
    scorePct: Math.round((validCount / totalMilestones) * 100),
    isFullyValid: validCount === totalMilestones,
    details,
  };
}
