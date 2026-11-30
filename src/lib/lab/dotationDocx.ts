import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

function escXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function pText(text: string, opts: { bold?: boolean; sz?: number; style?: string } = {}): string {
  const bold = opts.bold ? '<w:b/>' : '';
  const sz = opts.sz ? `<w:sz w:val="${opts.sz * 2}"/><w:szCs w:val="${opts.sz * 2}"/>` : '';
  const rPr = bold || sz ? `<w:rPr>${bold}${sz}</w:rPr>` : '';
  const pPr = opts.style ? `<w:pPr><w:pStyle w:val="${opts.style}"/></w:pPr>` : '';
  if (!text) return `<w:p>${pPr}</w:p>`;
  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escXml(text)}</w:t></w:r></w:p>`;
}

function mergeField(fieldName: string, switchStr = ''): string {
  const instr = switchStr ? ` MERGEFIELD ${fieldName} ${switchStr} ` : ` MERGEFIELD ${fieldName} `;
  return `<w:fldSimple w:instr="${escXml(instr)}"><w:r><w:t>«${escXml(fieldName)}»</w:t></w:r></w:fldSimple>`;
}

function runText(text: string, bold = false): string {
  const rPr = bold ? '<w:rPr><w:b/></w:rPr>' : '';
  return `<w:r>${rPr}<w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`;
}

/**
 * Construit un vrai .docx natif Microsoft Word en réutilisant le squelette sain
 * (styles.xml, settings.xml, fontTable.xml, rels) de KLF_Notice_Zebra_v2_CORRIGEE_DSI.docx.
 */
function buildDocxFromBody(bodyInnerXml: string): Buffer {
  const templatePath = path.join(
    process.cwd(),
    'src',
    'data',
    'samples',
    'KLF_Notice_Zebra_v2_CORRIGEE_DSI.docx'
  );
  const templateBuf = fs.readFileSync(templatePath);
  const zip = XLSX.CFB.read(new Uint8Array(templateBuf), { type: 'array' });
  const docEntry = XLSX.CFB.find(zip, '/word/document.xml');
  if (!docEntry || !docEntry.content) {
    throw new Error('Modèle de base DOCX introuvable.');
  }

  const origXml = new TextDecoder().decode(new Uint8Array(docEntry.content));
  const bodyStart = origXml.indexOf('<w:body>') + '<w:body>'.length;
  const sectStart = origXml.indexOf('<w:sectPr');
  const newDocXml = `${origXml.slice(0, bodyStart)}${bodyInnerXml}${origXml.slice(sectStart)}`;

  const outZip = XLSX.CFB.utils.cfb_new();
  for (let i = 0; i < zip.FullPaths.length; i++) {
    const fullPath = zip.FullPaths[i];
    if (!fullPath || fullPath.endsWith('/') || fullPath.includes('\x01')) continue;
    const relPath = fullPath.replace(/^Root Entry\//, '');
    const fileObj = zip.FileIndex[i];
    if (!fileObj || !fileObj.content) continue;
    if (relPath === 'word/document.xml') {
      XLSX.CFB.utils.cfb_add(outZip, '/' + relPath, Buffer.from(newDocXml, 'utf8'));
    } else {
      XLSX.CFB.utils.cfb_add(outZip, '/' + relPath, Buffer.from(fileObj.content));
    }
  }

  return Buffer.from(XLSX.CFB.write(outZip, { type: 'buffer', fileType: 'zip' }) as Uint8Array);
}

/**
 * Modèle Word BRUT : contient volontairement un saut de paragraphe parasite (¶)
 * et des espaces superflus dans le bloc adresse, ainsi qu'un champ Date_Remise sans commutateur.
 */
export function buildDotationBrutDocxBuffer(): Buffer {
  const body = [
    pText('KARUKERA LOGISTIQUE & FRET — DIRECTION DES SYSTÈMES D’INFORMATION', { bold: true, sz: 11 }),
    pText('Fiche individuelle de dotation matériel & charte informatique', { style: 'Heading1' }),
    pText(''),
    // Défaut volontaire 1 : Civilite isolée avec espaces parasites + ¶ en trop avant Prenom/Nom
    `<w:p>${mergeField('Civilite')}${runText('     ')}</w:p>`,
    `<w:p>${runText('   ')}${mergeField('Prenom')}${runText('   ')}${mergeField('Nom')}</w:p>`,
    `<w:p>${mergeField('Adresse')}</w:p>`,
    `<w:p>${mergeField('Code_Postal')}${runText(' ')}${mergeField('Ville')}</w:p>`,
    pText(''),
    `<w:p>${runText('Objet : Remise d’équipement professionnel — Site de ')}${mergeField('Site')}</w:p>`,
    pText(''),
    `<w:p>${runText('Équipement attribué : ')}${mergeField('Type_Materiel')}${runText(' (N° de série : ')}${mergeField('Numero_Serie')}${runText(')')}</w:p>`,
    // Défaut volontaire 2 : Date_Remise sans commutateur \@ "dd/MM/yyyy"
    `<w:p>${runText('Date de remise officielle : ')}${mergeField('Date_Remise')}</w:p>`,
    pText(''),
    pText('Consigne de sécurité matériel :', { bold: true }),
    pText('[EFFACER CETTE LIGNE ET INSÉRER ICI LA RÈGLE CONDITIONNELLE : Tablette Zebra vs PC Portable]'),
    pText(''),
    pText('Rappel confidentialité DSI : ce document comporte votre code PIN de premier déverrouillage (impression sécurisée sur le copieur réseau DSI).'),
  ].join('');

  return buildDocxFromBody(body);
}

/**
 * Modèle Word CORRIGÉ (référence Formateur DSI).
 */
export function buildDotationCorrigeDocxBuffer(): Buffer {
  const ifField = `<w:fldSimple w:instr=" IF &quot;«Type_Materiel»&quot; = &quot;Tablette Zebra&quot; &quot;Restitution obligatoire sur le socle de charge du Quai n°3 en fin de poste.&quot; &quot;Transport obligatoire en sacoche fermée et verrouillage de session (Win + L) dès que vous quittez le poste.&quot; "><w:r><w:t>Consigne dynamique selon matériel</w:t></w:r></w:fldSimple>`;

  const body = [
    pText('KARUKERA LOGISTIQUE & FRET — DIRECTION DES SYSTÈMES D’INFORMATION', { bold: true, sz: 11 }),
    pText('Fiche individuelle de dotation matériel & charte informatique', { style: 'Heading1' }),
    pText(''),
    `<w:p>${mergeField('Civilite')}${runText(' ')}${mergeField('Prenom')}${runText(' ')}${mergeField('Nom')}</w:p>`,
    `<w:p>${mergeField('Adresse')}</w:p>`,
    `<w:p>${mergeField('Code_Postal')}${runText(' ')}${mergeField('Ville')}</w:p>`,
    pText(''),
    `<w:p>${runText('Objet : Remise d’équipement professionnel — Site de ')}${mergeField('Site')}</w:p>`,
    pText(''),
    `<w:p>${runText('Équipement attribué : ')}${mergeField('Type_Materiel')}${runText(' (N° de série : ')}${mergeField('Numero_Serie')}${runText(')')}</w:p>`,
    `<w:p>${runText('Date de remise officielle : ')}${mergeField('Date_Remise', '\\@ "dd/MM/yyyy"')}</w:p>`,
    pText(''),
    pText('Consigne de sécurité matériel :', { bold: true }),
    `<w:p>${ifField}</w:p>`,
    pText(''),
    pText('Rappel confidentialité DSI : ce document comporte votre code PIN de premier déverrouillage (impression sécurisée sur le copieur réseau DSI).'),
  ].join('');

  return buildDocxFromBody(body);
}
