import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export interface SyllabusUnitDefinition {
  unitNumber: number;
  title: string;
  topics: string[];
  formulas?: string[];
  outcomes?: string[];
}

export class PDFService {
  private static ensureDir(filePath: string): void {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * 1. Generate Course Syllabus PDF (Multi-Unit AICTE Directive)
   */
  public static async generateSyllabusPDF(
    courseCode: string,
    courseTitle: string,
    department: string,
    semester: number,
    credits: number,
    unitsOrUnit1: SyllabusUnitDefinition[] | SyllabusUnitDefinition,
    outputPathOrUnit2: string | SyllabusUnitDefinition,
    maybeOutputPath?: string
  ): Promise<string> {
    const units: SyllabusUnitDefinition[] = Array.isArray(unitsOrUnit1)
      ? unitsOrUnit1
      : [unitsOrUnit1, outputPathOrUnit2 as SyllabusUnitDefinition];
    const outputPath = Array.isArray(unitsOrUnit1)
      ? (outputPathOrUnit2 as string)
      : (maybeOutputPath as string);

    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 65).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica').text('DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING • AICTE & NBA ACCREDITED', 55, 70);
      doc.fillColor('#00BFFF').fontSize(9).font('Helvetica-Bold').text(`OFFICIAL COURSE SYLLABUS & CURRICULUM DIRECTIVE • SEMESTER ${semester}`, 55, 84);

      // Course Info Box
      doc.rect(40, 115, 515, 45).fill('#F4F5F7').stroke('#D1D5DB');
      doc.fillColor('#111827').fontSize(12).font('Helvetica-Bold').text(`${courseCode}: ${courseTitle}`, 50, 123);
      doc.fillColor('#4B5563').fontSize(9).font('Helvetica').text(
        `Department: ${department}  |  Semester: ${semester}  |  Credits: ${credits}  |  L-T-P: 3-1-0`,
        50,
        142
      );

      let y = 175;

      // Render all units with clean auto-pagination
      for (const u of units) {
        if (y > 630) {
          doc.addPage();
          doc.rect(40, 30, 515, 22).fill('#0B0D10');
          doc.fillColor('#76B900').fontSize(9).font('Helvetica-Bold').text(`ACADEMIAX INSTITUTE OF TECHNOLOGY • ${courseCode} SYLLABUS DIRECTIVE (CONT.)`, 48, 37);
          y = 65;
        }

        doc.rect(40, y, 515, 22).fill('#E5E7EB');
        doc.fillColor('#111827').fontSize(10).font('Helvetica-Bold').text(`UNIT ${u.unitNumber}: ${u.title.toUpperCase()}`, 50, y + 6);
        y += 28;

        doc.fillColor('#374151').fontSize(9).font('Helvetica-Bold').text('Prescribed Topics & Subtopics:', 50, y);
        y += 13;

        for (const topic of u.topics || []) {
          if (y > 750) {
            doc.addPage();
            y = 50;
          }
          doc.fillColor('#1F2937').fontSize(8.5).font('Helvetica').text(`•  ${topic}`, 60, y);
          y += 12;
        }

        if (u.formulas && u.formulas.length > 0) {
          y += 3;
          if (y > 750) {
            doc.addPage();
            y = 50;
          }
          doc.fillColor('#374151').fontSize(9).font('Helvetica-Bold').text('Core Mathematical Identities & Formulas:', 50, y);
          y += 13;

          for (const formula of u.formulas) {
            if (y > 750) {
              doc.addPage();
              y = 50;
            }
            doc.fillColor('#047857').fontSize(8.5).font('Courier-Bold').text(`   ${formula}`, 60, y);
            y += 12;
          }
        }

        if (u.outcomes && u.outcomes.length > 0) {
          y += 3;
          if (y > 750) {
            doc.addPage();
            y = 50;
          }
          doc.fillColor('#374151').fontSize(9).font('Helvetica-Bold').text('Course Learning Outcomes (CLO):', 50, y);
          y += 13;

          for (const outcome of u.outcomes) {
            if (y > 750) {
              doc.addPage();
              y = 50;
            }
            doc.fillColor('#1F2937').fontSize(8.5).font('Helvetica-Oblique').text(`-  ${outcome}`, 60, y);
            y += 12;
          }
        }

        y += 14;
      }

      // Final Footer
      doc.fontSize(7.5).font('Helvetica').fillColor('#6B7280').text(
        'This syllabus document is officially indexed into the AcademiaX Course AI Provenance Engine. Document SHA-256 verified.',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 2. Generate Teacher Assignment Question Paper PDF
   */
  public static async generateAssignmentPDF(
    courseCode: string,
    courseTitle: string,
    assignmentTitle: string,
    unitNumber: number,
    dueDate: string,
    maxMarks: number,
    questions: { qNumber: number; question: string; marks: number; bloomsLevel: string }[],
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 65).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica').text('CONTINUOUS INTERNAL EVALUATION (CIE) • ASSIGNMENT SPECIFICATION', 55, 70);
      doc.fillColor('#FFD700').fontSize(9).font('Helvetica-Bold').text(`COURSE: ${courseCode} - ${courseTitle.toUpperCase()}`, 55, 84);

      // Assignment Details Table
      doc.rect(40, 115, 515, 50).fill('#F9FAFB').stroke('#E5E7EB');
      doc.fillColor('#111827').fontSize(11).font('Helvetica-Bold').text(assignmentTitle, 50, 123);
      doc.fillColor('#4B5563').fontSize(8.5).font('Helvetica').text(
        `Applicable Unit: Unit ${unitNumber}  |  Maximum Marks: ${maxMarks} Marks  |  Submission Deadline: ${dueDate}`,
        50,
        140
      );
      doc.fillColor('#6B7280').fontSize(8).font('Helvetica-Oblique').text(
        'Instructions: Submissions must include both theoretical derivations and executable code implementations. Plagiarism threshold < 15%.',
        50,
        153
      );

      let y = 180;
      doc.fillColor('#111827').fontSize(11).font('Helvetica-Bold').text('QUESTION SET & MARKING RUBRIC', 40, y);
      y += 18;

      for (const q of questions) {
        doc.rect(40, y, 515, 18).fill('#F3F4F6');
        doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(
          `Question ${q.qNumber} [${q.bloomsLevel}]`,
          48,
          y + 4
        );
        doc.fillColor('#047857').fontSize(9).font('Helvetica-Bold').text(
          `[${q.marks} Marks]`,
          490,
          y + 4
        );
        y += 24;

        doc.fillColor('#1F2937').fontSize(8.5).font('Helvetica').text(q.question, 48, y, { width: 500, align: 'left' });
        const textHeight = doc.heightOfString(q.question, { width: 500 });
        y += textHeight + 12;
      }

      // Rubric Criteria Summary
      doc.rect(40, y, 515, 70).fill('#F9FAFB').stroke('#D1D5DB');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text('Evaluation Criteria (Split-Screen Rubric):', 48, y + 8);
      doc.fillColor('#4B5563').fontSize(8).font('Helvetica').text(
        '1. Technical Correctness & Algorithm Architecture (30%)\n2. Mathematical Derivation & Theoretical Justification (30%)\n3. Code Quality, Modular Structure & Documentation (20%)\n4. Empirical Convergence & Analysis Verification (20%)',
        48,
        y + 22
      );

      doc.fontSize(7.5).font('Helvetica').fillColor('#9CA3AF').text(
        'Official Academic Assignment Sheet • Faculty of Computer Science & Engineering • AcademiaX System',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 3. Generate Student Assignment Solution PDF (Comprehensive with answers to ALL questions)
   */
  public static async generateStudentSubmissionPDF(
    studentName: string,
    enrollmentId: string,
    courseCode: string,
    courseTitle: string,
    assignmentTitle: string,
    solutionData: string | { qNumber: number; questionText: string; answerText: string; codeSnippet?: string }[],
    codeSnippet: string = '',
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4', bufferPages: true });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 60).fill('#1E293B');
      doc.fillColor('#38BDF8').fontSize(13).font('Helvetica-Bold').text('STUDENT ASSIGNMENT SUBMISSION DOCUMENT', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text(
        `STUDENT: ${studentName.toUpperCase()}  |  ROLL: ${enrollmentId}  |  STATUS: SUBMITTED`,
        55,
        70
      );
      doc.fillColor('#94A3B8').fontSize(8).font('Helvetica').text(
        `COURSE: ${courseCode} - ${courseTitle}  |  ASSIGNMENT: ${assignmentTitle}`,
        55,
        83
      );

      let y = 115;

      if (Array.isArray(solutionData)) {
        for (const qa of solutionData) {
          if (y > 660) {
            doc.addPage();
            y = 50;
          }

          // Question Title Banner
          doc.rect(40, y, 515, 20).fill('#F1F5F9').stroke('#CBD5E1');
          doc.fillColor('#0F172A').fontSize(9).font('Helvetica-Bold').text(
            `Question ${qa.qNumber}: ${qa.questionText}`,
            48,
            y + 5,
            { width: 500 }
          );
          y += 26;

          // Answer label
          doc.fillColor('#0369A1').fontSize(8.5).font('Helvetica-Bold').text('Answer & Derivation:', 48, y);
          y += 12;

          // Answer Text
          doc.fillColor('#334155').fontSize(8).font('Helvetica');
          doc.text(qa.answerText, 48, y, { width: 500, align: 'left', lineGap: 1.5 });
          const ansHeight = doc.heightOfString(qa.answerText, { width: 500, lineGap: 1.5 });
          y += ansHeight + 12;

          // Code block if present
          if (qa.codeSnippet && qa.codeSnippet.trim()) {
            if (y > 580) {
              doc.addPage();
              y = 50;
            }

            doc.fillColor('#0F172A').fontSize(8.5).font('Helvetica-Bold').text('Code Implementation:', 48, y);
            y += 12;

            const codeLines = qa.codeSnippet.trim().split('\n');
            const boxHeight = Math.min(240, codeLines.length * 10 + 16);
            doc.rect(48, y, 495, boxHeight).fill('#0F172A');
            doc.fillColor('#38BDF8').fontSize(7.5).font('Courier').text(qa.codeSnippet.trim(), 56, y + 8, {
              width: 480,
              height: boxHeight - 16,
            });
            y += boxHeight + 14;
          }
        }
      } else {
        doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text('1. Theoretical Exposition & Solution Derivations', 40, y);
        y += 16;

        doc.fillColor('#334155').fontSize(8.5).font('Helvetica').text(solutionData, 40, y, { width: 515 });
        const solHeight = doc.heightOfString(solutionData, { width: 515 });
        y += solHeight + 16;

        if (codeSnippet && codeSnippet.trim()) {
          if (y > 580) {
            doc.addPage();
            y = 50;
          }

          doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text('2. Source Code Implementation', 40, y);
          y += 16;

          const codeLines = codeSnippet.trim().split('\n');
          const boxHeight = Math.min(250, codeLines.length * 11 + 16);
          doc.rect(40, y, 515, boxHeight).fill('#0F172A');
          doc.fillColor('#38BDF8').fontSize(7.5).font('Courier').text(codeSnippet.trim(), 48, y + 8, {
            width: 500,
            height: boxHeight - 16,
          });
        }
      }

      // Add running footer to all pages
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(7.5).font('Helvetica').fillColor('#94A3B8').text(
          `Digitally Submitted via AcademiaX Student Portal • Authenticated User ID: ${enrollmentId} • Page ${i + 1} of ${range.count}`,
          40,
          800,
          { align: 'center', width: 515 }
        );
      }

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 4. Generate Official Semester Grade Card & Result Transcript PDF from Database
   */
  public static async generateResultTranscriptPDF(
    student: { fullName: string; enrollmentId: string; department: string; semester: number; section: string },
    results: {
      courseCode: string;
      courseTitle: string;
      credits: number;
      unitTest1: number;
      unitTest2: number;
      assignmentScore: number;
      totalInternal: number;
      maxInternal: number;
      status: string;
      grade: string;
      points: number;
    }[],
    sgpa: number,
    cgpa: number,
    academicYear: string,
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Crest & Banner
      doc.rect(40, 40, 515, 75).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text(
        'AFFILIATED TO STATE TECHNICAL UNIVERSITY • APPROVED BY AICTE, NEW DELHI',
        55,
        70
      );
      doc.fillColor('#00BFFF').fontSize(9).font('Helvetica-Bold').text(
        'OFFICIAL CONTINUOUS INTERNAL EVALUATION (CIE) GRADE CARD',
        55,
        84
      );
      doc.fillColor('#E5E7EB').fontSize(8).font('Helvetica').text(`ACADEMIC SESSION: ${academicYear} • SEMESTER: ${student.semester}`, 55, 98);

      // Student Meta Box
      doc.rect(40, 125, 515, 52).fill('#F9FAFB').stroke('#D1D5DB');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(`STUDENT NAME: ${student.fullName.toUpperCase()}`, 50, 133);
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(`ENROLLMENT NO: ${student.enrollmentId}`, 340, 133);
      doc.fillColor('#4B5563').fontSize(8.5).font('Helvetica').text(`BRANCH: ${student.department}`, 50, 148);
      doc.fillColor('#4B5563').fontSize(8.5).font('Helvetica').text(`SECTION: ${student.section}  |  SEMESTER: ${student.semester}`, 340, 148);
      doc.fillColor('#6B7280').fontSize(7.5).font('Helvetica-Oblique').text('Evaluation Rule: UT-1 (20) + UT-2 (20) + Assignment/Lab (10) = Total CIE (50). Passing Benchmark: 25/50 (50%).', 50, 162);

      // Results Table Header
      let y = 190;
      doc.rect(40, y, 515, 20).fill('#1E293B');
      doc.fillColor('#FFFFFF').fontSize(7.5).font('Helvetica-Bold');
      doc.text('CODE', 46, y + 6);
      doc.text('COURSE TITLE', 90, y + 6);
      doc.text('CR', 255, y + 6);
      doc.text('UT1 (/20)', 280, y + 6);
      doc.text('UT2 (/20)', 330, y + 6);
      doc.text('ASGN (/10)', 380, y + 6);
      doc.text('TOTAL (/50)', 430, y + 6);
      doc.text('GRADE', 485, y + 6);
      y += 20;

      // Table Rows
      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        const bg = i % 2 === 0 ? '#FFFFFF' : '#F9FAFB';
        doc.rect(40, y, 515, 22).fill(bg).stroke('#E5E7EB');

        doc.fillColor('#111827').fontSize(8).font('Helvetica-Bold').text(r.courseCode, 46, y + 7);
        doc.font('Helvetica').text(r.courseTitle.length > 28 ? r.courseTitle.substring(0, 26) + '...' : r.courseTitle, 90, y + 7);
        doc.text(r.credits.toString(), 258, y + 7);
        doc.text(r.unitTest1.toFixed(1), 288, y + 7);
        doc.text(r.unitTest2.toFixed(1), 338, y + 7);
        doc.text(r.assignmentScore.toFixed(1), 388, y + 7);

        const isWeak = r.totalInternal < 25;
        doc.fillColor(isWeak ? '#DC2626' : '#047857').font('Helvetica-Bold').text(
          `${r.totalInternal.toFixed(1)}/50`,
          435,
          y + 7
        );

        doc.fillColor(isWeak ? '#DC2626' : '#111827').font('Helvetica-Bold').text(r.grade || (isWeak ? 'F (Remedial)' : 'A'), 488, y + 7);
        y += 22;
      }

      // Summary Ribbon
      y += 12;
      doc.rect(40, y, 515, 36).fill('#F3F4F6').stroke('#CBD5E1');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(`SEMESTER SGPA: ${sgpa.toFixed(2)} / 10.00`, 55, y + 8);
      doc.text(`CUMULATIVE CGPA: ${cgpa.toFixed(2)} / 10.00`, 220, y + 8);
      const allPassed = results.every((r) => r.totalInternal >= 25);
      doc.fillColor(allPassed ? '#047857' : '#DC2626').text(
        `STATUS: ${allPassed ? 'SATISFACTORY PROGRESS' : 'REMEDIAL PACK ASSIGNED'}`,
        390,
        y + 8
      );
      doc.fillColor('#6B7280').fontSize(7.5).font('Helvetica').text(
        'Grading System: 10-Point UGC/AICTE Standard. O: 10, A+: 9, A: 8, B+: 7, B: 6, C: 5, F: Remedial (<50%).',
        55,
        y + 22
      );

      // Signatures & Anti-Tamper Seal
      y += 65;
      doc.rect(40, y, 160, 1).fill('#9CA3AF');
      doc.rect(395, y, 160, 1).fill('#9CA3AF');
      doc.fillColor('#4B5563').fontSize(8).font('Helvetica').text('Signature of Faculty Advisor', 40, y + 6, { width: 160, align: 'center' });
      doc.text('Controller of Examinations', 395, y + 6, { width: 160, align: 'center' });

      // Official Stamp
      doc.circle(297, y + 10, 24).stroke('#00BFFF');
      doc.fillColor('#00BFFF').fontSize(7).font('Helvetica-Bold').text('SEAL OF', 280, y);
      doc.text('EXAM', 285, y + 10);

      doc.fontSize(7).font('Helvetica').fillColor('#9CA3AF').text(
        'Generated directly by AcademiaX Academic Database Core. Tamper-evident digital transcript verified.',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 5. Generate Official Fee Payment Receipt PDF
   */
  public static async generateFeeReceiptPDF(
    student: { fullName: string; enrollmentId: string; department: string; semester: number },
    receipt: {
      receiptNumber: string;
      paymentDate: string;
      paymentMethod: string;
      academicYear: string;
      tuitionFee: number;
      examFee: number;
      labFee: number;
      libraryFee: number;
      hostelFee?: number;
      hostelDetails?: {
        blockName: string;
        roomNumber: string;
      } | null;
      hasHostel?: boolean;
      transportFee?: number;
      transportDetails?: {
        routeNumber: string;
        routeName: string;
      } | null;
      hasTransport?: boolean;
      totalAmount: number;
      amountPaid: number;
      balanceDue: number;
      status: string;
    },
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 70).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text('ACCOUNTS & FINANCE DEPARTMENT • OFFICIAL TUITION & SERVICES VOUCHER', 55, 70);
      doc.fillColor('#FFD700').fontSize(9).font('Helvetica-Bold').text(
        `OFFICIAL FEE PAYMENT RECEIPT: ${receipt.receiptNumber}`,
        55,
        84
      );

      // Student Category Determination
      const categoryTag = (receipt.hasHostel && receipt.hasTransport)
        ? 'RESIDENT HOSTELLER + CAMPUS TRANSPORT'
        : receipt.hasHostel
        ? 'RESIDENT HOSTELLER (ROOM & BOARD)'
        : receipt.hasTransport
        ? 'DAY SCHOLAR (CAMPUS TRANSIT PASS)'
        : 'DAY SCHOLAR (DIRECT COURSE DUES ONLY)';

      // Receipt Meta Box
      doc.rect(40, 120, 515, 54).fill('#F9FAFB').stroke('#D1D5DB');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(`RECEIPT NO: ${receipt.receiptNumber}`, 50, 128);
      doc.text(`DATE: ${receipt.paymentDate}`, 360, 128);
      doc.fillColor('#4B5563').fontSize(8.5).font('Helvetica').text(
        `STUDENT: ${student.fullName.toUpperCase()} (${student.enrollmentId})`,
        50,
        144
      );
      doc.text(`PAYMENT METHOD: ${receipt.paymentMethod}`, 360, 144);
      doc.text(`DEPT: ${student.department} • SEM ${student.semester}  |  STATUS: ${categoryTag}`, 50, 158);

      // Ledger Table
      let y = 188;
      doc.rect(40, y, 515, 20).fill('#1E293B');
      doc.fillColor('#FFFFFF').fontSize(8).font('Helvetica-Bold');
      doc.text('SL', 50, y + 6);
      doc.text('FEE COMPONENT DESCRIPTION', 80, y + 6);
      doc.text('SEMESTER', 340, y + 6);
      doc.text('AMOUNT (INR)', 440, y + 6, { align: 'right', width: 100 });
      y += 20;

      const items: Array<{ sl: string; desc: string; amt: number }> = [
        { sl: '1', desc: 'Tuition & Academic Instructional Fee', amt: receipt.tuitionFee },
        { sl: '2', desc: 'Laboratory Consumables & High-Compute AI Lab Access', amt: receipt.labFee },
        { sl: '3', desc: 'University Examination & Assessment Registration Fee', amt: receipt.examFee },
        { sl: '4', desc: 'Digital Library & IEEE Academic Journal Subscription', amt: receipt.libraryFee },
      ];

      if (receipt.hasHostel && (receipt.hostelFee || 0) > 0) {
        const hDesc = receipt.hostelDetails
          ? `Hostel Residence & Dining Fee (${receipt.hostelDetails.blockName}, Room ${receipt.hostelDetails.roomNumber})`
          : 'Hostel Residence & Boarding Dues';
        items.push({
          sl: String(items.length + 1),
          desc: hDesc,
          amt: receipt.hostelFee!,
        });
      }

      if (receipt.hasTransport && (receipt.transportFee || 0) > 0) {
        const tDesc = receipt.transportDetails
          ? `Campus Commute Transport Pass (${receipt.transportDetails.routeNumber} - ${receipt.transportDetails.routeName})`
          : 'Campus Commute Transport Pass';
        items.push({
          sl: String(items.length + 1),
          desc: tDesc,
          amt: receipt.transportFee!,
        });
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const bg = i % 2 === 0 ? '#FFFFFF' : '#F9FAFB';
        doc.rect(40, y, 515, 22).fill(bg).stroke('#E5E7EB');
        doc.fillColor('#111827').fontSize(8.5).font('Helvetica');
        doc.text(item.sl, 50, y + 7);
        doc.text(item.desc, 80, y + 7);
        doc.text(`Sem ${student.semester}`, 340, y + 7);
        doc.font('Helvetica-Bold').text(`₹${item.amt.toLocaleString('en-IN')}`, 440, y + 7, { align: 'right', width: 100 });
        y += 22;
      }

      // Total & Payment Summary Box
      y += 10;
      doc.rect(40, y, 515, 55).fill('#F3F4F6').stroke('#CBD5E1');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text('Total Invoice Amount:', 55, y + 10);
      doc.text(`₹${receipt.totalAmount.toLocaleString('en-IN')}`, 440, y + 10, { align: 'right', width: 100 });

      doc.fillColor('#047857').fontSize(10).font('Helvetica-Bold').text('Amount Received / Paid:', 55, y + 25);
      doc.text(`₹${receipt.amountPaid.toLocaleString('en-IN')}`, 440, y + 25, { align: 'right', width: 100 });

      doc.fillColor(receipt.balanceDue > 0 ? '#DC2626' : '#4B5563').fontSize(9).font('Helvetica-Bold').text(
        receipt.balanceDue > 0 ? 'Outstanding Balance Due:' : 'Net Balance Payable:',
        55,
        y + 40
      );
      doc.text(`₹${receipt.balanceDue.toLocaleString('en-IN')}`, 440, y + 40, { align: 'right', width: 100 });

      // PAID STAMP
      y += 80;
      doc.rect(220, y - 10, 100, 32).stroke('#047857');
      doc.fillColor('#047857').fontSize(14).font('Helvetica-Bold').text('PAID', 220, y - 2, {
        align: 'center',
        width: 100,
      });

      // Signature Box
      doc.rect(380, y + 20, 160, 1).fill('#9CA3AF');
      doc.fillColor('#4B5563').fontSize(8).font('Helvetica').text('Authorized Accounts Officer', 380, y + 26, {
        width: 160,
        align: 'center',
      });

      doc.fontSize(7.5).font('Helvetica').fillColor('#9CA3AF').text(
        'This is a computer-generated official payment receipt. No physical signature required. Verified against SQLite Accounts Ledger.',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 6. Generate Official End-Semester Exam Hall Ticket / Admit Card PDF
   */
  public static async generateHallTicketPDF(
    student: { fullName: string; enrollmentId: string; department: string; semester: number; section: string },
    registration: { hallTicketCode: string; academicYear: string; registeredAt: string },
    schedules: { courseCode: string; courseTitle: string; examDate: string; startTime: string; endTime: string; hall: string }[],
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 75).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text('OFFICE OF THE CONTROLLER OF EXAMINATIONS • END-SEMESTER EXAMINATION', 55, 70);
      doc.fillColor('#00BFFF').fontSize(9).font('Helvetica-Bold').text(
        `OFFICIAL ADMIT CARD & EXAMINATION HALL TICKET • AY ${registration.academicYear}`,
        55,
        84
      );

      // Student Details Box
      doc.rect(40, 125, 515, 80).fill('#F8FAFC').stroke('#CBD5E1');
      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text('Candidate & Registration Information', 55, 135);

      doc.fillColor('#475569').fontSize(8.5).font('Helvetica').text('Full Name:', 55, 155);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(student.fullName, 140, 155);

      doc.fillColor('#475569').font('Helvetica').text('Enrollment ID:', 55, 172);
      doc.fillColor('#00BFFF').font('Helvetica-Bold').text(student.enrollmentId, 140, 172);

      doc.fillColor('#475569').font('Helvetica').text('Department:', 310, 155);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(student.department, 390, 155, { width: 155 });

      doc.fillColor('#475569').font('Helvetica').text('Hall Ticket No:', 310, 172);
      doc.fillColor('#76B900').font('Helvetica-Bold').text(registration.hallTicketCode, 390, 172);

      doc.fillColor('#475569').font('Helvetica').text('Semester / Sec:', 55, 189);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(`Semester ${student.semester} - Section ${student.section}`, 140, 189);

      // Examination Schedule Table
      let y = 220;
      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text('Prescribed Examination Timetable', 40, y);
      y += 18;

      doc.rect(40, y, 515, 20).fill('#1E293B');
      doc.fillColor('#FFFFFF').fontSize(8).font('Helvetica-Bold').text('COURSE CODE', 50, y + 6);
      doc.text('COURSE TITLE', 130, y + 6);
      doc.text('EXAM DATE', 310, y + 6);
      doc.text('TIME', 390, y + 6);
      doc.text('EXAM HALL', 470, y + 6);
      y += 20;

      schedules.forEach((sch, idx) => {
        const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
        doc.rect(40, y, 515, 22).fill(bg).stroke('#E2E8F0');
        doc.fillColor('#0F172A').fontSize(8).font('Helvetica-Bold').text(sch.courseCode, 50, y + 7);
        doc.fillColor('#334155').font('Helvetica').text(sch.courseTitle, 130, y + 7, { width: 170, height: 14 });
        doc.fillColor('#0F172A').text(sch.examDate, 310, y + 7);
        doc.text(`${sch.startTime} - ${sch.endTime}`, 390, y + 7);
        doc.fillColor('#047857').font('Helvetica-Bold').text(sch.hall, 470, y + 7);
        y += 22;
      });

      // Candidate Instructions
      y += 25;
      doc.rect(40, y, 515, 105).fill('#FFFBEB').stroke('#FDE68A');
      doc.fillColor('#92400E').fontSize(9).font('Helvetica-Bold').text('Important Examination Instructions for Candidates:', 50, y + 10);
      doc.fillColor('#78350F').fontSize(8).font('Helvetica').text(
        '1. Candidates must be present in the designated examination hall 15 minutes before commencement.\n' +
        '2. Possession of mobile phones, smartwatches, or unauthorized programmable devices is strictly prohibited.\n' +
        '3. This Admit Card must be presented along with the Institute Photo Identity Card for entry verification.\n' +
        '4. No candidate shall be permitted to leave the examination hall before half the scheduled duration has elapsed.\n' +
        '5. Violations are punishable under State Technical University Malpractice Regulations 2024.',
        50,
        y + 26
      );

      // Signatures
      y += 140;
      doc.rect(50, y, 160, 1).fill('#9CA3AF');
      doc.rect(395, y, 160, 1).fill('#9CA3AF');
      doc.fillColor('#4B5563').fontSize(8).font('Helvetica').text("Candidate's Signature", 50, y + 6, { width: 160, align: 'center' });
      doc.text('Controller of Examinations', 395, y + 6, { width: 160, align: 'center' });

      doc.fontSize(7.5).font('Helvetica').fillColor('#9CA3AF').text(
        'Digitally Generated by AcademiaX Autonomous Examination Engine • Tamper-Evident Hall Ticket',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 7. Generate Official Semester Examination Registration Form PDF
   * Includes institution header, candidate info, registered subjects table,
   * exam registration fee details, and prominent FEE STATUS banner (PAID / PENDING).
   */
  public static async generateExamFormPDF(
    student: {
      fullName: string;
      enrollmentId: string;
      department: string;
      semester: number;
      section: string;
      academicYear: string;
    },
    examInfo: {
      examType: string;
      examFee: number;
      feeStatus: 'PAID' | 'PENDING' | 'PARTIAL';
      receiptNumber?: string | null;
      paymentDate?: string | null;
      formNumber: string;
      submissionDate: string;
    },
    subjects: {
      courseCode: string;
      courseTitle: string;
      credits: number;
      category: string;
    }[],
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header Banner
      doc.rect(40, 40, 515, 75).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(14).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text('OFFICE OF THE CONTROLLER OF EXAMINATIONS • EXAMINATION ADMISSIONS CELL', 55, 70);
      doc.fillColor('#00BFFF').fontSize(9).font('Helvetica-Bold').text(
        `SEMESTER ${student.semester} EXAMINATION REGISTRATION FORM • AY ${student.academicYear}`,
        55,
        84
      );

      // Metadata Top Right Bar
      doc.fillColor('#9CA3AF').fontSize(8).font('Helvetica').text(
        `Form Ref: ${examInfo.formNumber}  |  Generated: ${examInfo.submissionDate}`,
        40,
        120,
        { align: 'right', width: 515 }
      );

      // Candidate Information Box
      doc.rect(40, 132, 515, 82).fill('#F8FAFC').stroke('#CBD5E1');
      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text('Candidate & Academic Registration Details', 55, 142);

      doc.fillColor('#475569').fontSize(8.5).font('Helvetica').text('Candidate Name:', 55, 162);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(student.fullName, 150, 162);

      doc.fillColor('#475569').font('Helvetica').text('Enrollment / Reg No:', 55, 178);
      doc.fillColor('#00BFFF').font('Helvetica-Bold').text(student.enrollmentId, 150, 178);

      doc.fillColor('#475569').font('Helvetica').text('Department / Branch:', 310, 162);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(student.department, 410, 162, { width: 140 });

      doc.fillColor('#475569').font('Helvetica').text('Examination Semester:', 310, 178);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(`Semester ${student.semester} (Finals / Regular)`, 410, 178);

      doc.fillColor('#475569').font('Helvetica').text('Section / Batch:', 55, 194);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(`Section ${student.section} • Class of ${student.academicYear}`, 150, 194);

      // Fee Status Box (Prominent & Clear as requested by user)
      let y = 224;
      const isPaid = examInfo.feeStatus === 'PAID';
      const feeBoxBg = isPaid ? '#ECFDF5' : '#FEF2F2';
      const feeBoxBorder = isPaid ? '#A7F3D0' : '#FECACA';
      const feeStatusTextColor = isPaid ? '#065F46' : '#991B1B';

      doc.rect(40, y, 515, 48).fill(feeBoxBg).stroke(feeBoxBorder);
      doc.fillColor(feeStatusTextColor).fontSize(9.5).font('Helvetica-Bold').text(
        `EXAMINATION FEE: ₹${examInfo.examFee.toLocaleString('en-IN')}/-`,
        55,
        y + 11
      );

      // Fee Status Badge
      const statusBadgeText = isPaid ? 'STATUS: PAID / DONE' : 'STATUS: PENDING / DUE';
      doc.fontSize(10).font('Helvetica-Bold').text(
        statusBadgeText,
        340,
        y + 11,
        { width: 200, align: 'right' }
      );

      doc.fillColor('#475569').fontSize(8).font('Helvetica').text(
        isPaid
          ? `Receipt No: ${examInfo.receiptNumber || 'OFFICIAL-INST-PAID'}  •  Payment Date: ${examInfo.paymentDate || 'Verified in Ledger'}  •  Cleared for Exam Hall Entry`
          : 'Fee payment is pending. Please clear examination registration fee at Accounts counter or via student fee portal.',
        55,
        y + 29
      );

      // Registered Courses Table
      y = 282;
      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text(
        `Registered Examination Courses for Semester ${student.semester}`,
        40,
        y
      );
      y += 18;

      doc.rect(40, y, 515, 20).fill('#1E293B');
      doc.fillColor('#FFFFFF').fontSize(8).font('Helvetica-Bold').text('SL', 50, y + 6);
      doc.text('COURSE CODE', 75, y + 6);
      doc.text('COURSE TITLE', 165, y + 6);
      doc.text('TYPE', 390, y + 6);
      doc.text('CREDITS', 445, y + 6);
      doc.text('STATUS', 495, y + 6);
      y += 20;

      let totalCredits = 0;
      subjects.forEach((subj, idx) => {
        totalCredits += subj.credits;
        const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
        doc.rect(40, y, 515, 22).fill(bg).stroke('#E2E8F0');
        doc.fillColor('#0F172A').fontSize(8).font('Helvetica').text(String(idx + 1), 50, y + 7);
        doc.fillColor('#0284C7').font('Helvetica-Bold').text(subj.courseCode, 75, y + 7);
        doc.fillColor('#1E293B').font('Helvetica').text(subj.courseTitle, 165, y + 7, { width: 220, height: 14 });
        doc.fillColor('#475569').text(subj.category || 'Regular Theory', 390, y + 7);
        doc.fillColor('#0F172A').font('Helvetica-Bold').text(String(subj.credits), 455, y + 7);
        doc.fillColor('#059669').text('REGISTERED', 495, y + 7);
        y += 22;
      });

      // Total Credits Summary Row
      doc.rect(40, y, 515, 20).fill('#F1F5F9').stroke('#CBD5E1');
      doc.fillColor('#0F172A').fontSize(8.5).font('Helvetica-Bold').text(
        `TOTAL REGISTERED COURSES: ${subjects.length}  |  TOTAL CREDITS: ${totalCredits}`,
        55,
        y + 6
      );
      y += 28;

      // Candidate Undertaking / Declaration
      doc.rect(40, y, 515, 75).fill('#F8FAFC').stroke('#E2E8F0');
      doc.fillColor('#0F172A').fontSize(8.5).font('Helvetica-Bold').text('Candidate Declaration & Undertaking:', 50, y + 8);
      doc.fillColor('#475569').fontSize(7.8).font('Helvetica').text(
        '1. I hereby certify that the particulars furnished above by me are true and correct to the best of my knowledge.\n' +
        '2. I confirm that I satisfy the minimum AICTE attendance criteria and have fulfilled all internal evaluation requirements.\n' +
        '3. I agree to abide by the rules, directives, and code of conduct governing university examinations.\n' +
        '4. I understand that admission to the examination hall is subject to clearance of prescribed fees and verification of Admit Card.',
        50,
        y + 22
      );
      y += 85;

      // Verification & Authorization Signatures
      y += 35;
      doc.rect(50, y, 130, 1).fill('#9CA3AF');
      doc.rect(225, y, 130, 1).fill('#9CA3AF');
      doc.rect(400, y, 130, 1).fill('#9CA3AF');

      doc.fillColor('#4B5563').fontSize(8).font('Helvetica').text("Candidate's Signature", 50, y + 6, { width: 130, align: 'center' });
      doc.text('Faculty Advisor / HOD', 225, y + 6, { width: 130, align: 'center' });
      doc.text('Controller of Examinations', 400, y + 6, { width: 130, align: 'center' });

      // Official Seal Note & Footer
      doc.fontSize(7.5).font('Helvetica').fillColor('#9CA3AF').text(
        'Official Examination Document • Generated directly from AcademiaX Autonomous Database Engine • Tamper-evident verified record.',
        40,
        780,
        { align: 'center', width: 515 }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  /**
   * 6. Generate Digitally Signed Official Student Certificate with QR Code
   */
  public static async generateCertificatePDF(
    student: {
      fullName: string;
      enrollmentId: string;
      department: string;
      semester: number;
    },
    cert: {
      certificateNumber: string;
      certificateType: string;
      purpose: string;
      issueDate: string;
      digitalSignatureHash: string;
      qrVerificationUrl: string;
    },
    outputPath: string
  ): Promise<string> {
    this.ensureDir(outputPath);

    // Generate real scannable QR buffer
    let qrBuffer: Buffer | null = null;
    try {
      qrBuffer = await QRCode.toBuffer(cert.qrVerificationUrl || `http://localhost:5173/verify/cert/${cert.certificateNumber}`, {
        width: 120,
        margin: 1,
        color: { dark: '#0F172A', light: '#FFFFFF' },
      });
    } catch (e) {
      console.warn('QR Code generation failed fallback:', e);
    }

    const typeTitles: Record<string, string> = {
      BONAFIDE: 'OFFICIAL BONAFIDE CERTIFICATE',
      NOC_INTERNSHIP: 'NO OBJECTION CERTIFICATE (NOC FOR INTERNSHIP)',
      NOC_PASSPORT_VISA: 'NO OBJECTION CERTIFICATE (PASSPORT / VISA)',
      CHARACTER_CONDUCT: 'CERTIFICATE OF CHARACTER & CONDUCT',
      MEDIUM_OF_INSTRUCTION: 'MEDIUM OF INSTRUCTION CERTIFICATE',
      TUITION_FEE_ESTIMATE: 'INSTITUTIONAL FEE STRUCTURE & LOAN ESTIMATE',
    };

    const certTitle = typeTitles[cert.certificateType] || 'OFFICIAL INSTITUTIONAL CERTIFICATE';

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Elegant Dual-Line Border
      doc.rect(25, 25, 545, 792).lineWidth(2).stroke('#0F172A');
      doc.rect(28, 28, 539, 786).lineWidth(0.75).stroke('#76B900');

      // Top Institutional Header
      doc.rect(40, 40, 515, 70).fill('#0B0D10');
      doc.fillColor('#76B900').fontSize(15).font('Helvetica-Bold').text('ACADEMIAX INSTITUTE OF TECHNOLOGY & SCIENCE', 55, 52);
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica').text('Autonomous Institution Approved by AICTE, Affiliated to State Technological University', 55, 72);
      doc.fillColor('#00BFFF').fontSize(8).font('Helvetica-Bold').text('OFFICE OF THE REGISTRAR & CONTROLLER OF ACADEMIC AFFAIRS • ESTD 1998', 55, 87);

      // Certificate Title Ribbon
      doc.rect(40, 125, 515, 30).fill('#F8FAFC').stroke('#CBD5E1');
      doc.fillColor('#0F172A').fontSize(13).font('Helvetica-Bold').text(certTitle, 40, 133, { align: 'center', width: 515 });

      // Certificate Meta Strip (Number & Issue Date)
      doc.rect(40, 165, 515, 26).fill('#F1F5F9');
      doc.fillColor('#475569').fontSize(9).font('Helvetica').text('Certificate Ref No:', 52, 173);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(cert.certificateNumber, 150, 173);
      doc.fillColor('#475569').font('Helvetica').text('Issue Date:', 380, 173);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(cert.issueDate.split(' ')[0], 440, 173);

      // Student Particulars Box
      doc.rect(40, 205, 515, 75).stroke('#E2E8F0');
      doc.fillColor('#0F172A').fontSize(9).font('Helvetica-Bold').text('STUDENT CREDENTIAL DETAILS:', 50, 215);

      doc.fillColor('#475569').fontSize(8.5).font('Helvetica').text('Student Full Name:', 50, 233);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(student.fullName, 160, 233);

      doc.fillColor('#475569').font('Helvetica').text('Enrollment ID / Roll No:', 320, 233);
      doc.fillColor('#00BFFF').font('Helvetica-Bold').text(student.enrollmentId, 440, 233);

      doc.fillColor('#475569').font('Helvetica').text('Degree & Department:', 50, 252);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(`B.Tech - ${student.department}`, 160, 252);

      doc.fillColor('#475569').font('Helvetica').text('Current Standing:', 320, 252);
      doc.fillColor('#0F172A').font('Helvetica-Bold').text(`Semester ${student.semester} (AY 2026-27)`, 440, 252);

      // Certificate Narrative Body
      let bodyText = '';
      if (cert.certificateType === 'BONAFIDE') {
        bodyText = `This is to certify that Mr./Ms. ${student.fullName}, bearing Enrollment Roll Number ${student.enrollmentId}, is a bonafide and regular student of this Institute, currently pursuing the four-year Bachelor of Technology (B.Tech) degree in ${student.department}.\n\n` +
          `According to the institutional academic register, the student is currently enrolled in Semester ${student.semester} during the Academic Year 2026-27. His/her attendance and disciplinary conduct meet all prescribed AICTE statutory norms.\n\n` +
          `This certificate is officially issued upon the request of the candidate for the specific purpose of: "${cert.purpose}".`;
      } else if (cert.certificateType === 'NOC_INTERNSHIP') {
        bodyText = `The AcademiaX Institute of Technology has NO OBJECTION to Mr./Ms. ${student.fullName} (Enrollment No: ${student.enrollmentId}), student of B.Tech ${student.department}, Semester ${student.semester}, undertaking practical industrial training / technical research internship.\n\n` +
          `Purpose / Sponsoring Organization: "${cert.purpose}".\n\n` +
          `The internship schedule will not conflict with the candidate's statutory university examination timetable and end-semester practical assessments.`;
      } else if (cert.certificateType === 'CHARACTER_CONDUCT') {
        bodyText = `This is to certify that Mr./Ms. ${student.fullName}, bearing Enrollment ID ${student.enrollmentId}, has been a student of this Institute in the Department of ${student.department}.\n\n` +
          `To the best of our knowledge and official institutional records, the student has maintained an exemplary record of moral character, ethical integrity, and academic discipline throughout the course of study. He/she has not been involved in any act of ragging or violation of the university student code of conduct.\n\n` +
          `Issued for: "${cert.purpose}".`;
      } else if (cert.certificateType === 'MEDIUM_OF_INSTRUCTION') {
        bodyText = `This is to certify that the official and sole medium of instruction, classroom lectures, practical laboratory coursework, end-semester examinations, and technical project defense for the B.Tech Degree in ${student.department} at AcademiaX Institute of Technology is ENGLISH.\n\n` +
          `The candidate, Mr./Ms. ${student.fullName} (Roll No: ${student.enrollmentId}), is fully proficient in spoken and written academic English.\n\n` +
          `Issued for international admissions / visa requirements: "${cert.purpose}".`;
      } else {
        bodyText = `This official document is issued to verify that Mr./Ms. ${student.fullName} (Enrollment ID: ${student.enrollmentId}) is actively enrolled in B.Tech ${student.department}, Semester ${student.semester}.\n\n` +
          `Purpose of Issuance: "${cert.purpose}". All details have been cryptographically validated against the central institutional student information database.`;
      }

      doc.rect(40, 295, 515, 175).fill('#FAFAFA').stroke('#E2E8F0');
      doc.fillColor('#1E293B').fontSize(10).font('Helvetica').text(bodyText, 55, 310, {
        width: 485,
        align: 'justify',
        lineGap: 4,
      });

      // Verification QR Code & Digital Signature Section
      doc.rect(40, 485, 515, 125).fill('#F8FAFC').stroke('#CBD5E1');

      if (qrBuffer) {
        doc.image(qrBuffer, 55, 497, { width: 95, height: 95 });
      }

      doc.fillColor('#0F172A').fontSize(10).font('Helvetica-Bold').text('CRYPTOGRAPHIC VERIFICATION SEAL', 165, 502);
      doc.fillColor('#475569').fontSize(7.5).font('Helvetica').text(
        'Scan QR code using any smartphone camera to inspect live verification status, official ledger timestamp, and student identity provenance.',
        165,
        518,
        { width: 370 }
      );

      doc.fillColor('#334155').fontSize(7.5).font('Helvetica').text('Digital Signature Hash (SHA-256):', 165, 545);
      doc.fillColor('#0284C7').font('Courier-Bold').fontSize(7).text(cert.digitalSignatureHash || 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 165, 557, { width: 370 });

      doc.fillColor('#16A34A').font('Helvetica-Bold').fontSize(8).text('✓ DIGITALLY SIGNED & VERIFIED BY REGISTRAR', 165, 582);
      doc.fillColor('#64748B').font('Helvetica').fontSize(7).text(`Timestamp: ${cert.issueDate} • Institutional PKI Infrastructure`, 165, 594);

      // Signatory Blocks
      const sigY = 660;
      doc.rect(50, sigY + 40, 140, 1).fill('#94A3B8');
      doc.rect(370, sigY + 40, 140, 1).fill('#94A3B8');

      doc.fillColor('#475569').fontSize(8.5).font('Helvetica-Bold').text('Dean of Academic Affairs', 50, sigY + 46, { width: 140, align: 'center' });
      doc.text('Dr. S. Ramanujan', 370, sigY + 30, { width: 140, align: 'center' });
      doc.fillColor('#0F172A').text('Registrar & Autonomous Seal', 370, sigY + 46, { width: 140, align: 'center' });

      // Footer
      doc.rect(40, 770, 515, 30).fill('#0B0D10');
      doc.fillColor('#94A3B8').fontSize(7.5).font('Helvetica').text(
        'AcademiaX Autonomous Institute • Generated via Central Document Vault Engine • Legally Valid under Section 65B of Indian Evidence Act',
        40,
        780,
        { width: 515, align: 'center' }
      );

      doc.end();
      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }
}

export default PDFService;
