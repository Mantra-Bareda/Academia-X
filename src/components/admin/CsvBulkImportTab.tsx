import React, { useState } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Play,
  RotateCcw,
  Sparkles,
  Info,
  Layers,
  ArrowRight,
  Database,
} from 'lucide-react';
import { AdminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

interface CsvBulkImportTabProps {
  onImportSuccess: () => void;
}

interface ParsedRow {
  lineNum: number;
  fullName: string;
  email: string;
  enrollmentId: string;
  department: string;
  semester: number;
  section: string;
  role: string;
  isValid: boolean;
  error?: string;
}

export function CsvBulkImportTab({ onImportSuccess }: CsvBulkImportTabProps) {
  const { showToast } = useToast();

  const [csvContent, setCsvContent] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    errors: string[];
    message: string;
  } | null>(null);

  // Generate 50 realistic Indian Engineering student records
  const generateSampleCsv = () => {
    const firstNames = [
      'Aarav', 'Aryan', 'Aditya', 'Akash', 'Ananya', 'Diya', 'Ishaan', 'Kavya', 'Karan', 'Manish',
      'Meera', 'Neha', 'Nikhil', 'Pooja', 'Pranav', 'Priya', 'Rahul', 'Rhea', 'Rohan', 'Sakshi',
      'Siddharth', 'Simran', 'Tanvi', 'Tarun', 'Utkarsh', 'Varun', 'Vidya', 'Vivek', 'Yash', 'Zoya',
      'Abhinav', 'Bhavna', 'Chetan', 'Divya', 'Gaurav', 'Harsh', 'Isha', 'Jatin', 'Kritika', 'Lalit',
      'Mayank', 'Nandini', 'Omkar', 'Pallavi', 'Rajesh', 'Shruti', 'Tushar', 'Urvashi', 'Vipul', 'Yamini'
    ];
    const lastNames = [
      'Sharma', 'Verma', 'Gupta', 'Patel', 'Reddy', 'Rao', 'Iyer', 'Nair', 'Singh', 'Kumar',
      'Mishra', 'Joshi', 'Chauhan', 'Pandey', 'Deshmukh', 'Kulkarni', 'Bhatt', 'Saxena', 'Mehta', 'Bose'
    ];

    const lines = ['fullName,email,enrollmentId,department,semester,section,role'];

    for (let i = 0; i < 50; i++) {
      const fName = firstNames[i % firstNames.length];
      const lName = lastNames[(i * 3 + 7) % lastNames.length];
      const name = `${fName} ${lName}`;
      const rollNum = 2000 + i + 1;
      const enrollmentId = `25ENG3CAI${rollNum}`;
      const email = `${fName.toLowerCase()}.${lName.toLowerCase()}${rollNum}@college.ac.in`;
      const dept = 'Computer Science & Engineering (AI)';
      const sem = 5;
      const section = i % 2 === 0 ? 'A' : 'B';
      const role = 'STUDENT';

      lines.push(`${name},${email},${enrollmentId},${dept},${sem},${section},${role}`);
    }

    const generated = lines.join('\n');
    setCsvContent(generated);
    parseCsv(generated);
    setImportSummary(null);
    showToast('Loaded sample 50-student AICTE B.Tech cohort roster', 'info');
  };

  // Parse CSV string into preview rows & validate
  const parseCsv = (content: string) => {
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) {
      setParsedRows([]);
      return;
    }

    const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const fullNameIdx = header.findIndex((h) => h.includes('name') || h === 'fullname');
    const emailIdx = header.findIndex((h) => h.includes('email'));
    const enrollmentIdIdx = header.findIndex((h) => h.includes('enroll') || h.includes('roll') || h === 'enrollmentid');
    const deptIdx = header.findIndex((h) => h.includes('dept') || h.includes('department'));
    const semIdx = header.findIndex((h) => h.includes('sem') || h.includes('semester'));
    const secIdx = header.findIndex((h) => h.includes('sec') || h.includes('section'));
    const roleIdx = header.findIndex((h) => h.includes('role'));

    const rows: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const lineNum = i + 1;
      const cols = lines[i].split(',').map((c) => c.trim());

      const fullName = fullNameIdx !== -1 ? cols[fullNameIdx] || '' : cols[0] || '';
      const email = emailIdx !== -1 ? cols[emailIdx] || '' : cols[1] || '';
      const enrollmentId = enrollmentIdIdx !== -1 ? cols[enrollmentIdIdx] || '' : cols[2] || '';
      const department = deptIdx !== -1 && cols[deptIdx] ? cols[deptIdx] : 'Computer Science & Engineering (AI)';
      const semester = semIdx !== -1 && cols[semIdx] ? parseInt(cols[semIdx], 10) : 5;
      const section = secIdx !== -1 && cols[secIdx] ? cols[secIdx] : 'A';
      const role = roleIdx !== -1 && cols[roleIdx] ? cols[roleIdx].toUpperCase() : 'STUDENT';

      let isValid = true;
      let error = '';

      if (!fullName) {
        isValid = false;
        error = 'Missing student name';
      } else if (!email || !email.includes('@')) {
        isValid = false;
        error = `Invalid email '${email}'`;
      } else if (!enrollmentId || enrollmentId.length < 5) {
        isValid = false;
        error = `Invalid enrollment ID '${enrollmentId}'`;
      }

      rows.push({
        lineNum,
        fullName,
        email,
        enrollmentId,
        department,
        semester: isNaN(semester) ? 5 : semester,
        section,
        role,
        isValid,
        error,
      });
    }

    setParsedRows(rows);
  };

  // Handle file drop or selection
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCsvContent(text);
        parseCsv(text);
        setImportSummary(null);
        showToast(`Loaded CSV file: ${file.name}`, 'info');
      }
    };
    reader.readAsText(file);
  };

  // Submit Batch Import
  const handleExecuteBatchImport = async () => {
    if (!csvContent.trim()) {
      showToast('Please provide CSV content to import', 'error');
      return;
    }

    setIsProcessing(true);
    setImportSummary(null);

    try {
      const res = await AdminService.importCsv(csvContent);
      setImportSummary({
        importedCount: res.importedCount,
        errors: res.errors,
        message: res.message,
      });

      if (res.importedCount > 0) {
        showToast(
          `Successfully imported ${res.importedCount} institutional records!`,
          'success'
        );
        onImportSuccess();
      } else {
        showToast('No records imported due to validation errors', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'CSV batch import failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.filter((r) => !r.isValid).length;

  return (
    <div data-testid="csv-bulk-import-module" className="space-y-6">
      {/* Upload Zone & Quick Fixture Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dropzone Card */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-[#10B981]">
              <UploadCloud className="h-5 w-5" />
              <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">
                CSV Student &amp; Faculty Roster Upload
              </h3>
            </div>
            <button
              data-testid="load-sample-csv-btn"
              onClick={generateSampleCsv}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] hover:bg-[#3B82F6]/25 text-xs font-mono font-semibold transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load Sample 50-Student CSV</span>
            </button>
          </div>

          <label
            data-testid="csv-dropzone"
            className="border-2 border-dashed border-[var(--color-border)] hover:border-[#10B981]/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-[var(--color-surface-secondary)]/30 hover:bg-[var(--color-surface-secondary)]/60 group"
          >
            <div className="h-12 w-12 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] group-hover:scale-105 transition-transform mb-3">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <span className="text-xs font-mono font-bold text-[var(--color-text-primary)] block">
              Drag &amp; drop enrollment CSV file here, or click to browse
            </span>
            <span className="text-[11px] font-mono text-[var(--color-text-secondary)] mt-1 block">
              Required header: <code className="text-[#3B82F6]">fullName, email, enrollmentId, department, semester, section</code>
            </span>
            <input
              type="file"
              data-testid="csv-file-input"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Import Guidelines & Spec Card */}
        <div className="p-6 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] flex flex-col justify-between space-y-4 shadow-sm">
          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center space-x-2 text-[#3B82F6]">
              <Info className="h-4 w-4" />
              <h4 className="font-bold text-[var(--color-text-primary)]">AICTE Roster Import Spec</h4>
            </div>
            <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
              Batch user import automatically assigns secure bcrypt credentials, links students to departmental cohorts, and verifies unique enrollment IDs.
            </p>
            <div className="space-y-1.5 pt-1 text-[11px]">
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Unique Key:</span>
                <span className="text-[#10B981] font-bold">enrollment_id</span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Default Password:</span>
                <span className="text-[var(--color-text-primary)] font-bold">Pass123!</span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Row Validation:</span>
                <span className="text-[#3B82F6] font-bold">Pre-commit audit</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--color-border)]">
            <button
              data-testid="execute-batch-import-btn"
              disabled={isProcessing || parsedRows.length === 0}
              onClick={handleExecuteBatchImport}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-[#10B981] text-black font-bold font-mono text-xs hover:bg-[#10B981]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isProcessing ? 'Executing Batch Import...' : 'Execute Batch Import'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Import Result Alert Banner */}
      {importSummary && (
        <div
          data-testid="csv-import-summary-banner"
          className={`p-4 rounded-2xl border font-mono text-xs space-y-2 animate-fade-in ${
            importSummary.importedCount > 0
              ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[var(--color-text-primary)]'
              : 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#EF4444]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {importSummary.importedCount > 0 ? (
                <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-[#EF4444]" />
              )}
              <span className="font-bold">
                Batch Import Completed: {importSummary.importedCount} Records Successfully Committed
              </span>
            </div>
            <span className="text-[11px] text-[var(--color-text-secondary)]">
              {importSummary.errors.length} validation issues
            </span>
          </div>

          <p className="text-[11px] text-[var(--color-text-secondary)]">
            {importSummary.message}
          </p>

          {importSummary.errors.length > 0 && (
            <div className="mt-2 p-3 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#EF4444]">
                Detected Row Errors:
              </span>
              <ul className="list-disc list-inside text-[11px] text-[#EF4444] space-y-0.5 max-h-32 overflow-y-auto">
                {importSummary.errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Raw CSV Editor (Collapsible / Toggleable) */}
      <div className="p-4 rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] space-y-2 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#3B82F6]" />
            Raw CSV Input Stream (Editable)
          </span>
          <span className="text-[11px] font-mono text-[var(--color-text-secondary)]">
            {csvContent ? `${csvContent.split('\n').length} lines` : 'Empty'}
          </span>
        </div>
        <textarea
          data-testid="raw-csv-textarea"
          value={csvContent}
          onChange={(e) => {
            setCsvContent(e.target.value);
            parseCsv(e.target.value);
          }}
          placeholder="Paste comma-separated student roster here...&#10;fullName,email,enrollmentId,department,semester,section,role&#10;Aryan Sharma,aryan@college.ac.in,25ENG3CAI1025,Computer Science & Engineering (AI),5,A,STUDENT"
          rows={5}
          className="w-full p-3 rounded-xl bg-[var(--color-canvas)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-primary)] focus:border-[#10B981] outline-none transition-all leading-relaxed"
        />
      </div>

      {/* Parsed Preview Table */}
      {parsedRows.length > 0 && (
        <div className="rounded-2xl bg-[var(--color-surface-primary)] border border-[var(--color-border)] overflow-hidden shadow-sm space-y-0">
          <div className="p-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--color-surface-secondary)]/40">
            <div className="flex items-center space-x-2 font-mono text-xs font-semibold text-[var(--color-text-primary)]">
              <Database className="h-4 w-4 text-[#10B981]" />
              <span>Parsed Preview Table ({parsedRows.length} total rows)</span>
            </div>

            <div className="flex items-center space-x-2 font-mono text-xs">
              <span className="px-2 py-0.5 rounded-md bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] text-[11px] font-bold">
                ✓ {validCount} Valid
              </span>
              {invalidCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] text-[11px] font-bold">
                  ✗ {invalidCount} Invalid
                </span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs font-mono" data-testid="csv-preview-table">
              <thead className="sticky top-0 bg-[var(--color-surface-secondary)] border-b border-[var(--color-border)] text-[var(--color-text-secondary)] text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-3">Line</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3">Enrollment ID</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Sem / Sec</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {parsedRows.map((row) => (
                  <tr
                    key={row.lineNum}
                    data-testid={`preview-row-${row.lineNum}`}
                    className={`hover:bg-[var(--color-surface-secondary)]/50 transition-colors ${
                      !row.isValid ? 'bg-[#EF4444]/5' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 text-[var(--color-text-muted)]">
                      #{row.lineNum}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--color-text-primary)]">
                      {row.fullName || <span className="text-[#EF4444] italic">Empty</span>}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">
                      {row.email}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#3B82F6]">
                      {row.enrollmentId}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)] truncate max-w-[180px]">
                      {row.department}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-text-secondary)]">
                      Sem {row.semester} • {row.section}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {row.isValid ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 text-[10px] font-bold">
                          VALID
                        </span>
                      ) : (
                        <span
                          className="px-2 py-0.5 rounded-full bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 text-[10px] font-bold"
                          title={row.error}
                        >
                          ERROR
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
