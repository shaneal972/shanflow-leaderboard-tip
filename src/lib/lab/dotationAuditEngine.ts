import * as XLSX from 'xlsx';
import type { LabAuditDetail, LabAuditSummary } from '@/types/tip';

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/[«»“”„]/g, '"');
}

/**
 * Extrait uniquement le texte affiché (<w:t>) d'un paragraphe XML Word.
 */
function extractWordVisibleText(paragraphXml: string): string {
  const parts: string[] = [];
  const regex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(paragraphXml)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join('');
}

/**
 * Reconstruit toutes les instructions de champs Word (<w:fldSimple> et <w:instrText>).
 */
function extractWordFieldInstructions(xmlChunk: string): string {
  const parts: string[] = [];
  const simpleRegex = /w:instr="([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = simpleRegex.exec(xmlChunk)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  const complexRegex = /<w:instrText(?:\s[^>]*)?>([\s\S]*?)<\/w:instrText>/g;
  while ((m = complexRegex.exec(xmlChunk)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join('');
}

/**
 * Extrait le texte lisible d'un paragraphe ODT (<text:p>) en convertissant <text:s text:c="N"/> en espaces.
 */
function extractOdtVisibleText(paragraphXml: string): string {
  const withSpaces = paragraphXml
    .replace(/<text:s\s+text:c="(\d+)"\s*\/>/g, (_, n) => ' '.repeat(Number(n) || 1))
    .replace(/<text:s\s*\/>/g, ' ');
  return decodeXmlEntities(withSpaces.replace(/<[^>]+>/g, ''));
}

/**
 * Audit Client-Side de l'Acte 1 (.xlsx ou .ods LibreOffice Calc) pour le TP Publipostage DSI Dotation.
 * Vérifie les 3 jalons tableur : d1_supprespace, d2_civilites_cp, d3_zero_ligne_vide.
 */
export async function auditDotationExcel(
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
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  let leadingTrailingSpaces = 0;
  let badCivilites = 0;
  let badPostalCodes = 0;
  let emptyRows = 0;
  let validDataRows = 0;

  rows.forEach((row) => {
    const nom = String(row['Nom'] ?? '');
    const prenom = String(row['Prenom'] ?? '');
    const civ = String(row['Civilite'] ?? '').trim();
    const cp = String(row['Code_Postal'] ?? '').trim();

    if (!nom.trim() && !prenom.trim() && !civ) {
      emptyRows++;
      return;
    }

    validDataRows++;

    if (nom !== nom.trim() || prenom !== prenom.trim() || /\s{2,}/.test(nom) || /\s{2,}/.test(prenom)) {
      leadingTrailingSpaces++;
    }

    if (civ !== 'M.' && civ !== 'Mme' && civ !== 'Mme.') {
      badCivilites++;
    }

    if (!/^\d{5}$/.test(cp)) {
      badPostalCodes++;
    }
  });

  const details: LabAuditDetail[] = [
    {
      milestoneId: 'd1_supprespace',
      status: validDataRows >= 80 && leadingTrailingSpaces === 0 ? 'valide' : 'non_conforme',
      message:
        leadingTrailingSpaces === 0 && validDataRows >= 80
          ? `Parfait : aucun espace parasite détecté sur les ${validDataRows} agents.`
          : `${leadingTrailingSpaces} ligne(s) contiennent encore des espaces en trop dans Nom/Prénom (=SUPPRESPACE puis Ctrl+Maj+V Texte).`,
    },
    {
      milestoneId: 'd2_civilites_cp',
      status: validDataRows >= 80 && badCivilites === 0 && badPostalCodes === 0 ? 'valide' : 'non_conforme',
      message:
        badCivilites === 0 && badPostalCodes === 0
          ? 'Civilités normalisées (M. / Mme) et 100 % des codes postaux sur 5 chiffres (06000 préservé).'
          : `Anomalies restantes : ${badCivilites} civilité(s) non normalisée(s) (colonne A) et ${badPostalCodes} code(s) postal(aux) sans 5 chiffres (format 00000).`,
    },
    {
      milestoneId: 'd3_zero_ligne_vide',
      status: validDataRows >= 85 && emptyRows === 0 ? 'valide' : 'non_conforme',
      message:
        emptyRows === 0 && validDataRows >= 85
          ? `Base continue de ${validDataRows} agents prête pour le publipostage (0 ligne vide).`
          : `${emptyRows} ligne(s) vide(s) détectée(s) ou base incomplète (${validDataRows}/85 agents — supprimez uniquement les 2 lignes vides).`,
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
 * Audit Client-Side de l'Acte 2 (.odt LibreOffice Writer OU .docx).
 * Vérifie les 3 jalons document : d4_bloc_adresse, d5_date_fr, d6_regle_si.
 */
export async function auditDotationDocx(
  fileBuffer: ArrayBuffer,
  fileName: string,
  fileSize: number
): Promise<LabAuditSummary> {
  if (fileBuffer.byteLength > 10 * 1024 * 1024 || fileSize > 10 * 1024 * 1024) {
    throw new Error('Le document dépasse la limite maximale autorisée de 10 Mo.');
  }

  const cfb = XLSX.CFB.read(new Uint8Array(fileBuffer), { type: 'array' });
  const odtEntry = XLSX.CFB.find(cfb, '/content.xml') || XLSX.CFB.find(cfb, 'content.xml');
  const docxEntry = XLSX.CFB.find(cfb, '/word/document.xml') || XLSX.CFB.find(cfb, 'word/document.xml');

  if (!odtEntry?.content && !docxEntry?.content) {
    throw new Error('Document invalide : déposez un fichier .odt (LibreOffice Writer) ou .docx.');
  }

  let hasCleanAddressLine = false;
  let hasFrenchDate = false;
  let hasConditionalRule = false;

  if (odtEntry?.content) {
    // --- PARSEUR LIBREOFFICE WRITER (.odt -> content.xml) ---
    const xml = new TextDecoder().decode(new Uint8Array(odtEntry.content));
    const paragraphs = xml.match(/<text:p(?:\s[^>]*)?>[\s\S]*?<\/text:p>/g) || [];

    for (const p of paragraphs) {
      const visible = extractOdtVisibleText(p);
      const combined = `${p} ${visible}`;
      if (/Civilite/i.test(combined) && /Prenom/i.test(combined) && /Nom/i.test(combined)) {
        if (!/\s{3,}/.test(visible)) {
          hasCleanAddressLine = true;
          break;
        }
      }
    }

    const allVisible = paragraphs.map((p) => extractOdtVisibleText(p)).join('\n');
    const placeholderRemoved = !/\[EFFACER CETTE LIGNE/i.test(allVisible);

    // Jalon 5 ODT : champ Date_FR, ou Date_Remise lié en base (database-display), ou date JJ/MM/AAAA dans le doc
    hasFrenchDate =
      /Date_FR/i.test(xml) ||
      /text:database-display[^>]*text:column-name="Date_Remise"/i.test(xml) ||
      /text:database-display[^>]*text:column-name="Date_FR"/i.test(xml) ||
      /\\@\s*"?\s*(?:dd|jj)\s*\/\s*MM\s*\/\s*(?:yyyy|aaaa)/i.test(decodeXmlEntities(xml)) ||
      /\b(?:1[3-9]|2[0-8])\/12\/2026\b/.test(allVisible);

    // Jalon 6 ODT : Texte conditionnel Writer, OU champ Consigne_Securite issu de Calc (=SI), OU texte de consigne sans placeholder
    hasConditionalRule =
      (/text:conditional-text/i.test(xml) && /Tablette\s*Zebra/i.test(decodeXmlEntities(xml))) ||
      (/Consigne_Securite/i.test(xml) && placeholderRemoved) ||
      (placeholderRemoved &&
        (/Restitution obligatoire sur le socle/i.test(allVisible) ||
          /sacoche ferm/i.test(allVisible)));
  } else if (docxEntry?.content) {
    // --- PARSEUR DOCX (Word ou LibreOffice exporté en .docx) ---
    const xml = new TextDecoder().decode(new Uint8Array(docxEntry.content));
    const paragraphs = xml.match(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g) || [];

    for (const p of paragraphs) {
      const instr = extractWordFieldInstructions(p);
      const visible = extractWordVisibleText(p);
      const combined = `${instr} ${visible}`;
      if (/Civilite/i.test(combined) && /Prenom/i.test(combined) && /Nom/i.test(combined)) {
        if (!/\s{3,}/.test(visible)) {
          hasCleanAddressLine = true;
          break;
        }
      }
    }

    const allInstructions = paragraphs.map((p) => extractWordFieldInstructions(p)).join('\n');
    const allVisible = paragraphs.map((p) => extractWordVisibleText(p)).join('\n');
    const placeholderRemoved = !/\[EFFACER CETTE LIGNE/i.test(allVisible);

    hasFrenchDate =
      /\\@\s*"?\s*(?:dd|jj)\s*\/\s*MM\s*\/\s*(?:yyyy|aaaa|yy|aa)\s*"?/i.test(allInstructions) ||
      /Date_FR/i.test(allInstructions) ||
      /Date_FR/i.test(allVisible) ||
      /\b(?:1[3-9]|2[0-8])\/12\/2026\b/.test(allVisible);

    hasConditionalRule =
      /\bIF\b[\s\S]{0,250}Tablette\s*Zebra/i.test(allInstructions) ||
      (/Consigne_Securite/i.test(`${allInstructions} ${allVisible}`) && placeholderRemoved) ||
      (placeholderRemoved &&
        (/Restitution obligatoire sur le socle/i.test(allVisible) ||
          /sacoche ferm/i.test(allVisible)));
  }

  const details: LabAuditDetail[] = [
    {
      milestoneId: 'd4_bloc_adresse',
      status: hasCleanAddressLine ? 'valide' : 'non_conforme',
      message: hasCleanAddressLine
        ? 'Bloc adresse assaini : Civilité, Prénom et Nom alignés sur la même ligne sans espace parasite.'
        : 'Civilité et Prénom/Nom sont encore séparés par un saut de paragraphe (¶) ou contiennent trop d’espaces.',
    },
    {
      milestoneId: 'd5_date_fr',
      status: hasFrenchDate ? 'valide' : 'non_conforme',
      message: hasFrenchDate
        ? 'Champ date au format français (Date_FR ou liaison Date_Remise JJ/MM/AAAA) validé.'
        : 'Date française non détectée : liez la source Calc (Ctrl+Maj+F4) et glissez Date_FR (ou Date_Remise formatée JJ/MM/AAAA).',
    },
    {
      milestoneId: 'd6_regle_si',
      status: hasConditionalRule ? 'valide' : 'non_conforme',
      message: hasConditionalRule
        ? 'Consigne conditionnelle matériel (Tablette Zebra vs PC Portable) validée.'
        : 'Consigne conditionnelle absente : effacez [EFFACER CETTE LIGNE...] puis insérez le champ Consigne_Securite (ou Texte conditionnel).',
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
 * Fusionne les audits Tableur (3 jalons) et Writer/Word (3 jalons) en un bilan global sur 6 jalons.
 */
export function mergeDotationAudits(
  excelAudit: LabAuditSummary | null,
  docxAudit: LabAuditSummary | null
): LabAuditSummary {
  const details: LabAuditDetail[] = [
    ...(excelAudit?.details || []),
    ...(docxAudit?.details || []),
  ];
  const validCount = details.filter((d) => d.status === 'valide').length;
  const total = 6;
  const fileNames = [excelAudit?.fileName, docxAudit?.fileName].filter(Boolean).join(' + ');

  return {
    timestamp: new Date().toISOString(),
    fileName: fileNames || 'Dotation DSI (Calc + Writer)',
    fileSize: (excelAudit?.fileSize || 0) + (docxAudit?.fileSize || 0),
    validCount,
    milestonesCount: total,
    scorePct: Math.round((validCount / total) * 100),
    isFullyValid: validCount === total,
    details,
  };
}
