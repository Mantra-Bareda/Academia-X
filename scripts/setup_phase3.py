import sqlite3
import os
import json
from datetime import datetime, timedelta

DB_PATH = 'data/academia_x.db'

def setup_phase3():
    print(f"Connecting to {DB_PATH} for Phase 3 setup...")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # 1. Ensure multi-department users exist (5 students, 3 teachers, 2 HODs, 1 Admin)
    users_data = [
        # Students
        ('user-stu-01', 'aryan.sharma@college.ac.in', '25ENG3CAI1025', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Aryan Sharma', 'STUDENT', 'Computer Science & Engineering (AI)', 5, 'A', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=128&q=80', 1),
        ('user-stu-02', 'sneha.patel@college.ac.in', '25ENG3CAI1026', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Sneha Patel', 'STUDENT', 'Computer Science & Engineering (AI)', 5, 'A', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80', 1),
        ('user-stu-03', 'rahul.verma@college.ac.in', '25ENG3ECE1008', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Rahul Verma', 'STUDENT', 'Electronics & Communication Engineering', 3, 'B', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&q=80', 1),
        ('user-stu-04', 'priya.nair@college.ac.in', '25ENG3MEC1015', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Priya Nair', 'STUDENT', 'Mechanical Engineering', 7, 'A', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=128&q=80', 1),
        ('user-stu-05', 'vikram.malhotra@college.ac.in', '25ENG3CIV1020', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Vikram Malhotra', 'STUDENT', 'Civil Engineering', 5, 'A', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80', 1),
        ('user-stu-mwro4t6w', 'aakash.singhania@college.ac.in', '25ENG3CAI1099', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Aakash Singhania', 'STUDENT', 'Computer Science & Engineering (AI)', 1, 'C', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=128&q=80', 1),
        # Faculty
        ('user-fac-01', 'radhika.nair@college.ac.in', 'FAC-CSE-042', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Dr. Radhika Nair', 'FACULTY', 'Computer Science & Engineering', None, None, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=128&q=80', 1),
        ('user-fac-02', 'sunil.kulkarni@college.ac.in', 'FAC-ECE-019', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Prof. Sunil Kulkarni', 'FACULTY', 'Electronics & Communication Engineering', None, None, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=128&q=80', 1),
        ('user-fac-03', 'arvind.swaminathan@college.ac.in', 'FAC-MEC-007', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Dr. Arvind Swaminathan', 'FACULTY', 'Mechanical Engineering', None, None, 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=128&q=80', 1),
        # HODs
        ('user-hod-01', 'ks.venkatesh@college.ac.in', 'HOD-CSE-001', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Prof. K. S. Venkatesh', 'HOD', 'Computer Science & Engineering', None, None, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=128&q=80', 1),
        ('user-hod-02', 'meenakshi.sundaram@college.ac.in', 'HOD-ECE-002', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Dr. Meenakshi Sundaram', 'HOD', 'Electronics & Communication Engineering', None, None, 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=128&q=80', 1),
        # Admin
        ('user-adm-01', 'admin@college.ac.in', 'ADM-INST-001', '$2a$10$vW2z0nXZSqeH7ElI1oH8d.7/zUMUSx6YaueUyKloiegvx/TxBgNQm', 'Dr. S. Ramanujan', 'ADMINISTRATOR', 'Academic Administration', None, None, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=128&q=80', 1),
    ]

    for u in users_data:
        cur.execute("""
            INSERT OR REPLACE INTO users (id, email, enrollment_id, password_hash, full_name, role, department, semester, section, avatar_url, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, u)
    print("✓ Users synced (6 students, 3 faculty, 2 HODs, 1 Admin)")

    # 2. Create Phase 3 Tables
    # A. fee_installments
    cur.execute("""
        CREATE TABLE IF NOT EXISTS fee_installments (
            id TEXT PRIMARY KEY,
            fee_record_id TEXT NOT NULL,
            student_id TEXT NOT NULL,
            installment_number INTEGER NOT NULL,
            title TEXT NOT NULL,
            amount REAL NOT NULL,
            due_date TEXT NOT NULL,
            paid_amount REAL DEFAULT 0,
            status TEXT DEFAULT 'PENDING',
            paid_date TEXT,
            receipt_number TEXT,
            FOREIGN KEY (fee_record_id) REFERENCES fee_records(id),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # B. scholarship_concessions
    cur.execute("""
        CREATE TABLE IF NOT EXISTS scholarship_concessions (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            scholarship_name TEXT NOT NULL,
            concession_type TEXT NOT NULL,
            waiver_percentage REAL NOT NULL,
            waiver_amount REAL NOT NULL,
            status TEXT DEFAULT 'SUBMITTED',
            applied_semester INTEGER NOT NULL,
            academic_year TEXT NOT NULL,
            income_bracket TEXT,
            cgpa REAL,
            documents_url TEXT,
            remarks TEXT,
            applied_at TEXT NOT NULL,
            reviewed_by TEXT,
            reviewed_at TEXT,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # C. late_fee_accruals
    cur.execute("""
        CREATE TABLE IF NOT EXISTS late_fee_accruals (
            id TEXT PRIMARY KEY,
            fee_record_id TEXT NOT NULL,
            student_id TEXT NOT NULL,
            installment_id TEXT,
            days_overdue INTEGER NOT NULL,
            daily_rate REAL DEFAULT 50.0,
            accrued_penalty REAL NOT NULL,
            waived_amount REAL DEFAULT 0.0,
            net_payable REAL NOT NULL,
            status TEXT DEFAULT 'ACCRUED',
            waiver_reason TEXT,
            waived_by TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (fee_record_id) REFERENCES fee_records(id),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # D. financial_ledger_entries (Tally & SAP Daybook)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS financial_ledger_entries (
            id TEXT PRIMARY KEY,
            voucher_number TEXT NOT NULL,
            voucher_type TEXT NOT NULL,
            voucher_date TEXT NOT NULL,
            student_id TEXT NOT NULL,
            enrollment_id TEXT NOT NULL,
            student_name TEXT NOT NULL,
            department TEXT NOT NULL,
            debit_account TEXT NOT NULL,
            credit_account TEXT NOT NULL,
            amount REAL NOT NULL,
            narration TEXT NOT NULL,
            payment_channel TEXT DEFAULT 'ONLINE_GATEWAY',
            transaction_ref TEXT,
            exported_to_tally INTEGER DEFAULT 0,
            exported_to_sap INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)

    print("✓ Phase 3 Tables created: fee_installments, scholarship_concessions, late_fee_accruals, financial_ledger_entries")

    # 3. Seed Fee Records for all 5 Students
    # Sem V fee standard: ₹65,000 Tuition + ₹7,500 Lab + ₹3,000 Library + ₹2,500 Exam = ₹78,000 Total
    students_fee_plan = [
        {
            'fee_id': 'fee-stu-01-sem5',
            'student_id': 'user-stu-01',
            'semester': 5,
            'academic_year': '2026-27',
            'tuition': 65000,
            'lab': 7500,
            'lib': 3000,
            'exam': 2500,
            'total': 78000,
            'paid': 52000,
            'balance': 26000,
            'status': 'PARTIAL',
            'payment_date': '2026-07-20 11:30:00',
            'receipt': 'REC-2026-SEM5-8492',
            'installments': [
                ('inst-01-1', 1, 'Tranche 1: Enrollment & Tuition Deposit', 26000, '2026-07-15', 26000, 'PAID', '2026-07-14 10:15:00', 'REC-2026-TR1-1001'),
                ('inst-01-2', 2, 'Tranche 2: Mid-Semester Academic & Lab Fees', 26000, '2026-09-15', 26000, 'PAID', '2026-07-20 11:30:00', 'REC-2026-SEM5-8492'),
                ('inst-01-3', 3, 'Tranche 3: Final Examination & Library Dues', 26000, '2026-11-30', 0, 'PENDING', None, None),
            ]
        },
        {
            'fee_id': 'fee-stu-02-sem5',
            'student_id': 'user-stu-02',
            'semester': 5,
            'academic_year': '2026-27',
            'tuition': 65000,
            'lab': 7500,
            'lib': 3000,
            'exam': 2500,
            'total': 78000,
            'paid': 78000,
            'balance': 0,
            'status': 'PAID',
            'payment_date': '2026-07-10 14:20:00',
            'receipt': 'REC-2026-SEM5-9912',
            'installments': [
                ('inst-02-1', 1, 'Tranche 1: Enrollment & Tuition Deposit', 26000, '2026-07-15', 26000, 'PAID', '2026-07-10 14:20:00', 'REC-2026-SEM5-9912'),
                ('inst-02-2', 2, 'Tranche 2: Mid-Semester Academic & Lab Fees', 26000, '2026-09-15', 26000, 'PAID', '2026-07-10 14:20:00', 'REC-2026-SEM5-9912'),
                ('inst-02-3', 3, 'Tranche 3: Final Examination & Library Dues', 26000, '2026-11-30', 26000, 'PAID', '2026-07-10 14:20:00', 'REC-2026-SEM5-9912'),
            ]
        },
        {
            'fee_id': 'fee-stu-03-sem3',
            'student_id': 'user-stu-03',
            'semester': 3,
            'academic_year': '2026-27',
            'tuition': 60000,
            'lab': 7000,
            'lib': 3000,
            'exam': 2500,
            'total': 72500,
            'paid': 24000,
            'balance': 48500,
            'status': 'PARTIAL',
            'payment_date': '2026-08-01 09:45:00',
            'receipt': 'REC-2026-SEM3-4410',
            'installments': [
                ('inst-03-1', 1, 'Tranche 1: Core Tuition Deposit', 24000, '2026-08-01', 24000, 'PAID', '2026-08-01 09:45:00', 'REC-2026-SEM3-4410'),
                ('inst-03-2', 2, 'Tranche 2: ECE Hardware Lab & Testing Kit', 24250, '2026-10-15', 0, 'OVERDUE', None, None),
                ('inst-03-3', 3, 'Tranche 3: End-Term Exam & Board Clearance', 24250, '2026-12-05', 0, 'PENDING', None, None),
            ]
        },
        {
            'fee_id': 'fee-stu-04-sem7',
            'student_id': 'user-stu-04',
            'semester': 7,
            'academic_year': '2026-27',
            'tuition': 68000,
            'lab': 8000,
            'lib': 3000,
            'exam': 3000,
            'total': 82000,
            'paid': 0,
            'balance': 82000,
            'status': 'PENDING',
            'payment_date': None,
            'receipt': None,
            'installments': [
                ('inst-04-1', 1, 'Tranche 1: Final Year Core Tuition', 27000, '2026-08-10', 0, 'OVERDUE', None, None),
                ('inst-04-2', 2, 'Tranche 2: Capstone Design & CAD Studio', 27500, '2026-10-20', 0, 'OVERDUE', None, None),
                ('inst-04-3', 3, 'Tranche 3: Convocation & Placement Dues', 27500, '2026-12-10', 0, 'PENDING', None, None),
            ]
        },
        {
            'fee_id': 'fee-stu-05-sem5',
            'student_id': 'user-stu-05',
            'semester': 5,
            'academic_year': '2026-27',
            'tuition': 62000,
            'lab': 6500,
            'lib': 3000,
            'exam': 2500,
            'total': 74000,
            'paid': 74000,
            'balance': 0,
            'status': 'PAID',
            'payment_date': '2026-07-25 16:10:00',
            'receipt': 'REC-2026-SEM5-7123',
            'installments': [
                ('inst-05-1', 1, 'Tranche 1: Civil Surveying Lab & Tuition', 37000, '2026-07-30', 37000, 'PAID', '2026-07-25 16:10:00', 'REC-2026-SEM5-7123'),
                ('inst-05-2', 2, 'Tranche 2: Structural Analysis & Exam Clearance', 37000, '2026-10-30', 37000, 'PAID', '2026-07-25 16:10:00', 'REC-2026-SEM5-7123'),
            ]
        },
    ]

    for p in students_fee_plan:
        cur.execute("""
            INSERT OR REPLACE INTO fee_records (
                id, student_id, semester, academic_year, tuition_fee, exam_fee, lab_fee, library_fee,
                total_amount, amount_paid, balance_due, status, payment_date, receipt_number
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            p['fee_id'], p['student_id'], p['semester'], p['academic_year'], p['tuition'], p['exam'],
            p['lab'], p['lib'], p['total'], p['paid'], p['balance'], p['status'], p['payment_date'], p['receipt']
        ))

        # Insert installments
        for inst in p['installments']:
            cur.execute("""
                INSERT OR REPLACE INTO fee_installments (
                    id, fee_record_id, student_id, installment_number, title, amount, due_date, paid_amount, status, paid_date, receipt_number
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (inst[0], p['fee_id'], p['student_id'], inst[1], inst[2], inst[3], inst[4], inst[5], inst[6], inst[7], inst[8]))

    print("✓ Fee records and installments seeded for all 5 students")

    # 4. Seed Scholarship & Concession Applications
    scholarships_seed = [
        (
            'schol-01',
            'user-stu-01',
            'AICTE Pragati Merit Fellowship',
            'MERIT',
            25.0,
            16250.0,
            'APPROVED_FINANCE',
            5,
            '2026-27',
            'General Merit (>8.5 CGPA)',
            8.92,
            '/uploads/documents/merit_transcript_aryan.pdf',
            'Approved by Finance Board: 25% Tuition Waiver applied to Sem V.',
            '2026-07-05 10:00:00',
            'user-adm-01',
            '2026-07-12 15:30:00'
        ),
        (
            'schol-02',
            'user-stu-03',
            'Dr. APJ Abdul Kalam Means-cum-Merit Concession',
            'MEANS_NEED_BASED',
            50.0,
            30000.0,
            'VERIFIED_BY_HOD',
            3,
            '2026-27',
            'Annual Income < ₹2.5 LPA',
            8.15,
            '/uploads/documents/income_cert_rahul.pdf',
            'Income certificate verified by ECE HOD Dr. Meenakshi. Awaiting final bursar credit.',
            '2026-08-15 11:20:00',
            'user-hod-02',
            '2026-08-20 16:00:00'
        ),
        (
            'schol-03',
            'user-stu-04',
            'State Women in Engineering STEM Grant',
            'MERIT',
            40.0,
            27200.0,
            'SUBMITTED',
            7,
            '2026-27',
            'State DTE Category A',
            9.12,
            '/uploads/documents/stem_grant_priya.pdf',
            'Application submitted. Pending HOD academic validation.',
            '2026-09-02 14:10:00',
            None,
            None
        ),
    ]

    for s in scholarships_seed:
        cur.execute("""
            INSERT OR REPLACE INTO scholarship_concessions (
                id, student_id, scholarship_name, concession_type, waiver_percentage, waiver_amount,
                status, applied_semester, academic_year, income_bracket, cgpa, documents_url, remarks,
                applied_at, reviewed_by, reviewed_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, s)
    print("✓ Scholarship concessions seeded (Approved, Verified, Submitted)")

    # 5. Seed Late Fee Accruals
    late_fees_seed = [
        ('late-01', 'fee-stu-03-sem3', 'user-stu-03', 'inst-03-2', 38, 50.0, 1900.0, 0.0, 1900.0, 'ACCRUED', None, None, '2026-10-16 00:00:00'),
        ('late-02', 'fee-stu-04-sem7', 'user-stu-04', 'inst-04-1', 104, 50.0, 5200.0, 1200.0, 4000.0, 'PARTIAL_WAIVER', 'Medical hardship waiver granted by Dean', 'user-adm-01', '2026-08-11 00:00:00'),
    ]

    for lf in late_fees_seed:
        cur.execute("""
            INSERT OR REPLACE INTO late_fee_accruals (
                id, fee_record_id, student_id, installment_id, days_overdue, daily_rate, accrued_penalty,
                waived_amount, net_payable, status, waiver_reason, waived_by, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, lf)
    print("✓ Late fee accruals seeded")

    # 6. Seed Financial Ledger Entries (Tally & SAP Daybook)
    ledger_entries = [
        (
            'vch-001', 'TXN-2026-07-001', 'RECEIPT', '2026-07-10 14:20:00', 'user-stu-02', '25ENG3CAI1026', 'Sneha Patel',
            'Computer Science & Engineering (AI)', 'HDFC Current A/c 502000192831', 'Tuition Fee Collection A/c', 78000.0,
            'Full Sem V fee settlement via NetBanking HDFC (REC-2026-SEM5-9912)', 'NETBANKING', 'HDFC99823102', 1, 1, '2026-07-10 14:20:00'
        ),
        (
            'vch-002', 'TXN-2026-07-002', 'RECEIPT', '2026-07-14 10:15:00', 'user-stu-01', '25ENG3CAI1025', 'Aryan Sharma',
            'Computer Science & Engineering (AI)', 'Razorpay UPI Clearing A/c', 'Tuition Fee Collection A/c', 26000.0,
            'Sem V Tranche 1 Payment via UPI (REC-2026-TR1-1001)', 'UPI_QR', 'UPI202607149021', 1, 0, '2026-07-14 10:15:00'
        ),
        (
            'vch-003', 'TXN-2026-07-003', 'RECEIPT', '2026-07-20 11:30:00', 'user-stu-01', '25ENG3CAI1025', 'Aryan Sharma',
            'Computer Science & Engineering (AI)', 'SBI Core Collection A/c 3012908819', 'Lab & Academic Dues A/c', 26000.0,
            'Sem V Tranche 2 Mid-Term Fee via Debit Card (REC-2026-SEM5-8492)', 'DEBIT_CARD', 'POS8492109', 1, 1, '2026-07-20 11:30:00'
        ),
        (
            'vch-004', 'TXN-2026-07-004', 'RECEIPT', '2026-07-25 16:10:00', 'user-stu-05', '25ENG3CIV1020', 'Vikram Malhotra',
            'Civil Engineering', 'HDFC Current A/c 502000192831', 'Tuition Fee Collection A/c', 74000.0,
            'Full Year Structural Engineering Fee Payment (REC-2026-SEM5-7123)', 'NETBANKING', 'HDFC7123001', 0, 0, '2026-07-25 16:10:00'
        ),
        (
            'vch-005', 'TXN-2026-08-005', 'RECEIPT', '2026-08-01 09:45:00', 'user-stu-03', '25ENG3ECE1008', 'Rahul Verma',
            'Electronics & Communication Engineering', 'Razorpay UPI Clearing A/c', 'Tuition Fee Collection A/c', 24000.0,
            'Sem 3 Tranche 1 Payment via GPay (REC-2026-SEM3-4410)', 'UPI_QR', 'UPI441098201', 0, 0, '2026-08-01 09:45:00'
        ),
    ]

    for le in ledger_entries:
        cur.execute("""
            INSERT OR REPLACE INTO financial_ledger_entries (
                id, voucher_number, voucher_type, voucher_date, student_id, enrollment_id, student_name,
                department, debit_account, credit_account, amount, narration, payment_channel,
                transaction_ref, exported_to_tally, exported_to_sap, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, le)
    print("✓ Financial ledger daybook seeded with 5 transaction vouchers")

    conn.commit()
    conn.close()
    print("✓ Phase 3 Financial Database Setup Successfully Completed!")

if __name__ == '__main__':
    setup_phase3()
