import Database from 'better-sqlite3';
import path from 'path';
import { PDFService } from '../server/services/pdfService';

async function testPdf() {
  const dbPath = path.resolve(process.cwd(), 'data', 'academia_x.db');
  const db = new Database(dbPath);

  // Test Semester 5 (Paid)
  const student = db.prepare('SELECT * FROM users WHERE id = ?').get('user-stu-01');
  const fee5 = db.prepare('SELECT * FROM fee_records WHERE student_id = ? AND semester = 5').get('user-stu-01');
  console.log('Student:', student.full_name);
  console.log('Fee Sem 5:', fee5);

  const out5 = path.resolve(process.cwd(), 'uploads', 'examforms', 'test_sem5.pdf');
  await PDFService.generateExamFormPDF(
    {
      fullName: student.full_name,
      enrollmentId: student.enrollment_id,
      department: student.department,
      semester: 5,
      section: 'A',
      academicYear: '2026-27',
    },
    {
      examType: 'Semester 5 Final Examination',
      examFee: fee5.exam_fee,
      feeStatus: fee5.status,
      receiptNumber: fee5.receipt_number,
      paymentDate: fee5.payment_date,
      formNumber: `EXAM-FORM-SEM5-${student.enrollment_id.slice(-4)}`,
      submissionDate: '17 Nov 2026',
    },
    [
      { courseCode: 'CS501', courseTitle: 'Deep Learning & Neural Architectures', credits: 4, category: 'Program Core' },
      { courseCode: 'CS502', courseTitle: 'Design & Analysis of Algorithms', credits: 4, category: 'Program Core' },
      { courseCode: 'CS503', courseTitle: 'Database Engineering & Distributed Systems', credits: 3, category: 'Program Core' },
      { courseCode: 'CS504', courseTitle: 'Operating Systems & System Programming', credits: 4, category: 'Program Core' },
      { courseCode: 'CS505', courseTitle: 'Artificial Intelligence & Knowledge Systems', credits: 3, category: 'Program Core' },
    ],
    out5
  );
  console.log('Generated test_sem5.pdf successfully at', out5);

  // Test Semester 6 (Pending)
  const fee6 = db.prepare('SELECT * FROM fee_records WHERE student_id = ? AND semester = 6').get('user-stu-01');
  console.log('Fee Sem 6:', fee6);

  const out6 = path.resolve(process.cwd(), 'uploads', 'examforms', 'test_sem6.pdf');
  await PDFService.generateExamFormPDF(
    {
      fullName: student.full_name,
      enrollmentId: student.enrollment_id,
      department: student.department,
      semester: 6,
      section: 'A',
      academicYear: '2026-27',
    },
    {
      examType: 'Semester 6 Final Examination',
      examFee: fee6.exam_fee,
      feeStatus: fee6.status,
      receiptNumber: fee6.receipt_number,
      paymentDate: fee6.payment_date,
      formNumber: `EXAM-FORM-SEM6-${student.enrollment_id.slice(-4)}`,
      submissionDate: '17 Nov 2026',
    },
    [
      { courseCode: 'CS601', courseTitle: 'Cloud Computing & Distributed DevOps', credits: 4, category: 'Program Core' },
      { courseCode: 'CS602', courseTitle: 'Cryptography & Network Security', credits: 4, category: 'Program Core' },
      { courseCode: 'CS603', courseTitle: 'Natural Language Processing & LLMs', credits: 3, category: 'Professional Elective' },
      { courseCode: 'CS604', courseTitle: 'Compiler Design & Program Analysis', credits: 4, category: 'Program Core' },
      { courseCode: 'CS605', courseTitle: 'Full-Stack Web Engineering', credits: 3, category: 'Professional Elective' },
    ],
    out6
  );
  console.log('Generated test_sem6.pdf successfully at', out6);
}

testPdf().catch(console.error);
