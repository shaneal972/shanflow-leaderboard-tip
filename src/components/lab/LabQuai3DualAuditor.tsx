'use client';

import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Lab, LabAuditSummary } from '@/types/tip';
import { auditQuai3Excel, auditQuai3Docx, mergeQuai3Audits } from '@/lib/lab/quai3AuditEngine';
import { auditDotationExcel, auditDotationDocx, mergeDotationAudits } from '@/lib/lab/dotationAuditEngine';
import { auditCriseCalc, auditCriseDocument, mergeCriseAudits } from '@/lib/lab/criseAuditEngine';
import {
  FileSpreadsheet,
  FileText,
  UploadCloud,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

interface LabQuai3DualAuditorProps {
  lab: Lab;
  initialAudit: LabAuditSummary | null;
  onAuditComplete: (summary: LabAuditSummary) => void;
  disabled?: boolean;
}

export const LabQuai3DualAuditor: React.FC<LabQuai3DualAuditorProps> = ({
  lab,
  initialAudit,
  onAuditComplete,
  disabled = false,
}) => {
  const isDotation = lab.id === 'tp-bur-04-dsi-dotation';
  const isCrise = lab.id === 'tp-bur-05-crise-csv-doc';
  const isLibreOfficeDual = isDotation || isCrise;
  const mergeFn = isCrise ? mergeCriseAudits : isDotation ? mergeDotationAudits : mergeQuai3Audits;
  const excelExpectedCount = isLibreOfficeDual ? 3 : 4;
  const docxExpectedCount = isLibreOfficeDual ? 3 : 2;

  const [excelAudit, setExcelAudit] = useState<LabAuditSummary | null>(() => {
    if (!initialAudit?.details) return null;
    const excelDetails = initialAudit.details.filter((d) =>
      isCrise
        ? d.milestoneId.startsWith('c1') || d.milestoneId.startsWith('c2') || d.milestoneId.startsWith('c3')
        : isDotation
          ? d.milestoneId.startsWith('d1') || d.milestoneId.startsWith('d2') || d.milestoneId.startsWith('d3')
          : d.milestoneId.startsWith('q1') || d.milestoneId.startsWith('q2') || d.milestoneId.startsWith('q3') || d.milestoneId.startsWith('q4')
    );
    if (excelDetails.length === 0) return null;
    const valid = excelDetails.filter((d) => d.status === 'valide').length;
    return {
      timestamp: initialAudit.timestamp,
      fileName: 'Classeur enregistré',
      fileSize: 0,
      validCount: valid,
      milestonesCount: excelExpectedCount,
      scorePct: Math.round((valid / excelExpectedCount) * 100),
      isFullyValid: valid === excelExpectedCount,
      details: excelDetails,
    };
  });

  const [docxAudit, setDocxAudit] = useState<LabAuditSummary | null>(() => {
    if (!initialAudit?.details) return null;
    const docxDetails = initialAudit.details.filter((d) =>
      isCrise
        ? d.milestoneId.startsWith('c4') || d.milestoneId.startsWith('c5') || d.milestoneId.startsWith('c6')
        : isDotation
          ? d.milestoneId.startsWith('d4') || d.milestoneId.startsWith('d5') || d.milestoneId.startsWith('d6')
          : d.milestoneId.startsWith('q5') || d.milestoneId.startsWith('q6')
    );
    if (docxDetails.length === 0) return null;
    const valid = docxDetails.filter((d) => d.status === 'valide').length;
    return {
      timestamp: initialAudit.timestamp,
      fileName: 'Document enregistré',
      fileSize: 0,
      validCount: valid,
      milestonesCount: docxExpectedCount,
      scorePct: Math.round((valid / docxExpectedCount) * 100),
      isFullyValid: valid === docxExpectedCount,
      details: docxDetails,
    };
  });

  const [isAuditingXlsx, setIsAuditingXlsx] = useState(false);
  const [isAuditingDocx, setIsAuditingDocx] = useState(false);
  const xlsxRef = useRef<HTMLInputElement>(null);
  const docxRef = useRef<HTMLInputElement>(null);

  const handleTriggerMerge = (nextExcel: LabAuditSummary | null, nextDocx: LabAuditSummary | null) => {
    const merged = mergeFn(nextExcel, nextDocx);
    if (merged) {
      onAuditComplete(merged);
      if (merged.isFullyValid) {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#00B4D8', '#F59E0B', '#10B981'],
        });
      }
    }
  };

  const processExcel = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls') && !lower.endsWith('.ods')) {
      alert('Format attendu pour l’Acte 1 : .xlsx ou .ods (LibreOffice Calc / Excel).');
      return;
    }
    setIsAuditingXlsx(true);
    try {
      const buf = await file.arrayBuffer();
      const summary = isCrise
        ? await auditCriseCalc(buf, file.name, file.size)
        : isDotation
          ? await auditDotationExcel(buf, file.name, file.size)
          : await auditQuai3Excel(buf, file.name, file.size);
      setExcelAudit(summary);
      handleTriggerMerge(summary, docxAudit);
    } catch (err: any) {
      alert('Erreur analyse tableur : ' + (err?.message || 'Fichier invalide'));
    } finally {
      setIsAuditingXlsx(false);
    }
  };

  const processDocx = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.docx') && !(isLibreOfficeDual && lower.endsWith('.odt'))) {
      alert(
        isLibreOfficeDual
          ? 'Format attendu pour l’Acte 2 : .odt (LibreOffice Writer) ou .docx.'
          : 'Format attendu pour l’Acte 2 : .docx (depuis Word ou Google Docs > Fichier > Télécharger > Word .docx).'
      );
      return;
    }
    setIsAuditingDocx(true);
    try {
      const buf = await file.arrayBuffer();
      const summary = isCrise
        ? await auditCriseDocument(buf, file.name, file.size)
        : isDotation
          ? await auditDotationDocx(buf, file.name, file.size)
          : await auditQuai3Docx(buf, file.name, file.size);
      setDocxAudit(summary);
      handleTriggerMerge(excelAudit, summary);
    } catch (err: any) {
      alert('Erreur analyse document : ' + (err?.message || 'Fichier invalide'));
    } finally {
      setIsAuditingDocx(false);
    }
  };

  const mergedScore = mergeFn(excelAudit, docxAudit);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dépôt 1 : Tableur .xlsx */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!disabled && e.dataTransfer.files?.[0]) processExcel(e.dataTransfer.files[0]);
          }}
          onClick={() => !disabled && xlsxRef.current?.click()}
          className={`p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center space-y-2.5 ${
            excelAudit?.isFullyValid
              ? 'border-emerald-500/50 bg-emerald-950/15'
              : 'border-white/15 bg-white/[0.02] hover:border-emerald-400/50 hover:bg-emerald-500/5'
          }`}
        >
          <input
            type="file"
            ref={xlsxRef}
            accept={isLibreOfficeDual ? '.xlsx,.xls,.ods' : '.xlsx,.xls'}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && processExcel(e.target.files[0])}
            disabled={disabled}
          />
          <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            {isAuditingXlsx ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : excelAudit?.isFullyValid ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <FileSpreadsheet className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold text-white font-['Lexend']">
              {isCrise
                ? 'Acte 1 : Déposer le CSV réparé (.ods / .xlsx)'
                : isDotation
                  ? 'Acte 1 : Déposer le tableur (.ods / .xlsx)'
                  : 'Acte 1 : Déposer le tableur (.xlsx)'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {isLibreOfficeDual ? 'LibreOffice Calc (.ods ou .xlsx)' : 'Excel ou Google Sheets (Télécharger .xlsx)'}
            </div>
          </div>
          {excelAudit ? (
            <div className="text-xs font-mono font-bold text-emerald-300">
              {excelAudit.validCount}/{excelExpectedCount} jalons validés ({excelAudit.fileName})
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Cliquer ou glisser ici</span>
            </div>
          )}
        </div>

        {/* Dépôt 2 : Document .docx */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!disabled && e.dataTransfer.files?.[0]) processDocx(e.dataTransfer.files[0]);
          }}
          onClick={() => !disabled && docxRef.current?.click()}
          className={`p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center space-y-2.5 ${
            docxAudit?.isFullyValid
              ? 'border-sky-500/50 bg-sky-950/15'
              : 'border-white/15 bg-white/[0.02] hover:border-sky-400/50 hover:bg-sky-500/5'
          }`}
        >
          <input
            type="file"
            ref={docxRef}
            accept={isLibreOfficeDual ? '.odt,.docx' : '.docx'}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && processDocx(e.target.files[0])}
            disabled={disabled}
          />
          <div className="w-10 h-10 mx-auto rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
            {isAuditingDocx ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : docxAudit?.isFullyValid ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <FileText className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold text-white font-['Lexend']">
              {isCrise
                ? 'Acte 2 : Déposer le rapport sauvé (.odt / .docx)'
                : isDotation
                  ? 'Acte 2 : Déposer le document (.odt / .docx)'
                  : 'Acte 2 : Déposer le document (.docx)'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {isLibreOfficeDual ? 'LibreOffice Writer (.odt ou .docx)' : 'Word ou Google Docs (Télécharger .docx)'}
            </div>
          </div>
          {docxAudit ? (
            <div className="text-xs font-mono font-bold text-sky-300">
              {docxAudit.validCount}/{docxExpectedCount} jalons validés ({docxAudit.fileName})
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Cliquer ou glisser ici</span>
            </div>
          )}
        </div>
      </div>

      {/* Barre de score consolidé */}
      {mergedScore && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-mono ${
            mergedScore.isFullyValid
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              : 'bg-teal-500/10 border-teal-500/30 text-teal-200'
          }`}
        >
          <span className="flex items-center gap-2 font-bold">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              Score cumulé Acte 1 + Acte 2 : {mergedScore.validCount}/6 jalons ({mergedScore.scorePct} %)
            </span>
          </span>
          <span>
            {mergedScore.isFullyValid ? '100 % prêt pour soumission !' : 'Complétez les jalons restants'}
          </span>
        </div>
      )}
    </div>
  );
};
