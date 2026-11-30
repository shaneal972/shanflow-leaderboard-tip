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
 * Extrait uniquement le texte affiché (<w:t>) d'un paragraphe XML Word,
 * en ignorant les balises <w:instrText> qui contiennent naturellement des espaces multiples.
 */
function extractVisibleText(paragraphXml: string): string {
  const parts: string[] = [];
  const regex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(paragraphXml)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join('');
}

/**
 * Reconstruit toutes les instructions de champs Word d'un paragraphe,
 * qu'elles soient stockées en <w:fldSimple w:instr="..."/> ou fragmentées
 * en plusieurs balises <w:instrText> par Microsoft Word après sauvegarde.
 */
function extractFieldInstructions(xmlChunk: string): string {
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
 * Audit Client-Side de l'Acte 1 (.xlsx) pour le TP Publipostage DSI Dotation (tp-bur-04-dsi-dotation).
 * Vérifie les 3 jalons Excel : d1_supprespace, d2_civilites_cp, d3_zero_ligne_vide.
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

    if (civ !== 'M.' && civ !== 'Mme') {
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
          : `${leadingTrailingSpaces} ligne(s) contiennent encore des espaces en trop dans Nom/Prénom (utilisez =SUPPRESPACE puis Collage spécial > Valeurs).`,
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
          : `${emptyRows} ligne(s) vide(s) détectée(s) ou base incomplète (${validDataRows}/85 agents — ne supprimez pas les lignes Fort-de-France dans Excel).`,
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
 * Audit Client-Side de l'Acte 2 (.docx) pour le TP Publipostage DSI Dotation.
 * Compatible avec les champs simples (<w:fldSimple>) ET complexes fragmentés (<w:fldChar> + <w:instrText>)
 * générés par Microsoft Word Windows/Mac après sauvegarde.
 */
export async function auditDotationDocx(
  fileBuffer: ArrayBuffer,
  fileName: string,
  fileSize: number
): Promise<LabAuditSummary> {
  if (fileBuffer.byteLength > 10 * 1024 * 1024 || fileSize > 10 * 1024 * 1024) {
    throw new Error('Le fichier Word dépasse la limite maximale autorisée de 10 Mo.');
  }

  const cfb = XLSX.CFB.read(new Uint8Array(fileBuffer), { type: 'array' });
  const docEntry = XLSX.CFB.find(cfb, '/word/document.xml') || XLSX.CFB.find(cfb, 'word/document.xml');
  if (!docEntry || !docEntry.content) {
    throw new Error('Document .docx invalide (word/document.xml introuvable).');
  }

  const xml = new TextDecoder().decode(new Uint8Array(docEntry.content));
  const paragraphs = xml.match(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g) || [];

  // Jalon 4 : Bloc adresse assaini (Civilite, Prenom et Nom dans le même paragraphe, zéro espace multiple dans <w:t>)
  let hasCleanAddressLine = false;
  for (const p of paragraphs) {
    const instr = extractFieldInstructions(p);
    const visible = extractVisibleText(p);
    const combined = `${instr} ${visible}`;
    if (/Civilite/i.test(combined) && /Prenom/i.test(combined) && /Nom/i.test(combined)) {
      if (!/\s{3,}/.test(visible)) {
        hasCleanAddressLine = true;
        break;
      }
    }
  }

  // Reconstitution globale des instructions de champs (gère la fragmentation <w:instrText> de Microsoft Word)
  const allInstructions = paragraphs.map((p) => extractFieldInstructions(p)).join('\n');
  const allVisible = paragraphs.map((p) => extractVisibleText(p)).join('\n');

  // Jalon 5 : Commutateur de date français \@ "dd/MM/yyyy" ou \@ "jj/MM/aaaa"
  const hasFrenchDateSwitch =
    /\\@\s*"?\s*(?:dd|jj)\s*\/\s*MM\s*\/\s*(?:yyyy|aaaa|yy|aa)\s*"?/i.test(allInstructions);

  // Jalon 6 : Règle conditionnelle IF sur Tablette Zebra (instructions reconstituées ou texte conditionnel)
  const hasIfRule =
    /\bIF\b[\s\S]{0,250}Tablette\s*Zebra/i.test(allInstructions) ||
    (/Restitution obligatoire sur le socle/i.test(allVisible) &&
      !/\[EFFACER CETTE LIGNE/i.test(allVisible));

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
      status: hasFrenchDateSwitch ? 'valide' : 'non_conforme',
      message: hasFrenchDateSwitch
        ? 'Commutateur de date français (\\@ "dd/MM/yyyy") détecté sur le champ Date_Remise.'
        : 'Commutateur de date français absent du champ Date_Remise (appuyez sur Alt + F9 pour ajouter \\@ "dd/MM/yyyy").',
    },
    {
      milestoneId: 'd6_regle_si',
      status: hasIfRule ? 'valide' : 'non_conforme',
      message: hasIfRule
        ? 'Règle conditionnelle Si... Alors... Sinon (Tablette Zebra vs PC Portable) détectée.'
        : 'Règle conditionnelle Si... Alors... Sinon absente (effacez le texte entre crochets puis Publipostage > Règles).',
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
 * Fusionne les audits Excel (3 jalons) et Word (3 jalons) en un bilan global sur 6 jalons.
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
    fileName: fileNames || 'Dotation DSI (.xlsx + .docx)',
    fileSize: (excelAudit?.fileSize || 0) + (docxAudit?.fileSize || 0),
    validCount,
    milestonesCount: total,
    scorePct: Math.round((validCount / total) * 100),
    isFullyValid: validCount === total,
    details,
  };
}
