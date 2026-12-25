import sqlite3

def setup_phase1():
    db = sqlite3.connect(r'd:\Master_Folder\academia-x\data\academia_x.db')
    cursor = db.cursor()

    # 1. Lead Capture & CRM table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        source TEXT NOT NULL CHECK(source IN ('WEBSITE', 'META_ADS', 'WHATSAPP', 'WALK_IN', 'EDUCATION_CONSULTANT')),
        consultant_name TEXT,
        consultant_code TEXT,
        intended_program TEXT NOT NULL,
        intended_department TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'INQUIRY' CHECK(status IN ('INQUIRY', 'CONTACTED', 'COUNSELING', 'APPLICATION_SUBMITTED', 'ADMITTED', 'DROPPED')),
        notes TEXT,
        utm_source TEXT,
        utm_campaign TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
    ''')

    # 2. Admissions Applications & KYC
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS admission_applications (
        id TEXT PRIMARY KEY,
        lead_id TEXT,
        applicant_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        program_applied TEXT NOT NULL,
        department TEXT NOT NULL,
        twelfth_percentage REAL NOT NULL,
        entrance_exam_name TEXT,
        entrance_score REAL,
        category TEXT NOT NULL DEFAULT 'GENERAL' CHECK(category IN ('GENERAL', 'OBC', 'SC', 'ST', 'EWS', 'SPORTS_QUOTA')),
        composite_merit_score REAL NOT NULL,
        merit_rank INTEGER,
        application_fee_paid REAL NOT NULL DEFAULT 0,
        application_fee_status TEXT NOT NULL DEFAULT 'PENDING' CHECK(application_fee_status IN ('PENDING', 'PAID')),
        application_fee_receipt TEXT,
        kyc_aadhaar_last4 TEXT,
        digilocker_verified INTEGER NOT NULL DEFAULT 0,
        documents_verified INTEGER NOT NULL DEFAULT 0,
        anti_ragging_submitted INTEGER NOT NULL DEFAULT 0,
        medical_declaration_submitted INTEGER NOT NULL DEFAULT 0,
        blood_group TEXT,
        emergency_contact_phone TEXT,
        parent_name TEXT,
        parent_email TEXT,
        parent_phone TEXT,
        status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK(status IN ('DRAFT', 'SUBMITTED', 'VERIFIED', 'SEAT_OFFERED', 'SEAT_ACCEPTED', 'ENROLLED', 'REJECTED')),
        allocated_seat_category TEXT,
        seat_offer_deadline TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL
    )
    ''')

    # 3. Dynamic Seat Matrix by Department & Quota
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS seat_matrix (
        id TEXT PRIMARY KEY,
        department TEXT NOT NULL,
        program TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('GENERAL', 'OBC', 'SC', 'ST', 'EWS', 'SPORTS_QUOTA')),
        total_seats INTEGER NOT NULL,
        allocated_seats INTEGER NOT NULL DEFAULT 0,
        available_seats INTEGER NOT NULL,
        round_number INTEGER NOT NULL DEFAULT 1,
        UNIQUE(department, program, category, round_number)
    )
    ''')

    # 4. Counseling Rounds & Allotment Offers
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS counseling_allocations (
        id TEXT PRIMARY KEY,
        round_number INTEGER NOT NULL,
        application_id TEXT NOT NULL,
        applicant_name TEXT NOT NULL,
        department TEXT NOT NULL,
        allocated_category TEXT NOT NULL,
        merit_rank INTEGER NOT NULL,
        offer_status TEXT NOT NULL DEFAULT 'PROVISIONAL' CHECK(offer_status IN ('PROVISIONAL', 'ACCEPTED', 'REJECTED', 'ROLLED_OVER')),
        provisional_letter_number TEXT NOT NULL,
        acceptance_deadline TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (application_id) REFERENCES admission_applications(id) ON DELETE CASCADE
    )
    ''')

    # 5. Digital Brochures & Engagement Analytics
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS brochure_analytics (
        id TEXT PRIMARY KEY,
        lead_id TEXT NOT NULL,
        program TEXT NOT NULL,
        brochure_title TEXT NOT NULL,
        view_count INTEGER NOT NULL DEFAULT 1,
        downloads_count INTEGER NOT NULL DEFAULT 0,
        dwell_time_seconds INTEGER NOT NULL DEFAULT 45,
        last_viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
    )
    ''')

    # 1. Seed Seat Matrix
    seats = [
        ('sm-cse-gen', 'Computer Science & Engineering (AI)', 'B.Tech in Artificial Intelligence', 'GENERAL', 30, 2, 28, 1),
        ('sm-cse-obc', 'Computer Science & Engineering (AI)', 'B.Tech in Artificial Intelligence', 'OBC', 15, 1, 14, 1),
        ('sm-cse-sc', 'Computer Science & Engineering (AI)', 'B.Tech in Artificial Intelligence', 'SC', 8, 1, 7, 1),
        ('sm-cse-st', 'Computer Science & Engineering (AI)', 'B.Tech in Artificial Intelligence', 'ST', 4, 0, 4, 1),
        ('sm-cse-ews', 'Computer Science & Engineering (AI)', 'B.Tech in Artificial Intelligence', 'EWS', 6, 0, 6, 1),
        ('sm-ece-gen', 'Electronics & Communication Engineering', 'B.Tech in VLSI & Embedded Systems', 'GENERAL', 25, 0, 25, 1),
        ('sm-me-gen', 'Mechanical Engineering', 'B.Tech in Robotics & Automation', 'GENERAL', 20, 0, 20, 1)
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO seat_matrix (id, department, program, category, total_seats, allocated_seats, available_seats, round_number)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', seats)

    # 2. Seed Leads (Recruitment CRM)
    leads = [
        ('lead-001', 'Rohan Verma', 'rohan.verma@example.com', '+91 98765 43210', 'META_ADS', 'EduPath India', 'CONS-DL-101', 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 'COUNSELING', 'Interested in GPU Computing lab and placement record.', 'meta_campaign_btech26', 'ad_set_delhi_ncr'),
        ('lead-002', 'Ananya Deshmukh', 'ananya.d@example.com', '+91 98220 12345', 'WEBSITE', None, None, 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 'APPLICATION_SUBMITTED', 'Enquired through official portal query form.', 'organic_search', 'direct'),
        ('lead-003', 'Vikramaditya Rao', 'vikram.rao@example.com', '+91 94401 56789', 'WHATSAPP', None, None, 'B.Tech in VLSI & Embedded Systems', 'Electronics & Communication Engineering', 'INQUIRY', 'WhatsApp bot chat about syllabus accreditation.', 'wa_click_to_chat', 'telangana_hs_campaign'),
        ('lead-004', 'Pooja Iyer', 'pooja.iyer@example.com', '+91 97910 88765', 'EDUCATION_CONSULTANT', 'Global EdTech Partners', 'CONS-BLR-022', 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 'ADMITTED', 'Direct referral by Bangalore counselor.', 'consultant_portal', 'quota_counseling'),
        ('lead-005', 'Manish Gupta', 'manish.g@example.com', '+91 91234 56780', 'WALK_IN', None, None, 'B.Tech in Robotics & Automation', 'Mechanical Engineering', 'CONTACTED', 'Visited campus reception with parents for laboratory tour.', 'campus_walk_in', 'open_house_2026')
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO leads (id, full_name, email, phone, source, consultant_name, consultant_code, intended_program, intended_department, status, notes, utm_source, utm_campaign)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', leads)

    # 3. Seed Admission Applications
    apps = [
        ('app-001', 'lead-001', 'Rohan Verma', 'rohan.verma@example.com', '+91 98765 43210', 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 94.5, 'JEE Main 2026', 97.2, 'GENERAL', 96.12, 1, 1500, 'PAID', 'APP-REC-2026-001', '4589', 1, 1, 1, 1, 'B+', '+91 98765 43211', 'Suresh Verma', 'suresh.verma@example.com', '+91 98765 43212', 'SEAT_OFFERED', 'GENERAL', '2026-11-30 23:59:59'),
        ('app-002', 'lead-002', 'Ananya Deshmukh', 'ananya.d@example.com', '+91 98220 12345', 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 92.0, 'MHT-CET 2026', 95.8, 'OBC', 94.28, 2, 1500, 'PAID', 'APP-REC-2026-002', '6712', 1, 1, 1, 1, 'O+', '+91 98220 12346', 'Dilip Deshmukh', 'dilip.d@example.com', '+91 98220 12347', 'SEAT_OFFERED', 'OBC', '2026-11-30 23:59:59'),
        ('app-003', 'lead-003', 'Vikramaditya Rao', 'vikram.rao@example.com', '+91 94401 56789', 'B.Tech in VLSI & Embedded Systems', 'Electronics & Communication Engineering', 88.5, 'TS EAMCET 2026', 91.0, 'GENERAL', 90.00, 3, 1500, 'PAID', 'APP-REC-2026-003', '8901', 1, 1, 0, 0, 'A+', '+91 94401 56790', 'V. N. Rao', 'vn.rao@example.com', '+91 94401 56791', 'VERIFIED', None, None),
        ('app-004', 'lead-004', 'Pooja Iyer', 'pooja.iyer@example.com', '+91 97910 88765', 'B.Tech in Artificial Intelligence', 'Computer Science & Engineering (AI)', 96.0, 'JEE Main 2026', 98.5, 'GENERAL', 97.50, 4, 1500, 'PAID', 'APP-REC-2026-004', '1122', 1, 1, 1, 1, 'AB+', '+91 97910 88766', 'K. Iyer', 'k.iyer@example.com', '+91 97910 88767', 'ENROLLED', 'GENERAL', '2026-11-15 23:59:59'),
        ('app-005', 'lead-005', 'Manish Gupta', 'manish.g@example.com', '+91 91234 56780', 'B.Tech in Robotics & Automation', 'Mechanical Engineering', 81.0, 'JEE Main 2026', 84.0, 'SC', 82.80, 5, 0, 'PENDING', None, '9934', 0, 0, 0, 0, 'O-', '+91 91234 56781', 'Ramesh Gupta', 'ramesh.g@example.com', '+91 91234 56782', 'SUBMITTED', None, None)
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO admission_applications (
        id, lead_id, applicant_name, email, phone, program_applied, department,
        twelfth_percentage, entrance_exam_name, entrance_score, category,
        composite_merit_score, merit_rank, application_fee_paid, application_fee_status,
        application_fee_receipt, kyc_aadhaar_last4, digilocker_verified, documents_verified,
        anti_ragging_submitted, medical_declaration_submitted, blood_group, emergency_contact_phone,
        parent_name, parent_email, parent_phone, status, allocated_seat_category, seat_offer_deadline
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', apps)

    # 4. Seed Counseling Allocations
    allocations = [
        ('alloc-001', 1, 'app-001', 'Rohan Verma', 'Computer Science & Engineering (AI)', 'GENERAL', 1, 'PROVISIONAL', 'PROV-ALLOT-CSE-2026-001', '2026-11-30 23:59:59'),
        ('alloc-002', 1, 'app-002', 'Ananya Deshmukh', 'Computer Science & Engineering (AI)', 'OBC', 2, 'PROVISIONAL', 'PROV-ALLOT-CSE-2026-002', '2026-11-30 23:59:59'),
        ('alloc-004', 1, 'app-004', 'Pooja Iyer', 'Computer Science & Engineering (AI)', 'GENERAL', 4, 'ACCEPTED', 'PROV-ALLOT-CSE-2026-004', '2026-11-15 23:59:59')
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO counseling_allocations (id, round_number, application_id, applicant_name, department, allocated_category, merit_rank, offer_status, provisional_letter_number, acceptance_deadline)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', allocations)

    # 5. Seed Brochure Analytics
    brochures = [
        ('brochure-001', 'lead-001', 'B.Tech in Artificial Intelligence', 'AI & Data Science Curriculum Directive 2026-27', 6, 2, 140),
        ('brochure-002', 'lead-002', 'B.Tech in Artificial Intelligence', 'AI & Data Science Curriculum Directive 2026-27', 4, 1, 95),
        ('brochure-003', 'lead-003', 'B.Tech in VLSI & Embedded Systems', 'VLSI & Chip Design Innovation Prospectus', 2, 0, 50),
        ('brochure-004', 'lead-004', 'B.Tech in Artificial Intelligence', 'AI & Data Science Curriculum Directive 2026-27', 8, 3, 210),
        ('brochure-005', 'lead-005', 'B.Tech in Robotics & Automation', 'Robotics & Industry 4.0 Prospectus', 1, 0, 30)
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO brochure_analytics (id, lead_id, program, brochure_title, view_count, downloads_count, dwell_time_seconds)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', brochures)

    # Seed additional mock students across different departments
    mock_users = [
        ('user-stu-03', 'rahul.mehta@college.ac.in', '25ENG3ECE1010', 'Rahul Mehta', 'STUDENT', 'Electronics & Communication Engineering', 3, 'A'),
        ('user-stu-04', 'tanvi.sharma@college.ac.in', '25ENG3ME1015', 'Tanvi Sharma', 'STUDENT', 'Mechanical Engineering', 5, 'B'),
        ('user-stu-05', 'aditya.nair@college.ac.in', '25ENG3CIV1020', 'Aditya Nair', 'STUDENT', 'Civil Engineering', 1, 'A'),
        ('user-hod-02', 'hod.ece@college.ac.in', 'HOD-ECE-002', 'Dr. Arvind Swaminathan', 'HOD', 'Electronics & Communication Engineering', None, None),
        ('user-fac-02', 'fac.me@college.ac.in', 'FAC-ME-015', 'Prof. Sunil Kulkarni', 'FACULTY', 'Mechanical Engineering', None, None)
    ]

    cursor.execute("SELECT password_hash FROM users WHERE role = 'ADMINISTRATOR' LIMIT 1")
    row = cursor.fetchone()
    p_hash = row[0] if row else '$2a$10$w09ZqWqH8vTbgzR6kP1aZeC25h5R8QjQ7O6p1LwQ7zHw5u9ZqWqH8'

    for uid, email, enr, name, role, dept, sem, sec in mock_users:
        cursor.execute('SELECT id FROM users WHERE id = ? OR email = ?', (uid, email))
        if not cursor.fetchone():
            cursor.execute('''
            INSERT INTO users (id, email, enrollment_id, password_hash, full_name, role, department, semester, section, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            ''', (uid, email, enr, p_hash, name, role, dept, sem, sec))

    db.commit()
    db.close()
    print("SUCCESS: Phase 1 setup executed completely!")

if __name__ == '__main__':
    setup_phase1()
