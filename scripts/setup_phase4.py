import sqlite3
import os
import json
from datetime import datetime

DB_PATH = 'data/academia_x.db'

def setup_phase4():
    print(f"Connecting to {DB_PATH} for Phase 4 setup...")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # 1. Create student_vault_documents
    cur.execute("""
        CREATE TABLE IF NOT EXISTS student_vault_documents (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            document_type TEXT NOT NULL,
            document_name TEXT NOT NULL,
            file_url TEXT NOT NULL,
            file_size_kb INTEGER DEFAULT 250,
            verification_status TEXT DEFAULT 'PENDING_REVIEW',
            verified_by TEXT,
            verified_at TEXT,
            uploaded_at TEXT NOT NULL,
            digilocker_uri TEXT,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # 2. Create certificate_requests
    cur.execute("""
        CREATE TABLE IF NOT EXISTS certificate_requests (
            id TEXT PRIMARY KEY,
            certificate_type TEXT NOT NULL,
            student_id TEXT NOT NULL,
            purpose TEXT NOT NULL,
            urgency TEXT DEFAULT 'STANDARD',
            status TEXT DEFAULT 'REQUESTED',
            requested_at TEXT NOT NULL,
            approved_by TEXT,
            approved_at TEXT,
            certificate_number TEXT,
            digital_signature_hash TEXT,
            qr_verification_url TEXT,
            pdf_url TEXT,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    print("✓ Phase 4 Tables created: student_vault_documents, certificate_requests")

    # 3. Seed Document Vault for 5 students
    vault_seed = [
        # Aryan Sharma (user-stu-01)
        ('doc-01-1', 'user-stu-01', 'CLASS_10_MARKSHEET', 'CBSE Secondary School Examination (Class X) Marksheet', '/uploads/documents/class10_aryan.pdf', 380, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-01 10:00:00', '2026-06-25 14:00:00', 'in.gov.digilocker:CBSE-X-2021-998812'),
        ('doc-01-2', 'user-stu-01', 'CLASS_12_MARKSHEET', 'CBSE Senior School Certificate Examination (Class XII)', '/uploads/documents/class12_aryan.pdf', 420, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-01 10:00:00', '2026-06-25 14:05:00', 'in.gov.digilocker:CBSE-XII-2023-441298'),
        ('doc-01-3', 'user-stu-01', 'AADHAAR_CARD', 'UIDAI Digital Identity e-Aadhaar Card', '/uploads/documents/aadhaar_aryan.pdf', 210, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-01 10:05:00', '2026-06-25 14:10:00', 'in.gov.uidai:9821-4412-8871'),
        ('doc-01-4', 'user-stu-01', 'TRANSFER_CERTIFICATE', 'Institutional School Leaving / Transfer Certificate', '/uploads/documents/tc_aryan.pdf', 310, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-01 10:05:00', '2026-06-25 14:15:00', None),

        # Sneha Patel (user-stu-02)
        ('doc-02-1', 'user-stu-02', 'CLASS_10_MARKSHEET', 'State Board SSC Class X Marksheet', '/uploads/documents/class10_sneha.pdf', 350, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-02 11:00:00', '2026-06-26 12:00:00', 'in.gov.digilocker:GSEB-X-2021-112233'),
        ('doc-02-2', 'user-stu-02', 'CLASS_12_MARKSHEET', 'State Board HSC Science Class XII Marksheet', '/uploads/documents/class12_sneha.pdf', 390, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-02 11:00:00', '2026-06-26 12:05:00', 'in.gov.digilocker:GSEB-XII-2023-556677'),

        # Rahul Verma (user-stu-03)
        ('doc-03-1', 'user-stu-03', 'CLASS_10_MARKSHEET', 'ICSE Class X Mark Statement', '/uploads/documents/class10_rahul.pdf', 340, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-03 14:30:00', '2026-06-27 15:00:00', 'in.gov.digilocker:CISCE-X-2022-778899'),
        ('doc-03-2', 'user-stu-03', 'INCOME_CERTIFICATE', 'Tehsildar Revenue Authority Annual Income Certificate', '/uploads/documents/income_cert_rahul.pdf', 290, 'PENDING_REVIEW', None, None, '2026-08-15 09:30:00', 'in.gov.edistrict:REV-2026-INC-8912'),

        # Priya Nair (user-stu-04)
        ('doc-04-1', 'user-stu-04', 'CLASS_12_MARKSHEET', 'CBSE Senior Secondary Marksheet (PCM)', '/uploads/documents/class12_priya.pdf', 410, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-04 16:00:00', '2026-06-28 10:00:00', 'in.gov.digilocker:CBSE-XII-2021-334455'),
        ('doc-04-2', 'user-stu-04', 'MIGRATION_CERTIFICATE', 'CBSE Inter-State Educational Migration Certificate', '/uploads/documents/migration_priya.pdf', 270, 'PENDING_REVIEW', None, None, '2026-08-01 11:45:00', None),

        # Vikram Malhotra (user-stu-05)
        ('doc-05-1', 'user-stu-05', 'CLASS_10_MARKSHEET', 'State Board Class X Matriculation Certificate', '/uploads/documents/class10_vikram.pdf', 360, 'VERIFIED_REGISTRAR', 'user-adm-01', '2026-07-05 12:00:00', '2026-06-29 16:30:00', 'in.gov.digilocker:MSBSHSE-X-2021-889900'),
    ]

    for d in vault_seed:
        cur.execute("""
            INSERT OR REPLACE INTO student_vault_documents (
                id, student_id, document_type, document_name, file_url, file_size_kb,
                verification_status, verified_by, verified_at, uploaded_at, digilocker_uri
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, d)
    print("✓ Student Vault documents seeded for all 5 students")

    # 4. Seed Certificate Requests & Issued Certificates
    cert_seed = [
        (
            'cert-01',
            'BONAFIDE',
            'user-stu-01',
            'Application for National Merit Scholarship Portal & Passport Verification',
            'STANDARD',
            'ISSUED',
            '2026-07-15 09:30:00',
            'user-adm-01',
            '2026-07-15 14:00:00',
            'CERT-2026-BON-1092',
            'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
            'http://localhost:5173/verify/cert/CERT-2026-BON-1092',
            '/uploads/certificates/cert_CERT-2026-BON-1092.pdf'
        ),
        (
            'cert-02',
            'NOC_INTERNSHIP',
            'user-stu-01',
            'Google Summer of Code & NVIDIA Applied AI Research Internship',
            'IMMEDIATE',
            'ISSUED',
            '2026-08-01 11:00:00',
            'user-adm-01',
            '2026-08-01 15:30:00',
            'CERT-2026-NOC-4481',
            'sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
            'http://localhost:5173/verify/cert/CERT-2026-NOC-4481',
            '/uploads/certificates/cert_CERT-2026-NOC-4481.pdf'
        ),
        (
            'cert-03',
            'CHARACTER_CONDUCT',
            'user-stu-02',
            'Higher Education Graduate Admissions & GRE Application',
            'STANDARD',
            'ISSUED',
            '2026-08-10 10:15:00',
            'user-adm-01',
            '2026-08-11 12:00:00',
            'CERT-2026-CHR-7712',
            'sha256:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
            'http://localhost:5173/verify/cert/CERT-2026-CHR-7712',
            '/uploads/certificates/cert_CERT-2026-CHR-7712.pdf'
        ),
        (
            'cert-04',
            'TUITION_FEE_ESTIMATE',
            'user-stu-03',
            'State Bank of India (SBI) Scholar Education Loan Sanction',
            'IMMEDIATE',
            'REQUESTED',
            '2026-09-01 14:20:00',
            None,
            None,
            None,
            None,
            None,
            None
        ),
        (
            'cert-05',
            'MEDIUM_OF_INSTRUCTION',
            'user-stu-04',
            'DAAD Germany Engineering Master Degree Application',
            'STANDARD',
            'REQUESTED',
            '2026-09-03 16:00:00',
            None,
            None,
            None,
            None,
            None,
            None
        ),
    ]

    for c in cert_seed:
        cur.execute("""
            INSERT OR REPLACE INTO certificate_requests (
                id, certificate_type, student_id, purpose, urgency, status,
                requested_at, approved_by, approved_at, certificate_number,
                digital_signature_hash, qr_verification_url, pdf_url
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, c)
    print("✓ Certificate requests & issued certificates seeded (Bonafide, NOC, Character, Loan Estimate)")

    conn.commit()
    conn.close()
    print("✓ Phase 4 Document Vault & Certificate Database Setup Completed Successfully!")

if __name__ == '__main__':
    setup_phase4()
