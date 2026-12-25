import os
from PIL import Image, ImageDraw, ImageFont

DIAGRAM_DIR = "uploads/report_diagrams"
os.makedirs(DIAGRAM_DIR, exist_ok=True)

# Helper to draw rounded rectangle with border
def draw_card(draw, xy, fill, outline, width=2, radius=8):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=int(width))

# Helper to draw centered text
def draw_centered_text(draw, text, xy_center, fill="#0F172A", font=None):
    lines = text.split("\n")
    total_height = len(lines) * 18
    y = xy_center[1] - total_height // 2
    for line in lines:
        draw.text((xy_center[0], y), line, fill=fill, anchor="mm", font=font)
        y += 18

# 1. 3-TIER ENTERPRISE ARCHITECTURE DIAGRAM
def create_architecture_diagram():
    w, h = 1000, 520
    im = Image.new("RGB", (w, h), "#FFFFFF")
    draw = ImageDraw.Draw(im)
    
    # Outer container
    draw_card(draw, [15, 15, w-15, h-15], "#F8FAFC", "#CBD5E1", width=2, radius=12)
    draw.text((w//2, 35), "AcademiaX: 3-Tier Enterprise Architecture", fill="#0F172A", anchor="mm")
    
    # Tier 1: Presentation Layer
    draw_card(draw, [40, 60, w-40, 180], "#EFF6FF", "#3B82F6", width=2)
    draw.text((60, 75), "TIER 1: PRESENTATION & CLIENT LAYER (React 19, TypeScript, Vite, Tailwind CSS)", fill="#1D4ED8")
    
    modules_tier1 = [
        ("Student Portal\n(Radar, Fee, Hub)", 140),
        ("Faculty Console\n(Attendance, AI Bank)", 380),
        ("HOD & Admin\n(OBE & Retention)", 620),
        ("Placement & Welfare\n(TPO, Micro-Vouchers)", 860)
    ]
    for name, x in modules_tier1:
        draw_card(draw, [x-105, 100, x+105, 165], "#FFFFFF", "#93C5FD", width=1.5)
        draw_centered_text(draw, name, (x, 132), fill="#1E3A8A")
        
    # Tier 2: Application / API Layer
    draw_card(draw, [40, 210, w-40, 330], "#F0FDF4", "#22C55E", width=2)
    draw.text((60, 225), "TIER 2: APPLICATION & LOGIC LAYER (Node.js, Express REST API, Stateless JWT)", fill="#15803D")
    
    modules_tier2 = [
        ("RBAC & Security\n(JWT Guard, Rate Limit)", 140),
        ("Cryptographic Engine\n(Rolling Nonce & GPS)", 380),
        ("OBE Attainment Engine\n(Bloom's & CO-PO Radar)", 620),
        ("Shamir Exam Vault\n(3-of-5 Secret Quorum)", 860)
    ]
    for name, x in modules_tier2:
        draw_card(draw, [x-105, 250, x+105, 315], "#FFFFFF", "#86EFAC", width=1.5)
        draw_centered_text(draw, name, (x, 282), fill="#14532D")
        
    # Tier 3: Persistence & AI Layer
    draw_card(draw, [40, 360, w-40, 480], "#FAF5FF", "#A855F7", width=2)
    draw.text((60, 375), "TIER 3: DATA PERSISTENCE & GENERATIVE AI LAYER (SQLite 3, ACID Transactions)", fill="#7E22CE")
    
    modules_tier3 = [
        ("24 Normalized Tables\n(3NF RDBMS Persistence)", 200),
        ("AI Study Hub Cache\n(Single-Gen Notes & Bank)", 500),
        ("Generative AI Service\n(Rate-Limited LLM Gateway)", 800)
    ]
    for name, x in modules_tier3:
        draw_card(draw, [x-130, 400, x+130, 465], "#FFFFFF", "#D8B4FE", width=1.5)
        draw_centered_text(draw, name, (x, 432), fill="#581C87")
        
    # Connecting arrows
    for x in [140, 380, 620, 860]:
        draw.line([(x, 180), (x, 210)], fill="#64748B", width=2)
    for x in [200, 500, 800]:
        draw.line([(x, 330), (x, 360)], fill="#64748B", width=2)
        
    out_path = os.path.join(DIAGRAM_DIR, "diagram_architecture.png")
    im.save(out_path, "PNG", dpi=(300, 300))
    print(f"Generated: {out_path}")

# 2. SYSTEM FLOWCHART: DUAL-KEY CRYPTOGRAPHIC ATTENDANCE
def create_attendance_flowchart():
    w, h = 900, 440
    im = Image.new("RGB", (w, h), "#FFFFFF")
    draw = ImageDraw.Draw(im)
    
    draw_card(draw, [15, 15, w-15, h-15], "#F8FAFC", "#CBD5E1", width=2, radius=12)
    draw.text((w//2, 35), "System Flowchart: Dual-Key Cryptographic Attendance Verification", fill="#0F172A", anchor="mm")
    
    steps = [
        ("Faculty Launches Session\n(Generates 30s Nonce)", 100),
        ("Student Scans/Enters Nonce\n+ Submits GPS Coordinates", 270),
        ("Server Radius & HMAC Check\n(Distance <= 50m & Valid Token)", 450),
        ("Commit Attendance Record\n(Increment Cumulative Attainment)", 630),
        ("Instant Dashboard Update\n(Student & HOD Roster)", 800)
    ]
    
    for text, x in steps:
        draw_card(draw, [x-75, 100, x+75, 180], "#FFFFFF", "#3B82F6", width=2)
        draw_centered_text(draw, text, (x, 140), fill="#1E293B")
        
    # Flow arrows
    for i in range(len(steps)-1):
        x1 = steps[i][1] + 75
        x2 = steps[i+1][1] - 75
        draw.line([(x1, 140), (x2, 140)], fill="#2563EB", width=3)
        draw.polygon([(x2, 140), (x2-10, 134), (x2-10, 146)], fill="#2563EB")
        
    # Alternative flow (Reconciliation / Edit)
    draw_card(draw, [320, 260, 580, 340], "#FEF2F2", "#EF4444", width=2)
    draw_centered_text(draw, "Session Already Logged?\nActivate Atomic Edit Mode (No Duplicate Error)", (450, 300), fill="#991B1B")
    
    draw.line([(450, 180), (450, 260)], fill="#EF4444", width=2)
    draw.polygon([(450, 260), (444, 250), (456, 250)], fill="#EF4444")
    draw.text((460, 215), "Duplicate Key Check", fill="#DC2626")
    
    out_path = os.path.join(DIAGRAM_DIR, "diagram_attendance_flowchart.png")
    im.save(out_path, "PNG", dpi=(300, 300))
    print(f"Generated: {out_path}")

# 3. DFD LEVEL 0 & 1 DIAGRAM
def create_dfd_diagram():
    w, h = 900, 460
    im = Image.new("RGB", (w, h), "#FFFFFF")
    draw = ImageDraw.Draw(im)
    
    draw_card(draw, [15, 15, w-15, h-15], "#F8FAFC", "#CBD5E1", width=2, radius=12)
    draw.text((w//2, 35), "Data Flow Diagram (DFD Level 0 Context & Level 1 Subsystem Flow)", fill="#0F172A", anchor="mm")
    
    # Central Process
    draw.ellipse([375, 160, 525, 310], fill="#EFF6FF", outline="#2563EB", width=3)
    draw_centered_text(draw, "0.0\nACADEMIAX\nCORE KERNEL", (450, 235), fill="#1E40AF")
    
    entities = [
        ("Student\n(Doubt, Check-in, Fee)", (120, 120)),
        ("Faculty\n(Attendance, Tests, Notes)", (780, 120)),
        ("HOD & Admin\n(OBE, Sentinel, Quorum)", (120, 350)),
        ("External AI & TPO\n(LLM API, Placement)", (780, 350))
    ]
    
    for text, (x, y) in entities:
        draw_card(draw, [x-95, y-40, x+95, y+40], "#FFFFFF", "#64748B", width=2)
        draw_centered_text(draw, text, (x, y), fill="#0F172A")
        
    # Connecting DFD data flow lines
    draw.line([(215, 120), (385, 200)], fill="#3B82F6", width=2)
    draw.line([(685, 120), (515, 200)], fill="#3B82F6", width=2)
    draw.line([(215, 350), (385, 270)], fill="#3B82F6", width=2)
    draw.line([(685, 350), (515, 270)], fill="#3B82F6", width=2)
    
    # Captions on lines
    draw.text((270, 140), "Credentials / Submissions", fill="#475569")
    draw.text((540, 140), "Rosters / Syllabi", fill="#475569")
    draw.text((270, 320), "Governance / Attainment", fill="#475569")
    draw.text((540, 320), "Prompts / Drive Postings", fill="#475569")
    
    out_path = os.path.join(DIAGRAM_DIR, "diagram_dfd.png")
    im.save(out_path, "PNG", dpi=(300, 300))
    print(f"Generated: {out_path}")

# 4. AGILE SDLC WORKFLOW
def create_agile_sdlc_diagram():
    w, h = 900, 360
    im = Image.new("RGB", (w, h), "#FFFFFF")
    draw = ImageDraw.Draw(im)
    
    draw_card(draw, [15, 15, w-15, h-15], "#F8FAFC", "#CBD5E1", width=2, radius=12)
    draw.text((w//2, 35), "Agile Engineering Process & Continuous Automated Validation Loop", fill="#0F172A", anchor="mm")
    
    phases = [
        ("Phase Planning &\nDomain Elicitation", 110),
        ("Sprint Architecture &\nComponent Modeling", 300),
        ("Full-Stack Feature\nImplementation", 490),
        ("Playwright E2E\nHeadless Verification", 680),
        ("Continuous Deployment\n& Audit Sign-Off", 820)
    ]
    
    for text, x in phases:
        draw_card(draw, [x-70, 90, x+70, 160], "#FFFFFF", "#8B5CF6", width=2)
        draw_centered_text(draw, text, (x, 125), fill="#4C1D95")
        
    for i in range(len(phases)-1):
        x1 = phases[i][1] + 70
        x2 = phases[i+1][1] - 70
        draw.line([(x1, 125), (x2, 125)], fill="#7C3AED", width=3)
        draw.polygon([(x2, 125), (x2-8, 120), (x2-8, 130)], fill="#7C3AED")
        
    # Feedback loop
    draw.line([(680, 160), (680, 240), (490, 240), (490, 160)], fill="#EF4444", width=2)
    draw.polygon([(490, 160), (485, 170), (495, 170)], fill="#EF4444")
    draw.text((585, 255), "Automated Regression Test Loop (12 Master Suites: 100% Pass)", fill="#DC2626", anchor="mm")
    
    out_path = os.path.join(DIAGRAM_DIR, "diagram_agile_sdlc.png")
    im.save(out_path, "PNG", dpi=(300, 300))
    print(f"Generated: {out_path}")

create_architecture_diagram()
create_attendance_flowchart()
create_dfd_diagram()
create_agile_sdlc_diagram()
print("All diagram assets successfully created!")
