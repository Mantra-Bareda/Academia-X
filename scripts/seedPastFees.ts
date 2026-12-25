import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'data', 'academia_x.db');
const db = new Database(dbPath);

const pastSemesters = [
  {
    sem: 1,
    year: '2024-25',
    examFee: 3000,
    status: 'PAID',
    receipt: 'REC-2024-SEM1-1049',
    date: '2024-11-10 11:20:00',
  },
  {
    sem: 2,
    year: '2024-25',
    examFee: 3000,
    status: 'PAID',
    receipt: 'REC-2025-SEM2-2841',
    date: '2025-04-18 14:05:00',
  },
  {
    sem: 3,
    year: '2025-26',
    examFee: 3500,
    status: 'PAID',
    receipt: 'REC-2025-SEM3-5019',
    date: '2025-11-12 09:30:00',
  },
  {
    sem: 4,
    year: '2025-26',
    examFee: 3500,
    status: 'PAID',
    receipt: 'REC-2026-SEM4-7742',
    date: '2026-04-20 16:15:00',
  },
  {
    sem: 6,
    year: '2026-27',
    examFee: 3500,
    status: 'PENDING',
    receipt: null,
    date: null,
  },
];

const insertFee = db.prepare(`
  INSERT OR REPLACE INTO fee_records (
    id, student_id, semester, academic_year, tuition_fee, exam_fee,
    lab_fee, library_fee, total_amount, amount_paid, balance_due,
    status, payment_date, receipt_number
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const s of pastSemesters) {
  const isPending = s.status === 'PENDING';
  insertFee.run(
    `fee-sem${s.sem}-stu01`,
    'user-stu-01',
    s.sem,
    s.year,
    45000,
    s.examFee,
    8000,
    4000,
    isPending ? 60500 : 60500,
    isPending ? 0 : 60500,
    isPending ? 60500 : 0,
    s.status,
    s.date,
    s.receipt
  );

  insertFee.run(
    `fee-sem${s.sem}-stu02`,
    'user-stu-02',
    s.sem,
    s.year,
    45000,
    s.examFee,
    8000,
    4000,
    isPending ? 60500 : 60500,
    isPending ? 0 : 60500,
    isPending ? 60500 : 0,
    s.status,
    s.date,
    s.receipt ? s.receipt.replace('1049', '9001') : null
  );
}

console.log('Seeded fee records for sem 1, 2, 3, 4, 6 successfully!');
db.close();
