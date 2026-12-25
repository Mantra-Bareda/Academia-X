import sqlite3
import os
import json

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'academia_x.db')

def setup_phase6():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    print("Setting up Phase 6: Placement, ATS Resume Builder & Alumni Network...")

    # 1. Placement Companies
    cur.execute("""
        CREATE TABLE IF NOT EXISTS placement_companies (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            logo_url TEXT,
            industry TEXT NOT NULL,
            website TEXT,
            tier TEXT DEFAULT 'TIER_1',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # 2. Placement Drives
    cur.execute("""
        CREATE TABLE IF NOT EXISTS placement_drives (
            id TEXT PRIMARY KEY,
            company_id TEXT NOT NULL,
            role_title TEXT NOT NULL,
            job_description TEXT NOT NULL,
            job_location TEXT NOT NULL,
            package_lpa REAL NOT NULL,
            min_cgpa REAL DEFAULT 7.0,
            allowed_branches TEXT NOT NULL, -- JSON array of strings
            max_backlogs INTEGER DEFAULT 0,
            deadline_date TEXT NOT NULL,
            drive_date TEXT NOT NULL,
            status TEXT DEFAULT 'ACTIVE', -- 'UPCOMING', 'ACTIVE', 'COMPLETED'
            FOREIGN KEY (company_id) REFERENCES placement_companies(id)
        )
    """)

    # 3. Placement Applications
    cur.execute("""
        CREATE TABLE IF NOT EXISTS placement_applications (
            id TEXT PRIMARY KEY,
            drive_id TEXT NOT NULL,
            student_id TEXT NOT NULL,
            applied_at TEXT NOT NULL,
            current_round TEXT DEFAULT 'SCREENING', -- 'SCREENING', 'OA', 'TECH_1', 'TECH_2', 'HR', 'OFFER'
            status TEXT DEFAULT 'APPLIED', -- 'APPLIED', 'SHORTLISTED', 'TECHNICAL_ROUND', 'HR_ROUND', 'OFFERED', 'REJECTED'
            offer_letter_url TEXT,
            reviewer_notes TEXT,
            FOREIGN KEY (drive_id) REFERENCES placement_drives(id),
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # 4. Student Resumes & ATS Profiler
    cur.execute("""
        CREATE TABLE IF NOT EXISTS student_resumes (
            id TEXT PRIMARY KEY,
            student_id TEXT UNIQUE NOT NULL,
            headline TEXT NOT NULL,
            summary TEXT NOT NULL,
            skills_json TEXT NOT NULL, -- JSON array of skill strings
            experience_json TEXT NOT NULL, -- JSON array of objects
            projects_json TEXT NOT NULL, -- JSON array of objects
            education_json TEXT NOT NULL, -- JSON array of objects
            ats_score INTEGER DEFAULT 85,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # 5. Alumni Directory
    cur.execute("""
        CREATE TABLE IF NOT EXISTS alumni_profiles (
            id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL,
            grad_year INTEGER NOT NULL,
            department TEXT NOT NULL,
            current_company TEXT NOT NULL,
            job_title TEXT NOT NULL,
            location TEXT NOT NULL,
            linkedin_url TEXT,
            avatar_url TEXT,
            mentorship_topics TEXT NOT NULL, -- JSON array or comma separated
            available_for_mentoring INTEGER DEFAULT 1
        )
    """)

    # 6. Alumni Mentorship Booking
    cur.execute("""
        CREATE TABLE IF NOT EXISTS alumni_mentorship_sessions (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            alumni_id TEXT NOT NULL,
            topic TEXT NOT NULL,
            session_date TEXT NOT NULL,
            status TEXT DEFAULT 'REQUESTED', -- 'REQUESTED', 'CONFIRMED', 'COMPLETED'
            notes TEXT,
            meeting_link TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (alumni_id) REFERENCES alumni_profiles(id)
        )
    """)

    print("✓ Phase 6 Tables created successfully.")

    # -------------------------------------------------------------
    # SEED DATA
    # -------------------------------------------------------------

    # Seed Companies
    companies_seed = [
        ('comp-01', 'NVIDIA Corporation', 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=128&q=80', 'Semiconductors & Deep Learning', 'https://nvidia.com', 'DREAM'),
        ('comp-02', 'Google DeepMind', 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&w=128&q=80', 'Artificial General Intelligence', 'https://deepmind.google', 'SUPER_DREAM'),
        ('comp-03', 'Microsoft Azure', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=128&q=80', 'Cloud & Distributed Systems', 'https://microsoft.com', 'SUPER_DREAM'),
        ('comp-04', 'Amazon Web Services', 'https://images.unsplash.com/photo-1523474255658-4af61b168344?auto=format&fit=crop&w=128&q=80', 'E-Commerce & Cloud Infrastructure', 'https://amazon.jobs', 'TIER_1'),
        ('comp-05', 'Tata Consultancy Services (Digital)', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=128&q=80', 'Enterprise Digital Solutions', 'https://tcs.com', 'TIER_1'),
    ]

    for c in companies_seed:
        cur.execute("""
            INSERT OR REPLACE INTO placement_companies (id, name, logo_url, industry, website, tier)
            VALUES (?, ?, ?, ?, ?, ?)
        """, c)

    # Seed Recruitment Drives
    drives_seed = [
        (
            'drv-01', 'comp-01', 'AI Research & CUDA Systems Engineer',
            'Work on TensorRT compilers, CUDA kernels, and LLM inference engines. Strong C++, Python, and parallel computing required.',
            'Bengaluru / Hybrid', 34.5, 8.0,
            json.dumps(['Computer Science', 'Computer Science & Engineering (AI)', 'Electronics']),
            0, '2026-12-05', '2026-12-12', 'ACTIVE'
        ),
        (
            'drv-02', 'comp-02', 'Associate Machine Learning Engineer',
            'Develop foundational reasoning architectures and state estimation models for multi-agent autonomous reasoning.',
            'Hyderabad / Hybrid', 48.0, 8.5,
            json.dumps(['Computer Science & Engineering (AI)', 'Computer Science']),
            0, '2026-12-10', '2026-12-18', 'ACTIVE'
        ),
        (
            'drv-03', 'comp-03', 'Cloud Backend Software Engineer (Azure)',
            'Design scalable microservices, distributed storage backends, and fault-tolerant orchestration layers using Go/C#.',
            'Bengaluru', 28.0, 7.5,
            json.dumps(['Computer Science', 'Computer Science & Engineering (AI)', 'Electronics', 'Information Technology']),
            0, '2026-11-30', '2026-12-08', 'ACTIVE'
        ),
        (
            'drv-04', 'comp-04', 'Software Development Engineer I (SDE-1)',
            'Build high-throughput transaction processing pipelines and distributed event-driven microservices.',
            'Hyderabad / Pune', 24.0, 7.0,
            json.dumps(['Computer Science', 'Computer Science & Engineering (AI)', 'Electronics', 'Mechanical']),
            1, '2026-12-15', '2026-12-22', 'ACTIVE'
        ),
        (
            'drv-05', 'comp-05', 'Digital Systems Specialist',
            'Modern cloud application development, DevOps automation pipelines, and enterprise IoT telemetry solutions.',
            'Multiple Locations (Pan India)', 9.0, 6.5,
            json.dumps(['Computer Science', 'Computer Science & Engineering (AI)', 'Electronics', 'Mechanical', 'Civil']),
            2, '2026-12-20', '2026-12-28', 'ACTIVE'
        ),
    ]

    for d in drives_seed:
        cur.execute("""
            INSERT OR REPLACE INTO placement_drives (
                id, company_id, role_title, job_description, job_location, package_lpa, min_cgpa, allowed_branches, max_backlogs, deadline_date, drive_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, d)

    # Seed Applications for Aryan Sharma & peers
    applications_seed = [
        ('app-01', 'drv-01', 'user-stu-01', '2026-11-18 10:30:00', 'TECH_1', 'SHORTLISTED', None, 'Cleared Online Assessment with 94% percentile; Technical Round 1 scheduled.'),
        ('app-02', 'drv-03', 'user-stu-01', '2026-11-19 14:15:00', 'SCREENING', 'APPLIED', None, 'Application verified against academic ledger and eligibility criteria.'),
        ('app-03', 'drv-01', 'user-stu-02', '2026-11-18 09:00:00', 'HR', 'HR_ROUND', None, 'High performer; technical rounds cleared with distinction.'),
        ('app-04', 'drv-04', 'user-stu-03', '2026-11-20 11:00:00', 'OA', 'SHORTLISTED', None, 'Awaiting Online Assessment login credentials dispatch.'),
        ('app-05', 'drv-05', 'user-stu-05', '2026-11-21 16:45:00', 'OFFER', 'OFFERED', 'https://institution.edu/docs/offers/tcs_digital_offer_2026.pdf', 'Official offer letter released! CTC ₹9.0 LPA.'),
    ]

    for a in applications_seed:
        cur.execute("""
            INSERT OR REPLACE INTO placement_applications (
                id, drive_id, student_id, applied_at, current_round, status, offer_letter_url, reviewer_notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, a)

    # Seed Student ATS Resumes
    resumes_seed = [
        (
            'res-01', 'user-stu-01',
            'Aspiring AI Research Engineer | Deep Learning, Distributed Systems & CUDA',
            'Passionate Computer Science & Engineering undergraduate specializing in Artificial Intelligence. Proven expertise in building distributed model training pipelines, high-throughput transformer inference, and GPU kernel optimizations.',
            json.dumps(['Python', 'PyTorch', 'C++', 'CUDA', 'Docker', 'FastAPI', 'Distributed Systems', 'Git', 'Linux']),
            json.dumps([
                {
                    'role': 'Machine Learning Intern',
                    'company': 'NeuralGrid Systems',
                    'period': 'June 2026 - August 2026',
                    'highlights': [
                        'Optimized Transformer inference latency by 34% using TensorRT and INT8 quantization.',
                        'Built an automated telemetry pipeline ingesting 2M inference requests per day.',
                        'Collaborated with senior researchers to benchmark LLM KV-cache memory footprints.'
                    ]
                }
            ]),
            json.dumps([
                {
                    'title': 'AcademiaX: Distributed Academic Intelligence ERP',
                    'tech': 'TypeScript, React, Node.js, SQLite, KaTeX, Docker',
                    'description': 'Engineered a full-stack campus management engine featuring real-time attendance telemetry, AI rubric evaluations, and automated late-fee ledger reconciliations.',
                    'link': 'https://github.com/institution/academia-x'
                },
                {
                    'title': 'MiniCUDA: Lightweight Matrix Multiplication Kernel',
                    'tech': 'C++, CUDA, CMake',
                    'description': 'Implemented tiled matrix multiplication on Nvidia Ampere architectures achieving 88% of theoretical cuBLAS FLOPs throughput.',
                    'link': 'https://github.com/aryan/minicuda'
                }
            ]),
            json.dumps([
                {
                    'degree': 'B.Tech in Computer Science & Engineering (AI)',
                    'institution': 'Institute of Engineering & Technology',
                    'period': '2024 - 2028',
                    'score': 'CGPA: 8.74 / 10.0'
                },
                {
                    'degree': 'Higher Secondary Certificate (CBSE Class XII)',
                    'institution': 'Delhi Public School',
                    'period': '2023 - 2024',
                    'score': '95.2% Aggregate'
                }
            ]),
            92
        )
    ]

    for r in resumes_seed:
        cur.execute("""
            INSERT OR REPLACE INTO student_resumes (
                id, student_id, headline, summary, skills_json, experience_json, projects_json, education_json, ats_score
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, r)

    # Seed Alumni Directory
    alumni_seed = [
        (
            'alm-01', 'Vikramaditya Rao', 2022, 'Computer Science',
            'Google Research', 'Senior AI Engineer', 'Mountain View, CA (US)',
            'https://linkedin.com/in/vikramaditya-rao',
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&q=80',
            'LLM Architectures, Silicon Valley Relocation, PhD vs Industry, Technical Mock Interviews',
            1
        ),
        (
            'alm-02', 'Ananya Deshmukh', 2023, 'Computer Science & Engineering (AI)',
            'NVIDIA', 'Autonomous Driving Systems Engineer', 'Munich, Germany',
            'https://linkedin.com/in/ananya-deshmukh',
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=128&q=80',
            'Computer Vision, European Tech Careers, High Performance Computing, Resume Critique',
            1
        ),
        (
            'alm-03', 'Rohan Chatterjee', 2021, 'Electronics',
            'Apple Inc.', 'Hardware Architecture Specialist', 'Bengaluru, India',
            'https://linkedin.com/in/rohan-chatterjee',
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80',
            'VLSI & ASIC Design, Embedded Systems, Semiconductor Industry Pathways',
            1
        ),
        (
            'alm-04', 'Tanvi Mathur', 2024, 'Computer Science',
            'Microsoft Azure', 'Cloud Platform Software Engineer', 'Hyderabad, India',
            'https://linkedin.com/in/tanvi-mathur',
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80',
            'Campus-to-Corporate Transition, Distributed Cloud, System Design Basics, Women in Tech Mentorship',
            1
        ),
    ]

    for alm in alumni_seed:
        cur.execute("""
            INSERT OR REPLACE INTO alumni_profiles (
                id, full_name, grad_year, department, current_company, job_title, location, linkedin_url, avatar_url, mentorship_topics, available_for_mentoring
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, alm)

    # Seed Mentorship Sessions
    sessions_seed = [
        (
            'sess-01', 'user-stu-01', 'alm-01', 'AI Systems Architecture & US Graduate School Advisory',
            '2026-11-28 19:30:00', 'CONFIRMED',
            'Focus on preparation for Google DeepMind and AI research internships. Reviewed draft SOP.',
            'https://meet.google.com/xyz-placement-mentorship'
        ),
        (
            'sess-02', 'user-stu-02', 'alm-02', 'Technical Mock Interview on Distributed Neural Optimization',
            '2026-12-02 18:00:00', 'REQUESTED',
            'Would like feedback on my mini-LLM architecture and resume wording for European hiring drives.',
            None
        )
    ]

    for s in sessions_seed:
        cur.execute("""
            INSERT OR REPLACE INTO alumni_mentorship_sessions (
                id, student_id, alumni_id, topic, session_date, status, notes, meeting_link
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, s)

    conn.commit()
    conn.close()
    print("✓ Phase 6 Database setup & mock seeds initialized successfully!")

if __name__ == '__main__':
    setup_phase6()
