import { computeCriseExpectedTotals, CRISE_FORENSIC_TOKEN } from './criseCsvDataset';

interface ZipEntry {
  name: string;
  data: Buffer;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Construit une archive ZIP standard (méthode STORE = 0) strictement conforme ODF 1.3 :
 * l'entrée `mimetype` est toujours placée en premier et non compressée.
 */
function buildStoreZip(entries: ZipEntry[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const data = entry.data;
    const crc = crc32(data);
    const size = data.length;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(0, 8); // STORE (no compression)
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5b8f, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(size, 18);
    localHeader.writeUInt32LE(size, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(0, 10); // STORE
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5b8f, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(size, 20);
    centralHeader.writeUInt32LE(size, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + data.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildOdtPackage(bodyXml: string, includeForensicFile: boolean): Buffer {
  const mimetype = Buffer.from('application/vnd.oasis.opendocument.text', 'ascii');

  const manifestEntries = [
    '  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>',
    '  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>',
    '  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>',
    '  <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>',
  ];

  if (includeForensicFile) {
    manifestEntries.push(
      '  <manifest:file-entry manifest:full-path="Sauvetage_DSI/preuve_sauvetage.txt" manifest:media-type="text/plain"/>'
    );
  }

  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
${manifestEntries.join('\n')}
</manifest:manifest>
`;

  const metaXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.3">
  <office:meta>
    <dc:title>Rapport de crise documentaire KLF — Entrepôt Jarry</dc:title>
    <dc:creator>Sandrine MOULIN — Exploitation KLF</dc:creator>
    <meta:generator>KLF-DSI-Generator/1.0</meta:generator>
  </office:meta>
</office:document-meta>
`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
  <office:styles>
    <style:style style:name="Standard" style:family="paragraph" style:class="text">
      <style:paragraph-properties fo:margin-bottom="0.22cm" fo:line-height="115%"/>
      <style:text-properties fo:font-family="Liberation Sans" fo:font-size="11pt" fo:color="#1e293b"/>
    </style:style>
    <style:style style:name="Heading_20_1" style:display-name="Heading 1" style:family="paragraph" style:parent-style-name="Standard" style:default-outline-level="1">
      <style:paragraph-properties fo:margin-top="0.45cm" fo:margin-bottom="0.2cm"/>
      <style:text-properties fo:font-family="Liberation Sans" fo:font-size="16pt" fo:font-weight="bold" fo:color="#0f4c5c"/>
    </style:style>
    <style:style style:name="Heading_20_2" style:display-name="Heading 2" style:family="paragraph" style:parent-style-name="Standard" style:default-outline-level="2">
      <style:paragraph-properties fo:margin-top="0.35cm" fo:margin-bottom="0.15cm"/>
      <style:text-properties fo:font-family="Liberation Sans" fo:font-size="13pt" fo:font-weight="bold" fo:color="#0f766e"/>
    </style:style>
  </office:styles>
</office:document-styles>
`;

  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="PBold" style:family="paragraph" style:parent-style-name="Standard">
      <style:text-properties fo:font-weight="bold"/>
    </style:style>
  </office:automatic-styles>
  <office:body>
    <office:text>
${bodyXml}
    </office:text>
  </office:body>
</office:document-content>
`;

  const entries: ZipEntry[] = [
    { name: 'mimetype', data: mimetype },
    { name: 'META-INF/manifest.xml', data: Buffer.from(manifestXml, 'utf8') },
    { name: 'meta.xml', data: Buffer.from(metaXml, 'utf8') },
    { name: 'styles.xml', data: Buffer.from(stylesXml, 'utf8') },
    { name: 'content.xml', data: Buffer.from(contentXml, 'utf8') },
  ];

  if (includeForensicFile) {
    const forensicTxt = [
      '==============================================================',
      '  JOURNAL DE SAUVETAGE DSI — KARUKERA LOGISTIQUE & FRET (KLF)',
      '==============================================================',
      'Incident : Micro-coupure EDF Entrepôt Jarry (15/12/2026 - 12h45)',
      'Demandeuse : Sandrine MOULIN (Responsable Exploitation & Stock)',
      'Archive inspectée : KLF_Rapport_Crise_SAUVETAGE.odt (format ZIP ODF)',
      '',
      'Bravo ! Vous avez démontré qu’un fichier .odt (ou .docx) est en réalité',
      'une archive ZIP contenant des fichiers XML lisibles même en cas de panne.',
      '',
      `CODE FORENSIQUE DE VALIDATION DSI : ${CRISE_FORENSIC_TOKEN}`,
      '',
      'Action requise : copiez ce code exact dans la section 2 de votre rapport',
      'LibreOffice Writer avant d’enregistrer votre version nettoyée.',
      '==============================================================',
    ].join('\r\n');

    entries.push({
      name: 'Sauvetage_DSI/preuve_sauvetage.txt',
      data: Buffer.from(forensicTxt, 'utf8'),
    });
  }

  return buildStoreZip(entries);
}

const p = (text: string, style = 'Standard') =>
  `      <text:p text:style-name="${style}">${escXml(text)}</text:p>`;

const h = (level: 1 | 2, text: string) =>
  `      <text:h text:style-name="Heading_20_${level}" text:outline-level="${level}">${escXml(text)}</text:h>`;

/**
 * Document .odt BRUT de crise :
 * - Contient volontairement des accents cassés (Ã©, Ã¨, â‚¬) issus d'un collage après crash
 * - Contient des balises [RECUP_AUTO_CRASH] à supprimer
 * - Aucun style de titre appliqué (tout en Standard)
 * - Embarque Sauvetage_DSI/preuve_sauvetage.txt (accessible en renommant une copie .odt -> .zip)
 */
export function buildCriseBrutOdtBuffer(): Buffer {
  const body = [
    p('KARUKERA LOGISTIQUE & FRET — DIRECTION DES SYSTÈMES D’INFORMATION', 'PBold'),
    p('Rapport de crise documentaire : micro-coupure EDF et rÃ©cupÃ©ration du stock Jarry'),
    p(''),
    p('[RECUP_AUTO_CRASH] 1. Contexte de l’incident et diagnostic'),
    p(
      'Suite Ã  la coupure Ã©lectrique de 12h45 sur l’entrepÃ´t de Jarry, l’export ERP du stock de Sandrine MOULIN a Ã©tÃ© corrompu lors de sa rÃ©ouverture (accents illisibles, colonnes fusionnÃ©es et montants en â‚¬ inexploitables).'
    ),
    p(''),
    p('[RECUP_AUTO_CRASH] 2. Preuve d’inspection interne de l’archive (.odt / .zip)'),
    p('Code forensique DSI extrait du fichier Sauvetage_DSI/preuve_sauvetage.txt :'),
    p('[COLLER ICI LE CODE FORENSIQUE EXTRAIT DU ZIP]'),
    p(''),
    p('3. SynthÃ¨se chiffrÃ©e du stock rÃ©parÃ© (42 rÃ©fÃ©rences)'),
    p('Total HT du stock : [INSÉRER LE TOTAL HT EN €]'),
    p('TVA Guadeloupe (8,5 %) : [INSÉRER LA TVA EN €]'),
    p('Total TTC du stock : [INSÉRER LE TOTAL TTC EN €]'),
    p(''),
    p('4. Mesures prÃ©ventives et rÃ©cupÃ©ration automatique LibreOffice'),
    p('[COMPLÉTER LA PROCÉDURE DE RÉCUPÉRATION AUTOMATIQUE : menu Outils > Options > Chargement/enregistrement > Général + délai en minutes + export PDF conforme]'),
  ].join('\n');

  return buildOdtPackage(body, true);
}

/**
 * Document .odt CORRIGÉ (référence Formateur DSI).
 */
export function buildCriseCorrigeOdtBuffer(): Buffer {
  const totals = computeCriseExpectedTotals();
  const fmtFr = (n: number) =>
    n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const body = [
    p('KARUKERA LOGISTIQUE & FRET — DIRECTION DES SYSTÈMES D’INFORMATION', 'PBold'),
    h(1, 'Rapport de crise documentaire : micro-coupure EDF et récupération du stock Jarry'),
    p(''),
    h(2, '1. Contexte de l’incident et diagnostic'),
    p(
      'Suite à la coupure électrique de 12h45 sur l’entrepôt de Jarry, l’export ERP du stock de Sandrine MOULIN a été réparé en réimportant le fichier CSV en Unicode (UTF-8), séparateur virgule, colonne Prix_Unitaire_HT au format Anglais (US) et colonne Code_Postal au format Texte.'
    ),
    p(''),
    h(2, '2. Preuve d’inspection interne de l’archive (.odt / .zip)'),
    p(`Code forensique DSI extrait de l’archive ZIP (Sauvetage_DSI/preuve_sauvetage.txt) : ${CRISE_FORENSIC_TOKEN}`),
    p(''),
    h(2, '3. Synthèse chiffrée du stock réparé (42 références)'),
    p(`Total HT du stock : ${fmtFr(totals.totalHt)} €`),
    p(`TVA Guadeloupe (8,5 %) : ${fmtFr(totals.totalTva)} €`),
    p(`Total TTC du stock : ${fmtFr(totals.totalTtc)} €`),
    p(''),
    h(2, '4. Mesures préventives et récupération automatique LibreOffice'),
    p(
      'Activation de l’enregistrement des informations de récupération automatique toutes les 5 minutes via Outils > Options > Chargement/enregistrement > Général (avec création systématique d’une copie de sauvegarde), stockage sur le partage réseau / Cloud avec historique de versions, et diffusion finale par export PDF conforme.'
    ),
  ].join('\n');

  return buildOdtPackage(body, true);
}
