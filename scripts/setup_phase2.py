import sqlite3

def setup_phase2():
    db = sqlite3.connect(r'd:\Master_Folder\academia-x\data\academia_x.db')
    cursor = db.cursor()

    # 1. Classrooms and Lab Facilities
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY,
        room_number TEXT UNIQUE NOT NULL,
        building TEXT NOT NULL,
        floor INTEGER NOT NULL DEFAULT 1,
        room_type TEXT NOT NULL CHECK(room_type IN ('LECTURE_HALL', 'LABORATORY', 'SEMINAR_HALL', 'AUDITORIUM', 'COMPUTER_CENTER')),
        capacity INTEGER NOT NULL,
        has_projector INTEGER NOT NULL DEFAULT 1,
        has_ac INTEGER NOT NULL DEFAULT 1,
        current_occupancy INTEGER NOT NULL DEFAULT 0,
        iot_sensor_id TEXT,
        status TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK(status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE'))
    )
    ''')

    # 2. Master Timetable Slots with Conflict-Free Constraints & Lab Batch Partitioning
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS timetable_slots (
        id TEXT PRIMARY KEY,
        department TEXT NOT NULL,
        semester INTEGER NOT NULL,
        section TEXT NOT NULL,
        course_id TEXT NOT NULL,
        course_code TEXT NOT NULL,
        course_title TEXT NOT NULL,
        faculty_id TEXT NOT NULL,
        faculty_name TEXT NOT NULL,
        room_id TEXT NOT NULL,
        room_number TEXT NOT NULL,
        day_of_week TEXT NOT NULL CHECK(day_of_week IN ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY')),
        start_time TEXT NOT NULL, -- e.g. "09:00"
        end_time TEXT NOT NULL,   -- e.g. "10:00"
        slot_type TEXT NOT NULL CHECK(slot_type IN ('THEORY', 'LAB_PRACTICAL', 'TUTORIAL')),
        batch_partition TEXT,    -- e.g. "ALL", "BATCH_A1", "BATCH_A2"
        is_rescheduled INTEGER NOT NULL DEFAULT 0,
        rescheduled_reason TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
    )
    ''')

    # 3. Faculty Workload & Teaching Hours Register
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS faculty_workloads (
        id TEXT PRIMARY KEY,
        faculty_id TEXT UNIQUE NOT NULL,
        faculty_name TEXT NOT NULL,
        department TEXT NOT NULL,
        max_weekly_hours INTEGER NOT NULL DEFAULT 16,
        assigned_theory_hours INTEGER NOT NULL DEFAULT 0,
        assigned_lab_hours INTEGER NOT NULL DEFAULT 0,
        total_assigned_hours INTEGER NOT NULL DEFAULT 0,
        overtime_hours INTEGER NOT NULL DEFAULT 0,
        workload_status TEXT NOT NULL DEFAULT 'BALANCED' CHECK(workload_status IN ('UNDERLOADED', 'BALANCED', 'OVERBURDENED')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    )
    ''')

    # 4. Smart Room IoT Live Telemetry Logs
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS room_iot_telemetry (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL,
        room_number TEXT NOT NULL,
        timestamp TEXT NOT NULL DEFAULT (datetime('now')),
        thermal_occupancy_count INTEGER NOT NULL DEFAULT 0,
        motion_detected INTEGER NOT NULL DEFAULT 1,
        ambient_temp_celsius REAL NOT NULL DEFAULT 24.5,
        energy_kwh REAL NOT NULL DEFAULT 1.2,
        vacancy_status TEXT NOT NULL CHECK(vacancy_status IN ('OPTIMAL', 'OVERCROWDED', 'GHOST_VACANCY')),
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
    )
    ''')

    # 5. Calendar Synchronization Tokens & LMS Integrations
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS calendar_sync_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        provider TEXT NOT NULL CHECK(provider IN ('GOOGLE_CALENDAR', 'APPLE_ICAL', 'OUTLOOK', 'CANVAS_LMS')),
        sync_token TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        last_synced_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    ''')

    # Seed Facilities / Rooms
    rooms = [
        ('room-lh-301', 'LH-301', 'Turing Academic Complex', 3, 'LECTURE_HALL', 70, 1, 1, 42, 'IOT-NODE-301', 'AVAILABLE'),
        ('room-lh-302', 'LH-302', 'Turing Academic Complex', 3, 'LECTURE_HALL', 70, 1, 1, 38, 'IOT-NODE-302', 'AVAILABLE'),
        ('room-lab-ai', 'AI-GPU-LAB-1', 'Babbage Research Wing', 2, 'LABORATORY', 35, 1, 1, 28, 'IOT-NODE-AILAB', 'OCCUPIED'),
        ('room-lab-vlsi', 'VLSI-CAD-LAB-2', 'Bhabha Tech Block', 2, 'LABORATORY', 35, 1, 1, 22, 'IOT-NODE-VLSILAB', 'AVAILABLE'),
        ('room-lab-robo', 'ROBOTICS-MECH-LAB', 'Vishveshwarya Workshop', 1, 'LABORATORY', 30, 1, 1, 18, 'IOT-NODE-ROBOLAB', 'AVAILABLE'),
        ('room-aud-01', 'AUDITORIUM-A', 'Main Administrative Block', 1, 'AUDITORIUM', 250, 1, 1, 0, 'IOT-NODE-AUD', 'AVAILABLE')
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO rooms (id, room_number, building, floor, room_type, capacity, has_projector, has_ac, current_occupancy, iot_sensor_id, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', rooms)

    # Seed Timetable Slots (Weekly schedule for Semesters with Theory & Batch Lab Practicals)
    slots = [
        # Monday
        ('slot-mon-1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs501', 'CS501', 'Deep Learning & Neural Architectures', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'MONDAY', '09:00', '10:00', 'THEORY', 'ALL', 0, None),
        ('slot-mon-2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs502', 'CS502', 'Design & Analysis of Algorithms', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'MONDAY', '10:00', '11:00', 'THEORY', 'ALL', 0, None),
        ('slot-mon-lab1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs501', 'CS501', 'Deep Learning & Neural Architectures', 'user-fac-01', 'Dr. Radhika Nair', 'room-lab-ai', 'AI-GPU-LAB-1', 'MONDAY', '11:15', '13:15', 'LAB_PRACTICAL', 'BATCH_A1', 0, None),
        ('slot-mon-lab2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs502', 'CS502', 'Design & Analysis of Algorithms', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-302', 'LH-302', 'MONDAY', '11:15', '13:15', 'LAB_PRACTICAL', 'BATCH_A2', 0, None),

        # Tuesday
        ('slot-tue-1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs503', 'CS503', 'Database Internals & Distributed Systems', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'TUESDAY', '09:00', '10:00', 'THEORY', 'ALL', 0, None),
        ('slot-tue-2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs501', 'CS501', 'Deep Learning & Neural Architectures', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'TUESDAY', '10:00', '11:00', 'THEORY', 'ALL', 0, None),
        ('slot-tue-tut', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs504', 'CS504', 'Cloud Computing & Distributed Systems', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-302', 'LH-302', 'TUESDAY', '14:00', '15:00', 'TUTORIAL', 'ALL', 0, None),

        # Wednesday
        ('slot-wed-1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs502', 'CS502', 'Design & Analysis of Algorithms', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'WEDNESDAY', '09:00', '10:00', 'THEORY', 'ALL', 0, None),
        ('slot-wed-2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs505', 'CS505', 'Computer Networks & Security Protocols', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'WEDNESDAY', '10:00', '11:00', 'THEORY', 'ALL', 0, None),
        ('slot-wed-lab1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs501', 'CS501', 'Deep Learning & Neural Architectures', 'user-fac-01', 'Dr. Radhika Nair', 'room-lab-ai', 'AI-GPU-LAB-1', 'WEDNESDAY', '11:15', '13:15', 'LAB_PRACTICAL', 'BATCH_A2', 0, None),

        # Thursday
        ('slot-thu-1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs501', 'CS501', 'Deep Learning & Neural Architectures', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'THURSDAY', '09:00', '10:00', 'THEORY', 'ALL', 0, None),
        ('slot-thu-2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs504', 'CS504', 'Cloud Computing & Distributed Systems', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'THURSDAY', '10:00', '11:00', 'THEORY', 'ALL', 0, None),

        # Friday
        ('slot-fri-1', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs503', 'CS503', 'Database Internals & Distributed Systems', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'FRIDAY', '09:00', '10:00', 'THEORY', 'ALL', 0, None),
        ('slot-fri-2', 'Computer Science & Engineering (AI)', 5, 'A', 'course-cs505', 'CS505', 'Computer Networks & Security Protocols', 'user-fac-01', 'Dr. Radhika Nair', 'room-lh-301', 'LH-301', 'FRIDAY', '10:00', '11:00', 'THEORY', 'ALL', 0, None)
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO timetable_slots (
        id, department, semester, section, course_id, course_code, course_title,
        faculty_id, faculty_name, room_id, room_number, day_of_week, start_time,
        end_time, slot_type, batch_partition, is_rescheduled, rescheduled_reason
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', slots)

    # Seed Faculty Workload (Dr. Radhika Nair & Prof. Sunil Kulkarni)
    workloads = [
        ('fw-fac-01', 'user-fac-01', 'Dr. Radhika Nair', 'Computer Science & Engineering', 16, 10, 4, 14, 0, 'BALANCED'),
        ('fw-fac-02', 'user-fac-02', 'Prof. Sunil Kulkarni', 'Mechanical Engineering', 16, 12, 6, 18, 2, 'OVERBURDENED')
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO faculty_workloads (id, faculty_id, faculty_name, department, max_weekly_hours, assigned_theory_hours, assigned_lab_hours, total_assigned_hours, overtime_hours, workload_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', workloads)

    # Seed Smart Room IoT Telemetry logs
    telemetry = [
        ('iot-log-001', 'room-lh-301', 'LH-301', 42, 1, 23.8, 1.8, 'OPTIMAL'),
        ('iot-log-002', 'room-lh-302', 'LH-302', 2, 0, 24.1, 0.4, 'GHOST_VACANCY'),
        ('room-lab-ai', 'room-lab-ai', 'AI-GPU-LAB-1', 34, 1, 21.0, 4.2, 'OPTIMAL'),
        ('iot-log-004', 'room-aud-01', 'AUDITORIUM-A', 0, 0, 25.0, 0.2, 'OPTIMAL')
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO room_iot_telemetry (id, room_id, room_number, thermal_occupancy_count, motion_detected, ambient_temp_celsius, energy_kwh, vacancy_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', telemetry)

    # Seed Calendar Sync Tokens
    tokens = [
        ('cst-001', 'user-stu-01', 'GOOGLE_CALENDAR', 'gcal_token_aryan_2026', 1),
        ('cst-002', 'user-fac-01', 'OUTLOOK', 'outlook_token_dr_nair_2026', 1)
    ]
    cursor.executemany('''
    INSERT OR REPLACE INTO calendar_sync_tokens (id, user_id, provider, sync_token, is_active)
    VALUES (?, ?, ?, ?, ?)
    ''', tokens)

    db.commit()
    db.close()
    print("SUCCESS: Phase 2 tables (rooms, timetable_slots, faculty_workloads, room_iot_telemetry, calendar_sync_tokens) populated successfully!")

if __name__ == '__main__':
    setup_phase2()
