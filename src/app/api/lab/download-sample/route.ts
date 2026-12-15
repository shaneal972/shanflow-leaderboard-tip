import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getLabByIdWithStatus } from '@/lib/supabase';
import { generateCorinneBrutWorkbook } from '@/lib/lab/corinneWorkbook';
import { generateQuai3BrutWorkbook } from '@/lib/lab/quai3Workbook';
import { buildQuai3BrutDocxBuffer } from '@/lib/lab/quai3Docx';
import { generateDotationBrutWorkbook } from '@/lib/lab/dotationWorkbook';
import { buildDotationBrutDocxBuffer } from '@/lib/lab/dotationDocx';
import { buildCriseBrutCsvBuffer } from '@/lib/lab/criseCsvDataset';
import { buildCriseBrutOdtBuffer } from '@/lib/lab/criseOdt';

export { generateCorinneBrutWorkbook, generateQuai3BrutWorkbook };

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const labId = searchParams.get('labId') || 'tp-bur-01-corinne';
    const part = searchParams.get('part') || 'xlsx';

    const [lab, isFormateur] = await Promise.all([
      getLabByIdWithStatus(labId),
      isAdminAuthenticated(),
    ]);

    if (lab && lab.statut !== 'ouvert' && !isFormateur) {
      return NextResponse.json(
        { error: 'Atelier verrouillé : téléchargement réservé au début de séance.' },
        { status: 403 }
      );
    }

    if (labId === 'tp-bur-05-crise-csv-doc') {
      if (part === 'odt') {
        const odtBuffer = buildCriseBrutOdtBuffer();
        return new NextResponse(new Uint8Array(odtBuffer), {
          status: 200,
          headers: {
            'Content-Type': 'application/vnd.oasis.opendocument.text',
            'Content-Disposition': 'attachment; filename="KLF_Rapport_Crise_SAUVETAGE.odt"',
            'Cache-Control': 'no-store, max-age=0',
          },
        });
      }

      const csvBuffer = buildCriseBrutCsvBuffer();
      return new NextResponse(new Uint8Array(csvBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="KLF_Stock_Urgence_CSV_BRUT.csv"',
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    if (labId === 'tp-bur-04-dsi-dotation') {
      if (part === 'docx') {
        const docBuffer = buildDotationBrutDocxBuffer();
        return new NextResponse(new Uint8Array(docBuffer), {
          status: 200,
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': 'attachment; filename="KLF_Modele_Dotation_DSI_BRUT.docx"',
            'Cache-Control': 'no-store, max-age=0',
          },
        });
      }

      const wb = generateDotationBrutWorkbook();
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      return new Response(buffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="KLF_DSI_Dotations_85_BRUT.xlsx"',
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    if (labId === 'tp-bur-03-quai3-pack') {
      if (part === 'docx') {
        const docBuffer = buildQuai3BrutDocxBuffer();
        return new NextResponse(new Uint8Array(docBuffer), {
          status: 200,
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': 'attachment; filename="KLF_Guide_Caristes_BRUT_101126.docx"',
            'Cache-Control': 'no-store, max-age=0',
          },
        });
      }

      const wb = generateQuai3BrutWorkbook();
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      return new Response(buffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="KLF_Palette_Quai3_BRUT_101126.xlsx"',
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    if (labId !== 'tp-bur-01-corinne') {
      return NextResponse.json({ error: 'Fichier modèle non disponible pour cet atelier' }, { status: 404 });
    }

    const wb = generateCorinneBrutWorkbook();
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="KLF_Manifeste_Arrivages_Corinne_BRUT.xlsx"',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error: any) {
    console.error('Erreur génération fichier modèle KLF Lab:', error);
    return NextResponse.json({ error: 'Erreur lors de la génération du fichier modèle' }, { status: 500 });
  }
}
