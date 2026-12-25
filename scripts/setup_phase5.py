import sqlite3
import os
import json
from datetime import datetime, timedelta

DB_PATH = 'data/academia_x.db'

def setup_phase5():
    print(f"Connecting to {DB_PATH} for Phase 5 setup...")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # 1. Hostel Rooms & Allocations
    cur.execute("""
        CREATE TABLE IF NOT EXISTS hostel_rooms (
            id TEXT PRIMARY KEY,
            block_name TEXT NOT NULL,
            room_number TEXT NOT NULL,
            room_type TEXT NOT NULL,
            capacity INTEGER NOT NULL,
            occupied_beds INTEGER DEFAULT 0,
            amenities TEXT,
            floor_number INTEGER,
            fee_per_semester REAL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS hostel_allocations (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            room_id TEXT NOT NULL,
            bed_number TEXT NOT NULL,
            allocated_at TEXT NOT NULL,
            status TEXT DEFAULT 'ACTIVE',
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (room_id) REFERENCES hostel_rooms(id)
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS hostel_maintenance_tickets (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            room_id TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            urgency TEXT DEFAULT 'STANDARD',
            status TEXT DEFAULT 'REPORTED',
            reported_at TEXT NOT NULL,
            resolved_at TEXT,
            warden_remarks TEXT,
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (room_id) REFERENCES hostel_rooms(id)
        )
    """)

    # 2. Mess Schedules & Rebates
    cur.execute("""
        CREATE TABLE IF NOT EXISTS mess_schedules (
            id TEXT PRIMARY KEY,
            day_of_week TEXT NOT NULL,
            meal_type TEXT NOT NULL,
            menu_items TEXT NOT NULL,
            timing TEXT NOT NULL,
            calories INTEGER DEFAULT 650,
            special_diet TEXT
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS mess_rebates (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            reason TEXT NOT NULL,
            rebate_days INTEGER NOT NULL,
            rebate_amount REAL NOT NULL,
            status TEXT DEFAULT 'PENDING',
            applied_at TEXT NOT NULL,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    """)

    # 3. Library Books & Borrowings
    cur.execute("""
        CREATE TABLE IF NOT EXISTS library_books (
            id TEXT PRIMARY KEY,
            isbn TEXT NOT NULL,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            department TEXT NOT NULL,
            edition TEXT,
            total_copies INTEGER NOT NULL,
            available_copies INTEGER NOT NULL,
            shelf_location TEXT NOT NULL,
            cover_image TEXT
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS library_borrowings (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            book_id TEXT NOT NULL,
            issued_date TEXT NOT NULL,
            due_date TEXT NOT NULL,
            returned_date TEXT,
            fine_amount REAL DEFAULT 0.0,
            status TEXT DEFAULT 'ISSUED',
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (book_id) REFERENCES library_books(id)
        )
    """)

    # 4. Campus Transport Routes & Passes
    cur.execute("""
        CREATE TABLE IF NOT EXISTS transport_routes (
            id TEXT PRIMARY KEY,
            route_number TEXT NOT NULL,
            route_name TEXT NOT NULL,
            driver_name TEXT NOT NULL,
            driver_phone TEXT NOT NULL,
            bus_registration TEXT NOT NULL,
            current_stop TEXT NOT NULL,
            next_stop TEXT NOT NULL,
            eta_minutes INTEGER NOT NULL,
            speed_kmh INTEGER NOT NULL,
            stops_json TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS transport_passes (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            route_id TEXT NOT NULL,
            pass_number TEXT NOT NULL,
            valid_until TEXT NOT NULL,
            pickup_point TEXT NOT NULL,
            status TEXT DEFAULT 'ACTIVE',
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (route_id) REFERENCES transport_routes(id)
        )
    """)

    print("✓ Phase 5 Tables created: hostel_rooms, hostel_allocations, hostel_maintenance_tickets, mess_schedules, mess_rebates, library_books, library_borrowings, transport_routes, transport_passes")

    # Seed Hostel Rooms
    rooms_seed = [
        ('h-room-304', 'Aryabhata Boys Hostel Block A', 'A-304', 'DOUBLE_SHARING_AC', 2, 2, 'Air Conditioning, High-Speed Wi-Fi, Balcony, Attached Bath', 3, 42000.0),
        ('h-room-112', 'Aryabhata Boys Hostel Block A', 'A-112', 'DOUBLE_SHARING_NON_AC', 2, 1, 'Ceiling Fan, Study Desks, Common Bath, Wi-Fi', 1, 32000.0),
        ('h-room-202', 'Aryabhata Boys Hostel Block B', 'B-202', 'TRIPLE_SHARING', 3, 2, 'Ceiling Fan, Individual Lockers, Wi-Fi', 2, 26000.0),
        ('h-room-208', 'Kalpana Chawla Girls Hostel Block C', 'C-208', 'DOUBLE_SHARING_AC', 2, 2, 'Air Conditioning, Reading Lamps, Attached Bath, Biometric Entry', 2, 45000.0),
        ('h-room-105', 'Kalpana Chawla Girls Hostel Block C', 'C-105', 'SINGLE_AC', 1, 1, 'Single Executive Bed, Refrigerator, AC, Garden View', 1, 60000.0),
    ]

    for r in rooms_seed:
        cur.execute("""
            INSERT OR REPLACE INTO hostel_rooms (id, block_name, room_number, room_type, capacity, occupied_beds, amenities, floor_number, fee_per_semester)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, r)

    # Seed Hostel Allocations
    allocations_seed = [
        ('alloc-01', 'user-stu-01', 'h-room-304', 'Bed-A', '2026-07-15 10:00:00', 'ACTIVE'),
        ('alloc-02', 'user-stu-02', 'h-room-208', 'Bed-A', '2026-07-15 11:30:00', 'ACTIVE'),
        ('alloc-03', 'user-stu-03', 'h-room-112', 'Bed-A', '2026-07-20 14:00:00', 'ACTIVE'),
        ('alloc-05', 'user-stu-05', 'h-room-202', 'Bed-B', '2026-07-22 09:15:00', 'ACTIVE'),
    ]

    for a in allocations_seed:
        cur.execute("""
            INSERT OR REPLACE INTO hostel_allocations (id, student_id, room_id, bed_number, allocated_at, status)
            VALUES (?, ?, ?, ?, ?, ?)
        """, a)

    # Seed Maintenance Tickets
    tickets_seed = [
        ('tick-01', 'user-stu-01', 'h-room-304', 'ELECTRICAL', 'Study lamp socket in Bed-A tripping circuit breaker on load', 'STANDARD', 'RESOLVED', '2026-08-10 14:00:00', '2026-08-11 11:00:00', 'Replaced 16A MCB breaker switch in distribution box'),
        ('tick-02', 'user-stu-03', 'h-room-112', 'WIFI', 'Mesh AP Signal dropping below -85dBm during evening hours', 'IMMEDIATE', 'IN_PROGRESS', '2026-09-02 09:30:00', None, 'Technician assigned to inspect corridor switch port'),
    ]

    for t in tickets_seed:
        cur.execute("""
            INSERT OR REPLACE INTO hostel_maintenance_tickets (id, student_id, room_id, category, description, urgency, status, reported_at, resolved_at, warden_remarks)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, t)

    # Seed Mess Schedules (Weekly Menu)
    mess_seed = [
        ('m-mon-bk', 'MONDAY', 'BREAKFAST', 'Idli Sambar, Medu Vada, Coconut Chutney, Fresh Fruits, Tea/Coffee', '07:30 - 09:30 AM', 520, 'South Indian Pure Veg'),
        ('m-mon-lu', 'MONDAY', 'LUNCH', 'Paneer Butter Masala, Dal Tadka, Steamed Rice, Tandoori Roti, Boondi Raita, Salad', '12:30 - 02:30 PM', 780, 'North Indian Deluxe'),
        ('m-mon-sn', 'MONDAY', 'SNACKS', 'Veg Samosa with Mint Chutney, Masala Chai, Biscuits', '05:00 - 06:15 PM', 320, 'Evening Refreshments'),
        ('m-mon-di', 'MONDAY', 'DINNER', 'Mix Veg Korma, Yellow Moong Dal, Jeera Rice, Chapati, Gulab Jamun', '07:30 - 09:30 PM', 710, 'Balanced Diet Dinner'),
        ('m-tue-lu', 'TUESDAY', 'LUNCH', 'Rajma Masala, Dum Aloo Kashmiri, Basmati Rice, Phulka, Curd, Sweet', '12:30 - 02:30 PM', 750, 'Punjabi Special'),
        ('m-wed-lu', 'WEDNESDAY', 'LUNCH', 'Chole Bhature, Pulao, Dal Makhani, Mixed Raita, Fruit Custard', '12:30 - 02:30 PM', 820, 'Chef Special'),
    ]

    for m in mess_seed:
        cur.execute("""
            INSERT OR REPLACE INTO mess_schedules (id, day_of_week, meal_type, menu_items, timing, calories, special_diet)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, m)

    # Seed Mess Rebates
    rebates_seed = [
        ('reb-01', 'user-stu-01', '2026-09-15', '2026-09-18', 'Academic Conference Travel (AICTE Deep Learning Summit)', 3, 450.0, 'APPROVED', '2026-09-10 10:00:00'),
        ('reb-02', 'user-stu-05', '2026-09-20', '2026-09-23', 'Family Festival Travel to Home', 3, 450.0, 'PENDING', '2026-09-12 16:30:00'),
    ]

    for rb in rebates_seed:
        cur.execute("""
            INSERT OR REPLACE INTO mess_rebates (id, student_id, start_date, end_date, reason, rebate_days, rebate_amount, status, applied_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, rb)

    # Seed Library Books
    books_seed = [
        ('book-01', '978-0262033848', 'Introduction to Algorithms (4th Edition)', 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', 'Computer Science & Engineering', '4th Global Edition', 15, 11, 'CS-RACK-04-SHELF-B', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80'),
        ('book-02', '978-0134610993', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', 'Computer Science & Engineering (AI)', '4th Edition', 12, 8, 'AI-RACK-01-SHELF-A', 'https://images.unsplash.com/photo-1532012164546-f432f2e3777d?auto=format&fit=crop&w=300&q=80'),
        ('book-03', '978-0131103627', 'The C Programming Language', 'Brian W. Kernighan, Dennis M. Ritchie', 'Computer Science & Engineering', '2nd Edition', 20, 18, 'CS-RACK-02-SHELF-C', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=300&q=80'),
        ('book-04', '978-0199464878', 'Design of Machine Elements', 'V. B. Bhandari', 'Mechanical Engineering', '4th Edition', 10, 6, 'ME-RACK-03-SHELF-A', 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80'),
        ('book-05', '978-9332573819', 'Electronic Devices and Circuit Theory', 'Robert L. Boylestad, Louis Nashelsky', 'Electronics & Communication Engineering', '11th Edition', 14, 9, 'EC-RACK-02-SHELF-B', 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=300&q=80'),
    ]

    for b in books_seed:
        cur.execute("""
            INSERT OR REPLACE INTO library_books (id, isbn, title, author, department, edition, total_copies, available_copies, shelf_location, cover_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, b)

    # Seed Library Borrowings
    borrowings_seed = [
        ('bor-01', 'user-stu-01', 'book-01', '2026-08-15', '2026-09-05', None, 0.0, 'ISSUED'),
        ('bor-02', 'user-stu-02', 'book-02', '2026-08-20', '2026-09-10', None, 0.0, 'ISSUED'),
        ('bor-03', 'user-stu-04', 'book-04', '2026-08-01', '2026-08-22', None, 25.0, 'OVERDUE'),
    ]

    for br in borrowings_seed:
        cur.execute("""
            INSERT OR REPLACE INTO library_borrowings (id, student_id, book_id, issued_date, due_date, returned_date, fine_amount, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, br)

    # Seed Transport Routes
    stops_r1 = json.dumps([
        {"stop": "City Center Metro Station Gate 3", "time": "07:30 AM"},
        {"stop": "Indiranagar 100ft Junction", "time": "07:45 AM"},
        {"stop": "Tech Park Flyover", "time": "08:05 AM"},
        {"stop": "AcademiaX Main Campus East Gate", "time": "08:25 AM"}
    ])

    stops_r2 = json.dumps([
        {"stop": "South Suburb Railway Terminus", "time": "07:20 AM"},
        {"stop": "Ring Road Outer Crossing", "time": "07:40 AM"},
        {"stop": "Koramangala 80ft Road", "time": "07:55 AM"},
        {"stop": "AcademiaX Campus West Entrance", "time": "08:20 AM"}
    ])

    routes_seed = [
        ('route-01', 'R-01', 'Route 1: City Metro Express', 'Shri Rameshwar Singh', '+91 98450 11223', 'KA-01-EQ-4491', 'Indiranagar 100ft Junction', 'Tech Park Flyover', 8, 42, stops_r1),
        ('route-02', 'R-02', 'Route 2: South Suburb Radial', 'Shri Prabhakar Gowda', '+91 99800 44556', 'KA-01-EQ-9812', 'Ring Road Outer Crossing', 'Koramangala 80ft Road', 12, 38, stops_r2),
    ]

    for rt in routes_seed:
        cur.execute("""
            INSERT OR REPLACE INTO transport_routes (id, route_number, route_name, driver_name, driver_phone, bus_registration, current_stop, next_stop, eta_minutes, speed_kmh, stops_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, rt)

    # Seed Transport Passes
    passes_seed = [
        ('pass-01', 'user-stu-01', 'route-01', 'BUS-2026-R1-1025', '2026-12-31', 'City Center Metro Station Gate 3', 'ACTIVE'),
        ('pass-04', 'user-stu-04', 'route-02', 'BUS-2026-R2-1015', '2026-12-31', 'Koramangala 80ft Road', 'ACTIVE'),
    ]

    for ps in passes_seed:
        cur.execute("""
            INSERT OR REPLACE INTO transport_passes (id, student_id, route_id, pass_number, valid_until, pickup_point, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ps)

    conn.commit()
    conn.close()
    print("✓ Phase 5 Campus Services Database Setup Completed Successfully!")

if __name__ == '__main__':
    setup_phase5()
