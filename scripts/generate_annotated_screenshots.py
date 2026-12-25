import os
from PIL import Image, ImageDraw, ImageFont

IN_DIR = "uploads/report_screenshots"
OUT_DIR = "uploads/report_annotated"
os.makedirs(OUT_DIR, exist_ok=True)

def draw_pointer(draw, start_pt, end_pt, color="#38BDF8", width=3):
    """Draws a line with an arrowhead at end_pt."""
    x1, y1 = start_pt
    x2, y2 = end_pt
    draw.line([(x1, y1), (x2, y2)], fill=color, width=width)
    
    # Calculate arrowhead
    import math
    angle = math.atan2(y2 - y1, x2 - x1)
    arrow_len = 14
    arrow_angle = math.pi / 6
    
    p1 = (x2 - arrow_len * math.cos(angle - arrow_angle),
          y2 - arrow_len * math.sin(angle - arrow_angle))
    p2 = (x2 - arrow_len * math.cos(angle + arrow_angle),
          y2 - arrow_len * math.sin(angle + arrow_angle))
    draw.polygon([end_pt, p1, p2], fill=color)

def draw_callout_badge(draw, text, box_xy, pointer_target, bg="#0F172A", border="#38BDF8", text_color="#F8FAFC"):
    x1, y1, x2, y2 = box_xy
    draw.rounded_rectangle([x1, y1, x2, y2], radius=6, fill=bg, outline=border, width=2)
    # Text
    lines = text.split("\n")
    cur_y = y1 + 8
    for l in lines:
        draw.text((x1 + 10, cur_y), l, fill=text_color)
        cur_y += 16
        
    # Find closest side of box to pointer_target
    box_center = ((x1 + x2) / 2, (y1 + y2) / 2)
    tx, ty = pointer_target
    if tx < x1:
        start_pt = (x1, (y1 + y2) / 2)
    elif tx > x2:
        start_pt = (x2, (y1 + y2) / 2)
    elif ty < y1:
        start_pt = ((x1 + x2) / 2, y1)
    else:
        start_pt = ((x1 + x2) / 2, y2)
        
    draw_pointer(draw, start_pt, pointer_target, color=border, width=3)

def annotate_image(in_filename, out_filename, annotations):
    in_path = os.path.join(IN_DIR, in_filename)
    if not os.path.exists(in_path):
        print(f"Skipping {in_filename}, does not exist.")
        return
    im = Image.open(in_path).convert("RGB")
    draw = ImageDraw.Draw(im)
    
    w, h = im.size
    # Scale coordinates relative to width/height
    for ann in annotations:
        text = ann["text"]
        # box in relative coords (0..1)
        bx1, by1, bx2, by2 = ann["box"]
        px, py = ann["target"]
        
        box_abs = (int(bx1 * w), int(by1 * h), int(bx2 * w), int(by2 * h))
        target_abs = (int(px * w), int(py * h))
        
        draw_callout_badge(draw, text, box_abs, target_abs, 
                           bg=ann.get("bg", "#0F172A"), 
                           border=ann.get("border", "#38BDF8"), 
                           text_color=ann.get("text_color", "#F8FAFC"))
        
    out_path = os.path.join(OUT_DIR, out_filename)
    im.save(out_path, "PNG")
    print(f"Saved annotated image to: {out_path}")

# Configure annotations for each of the core screenshots
annotate_image(
    "01_student_overview.png",
    "annotated_student_overview.png",
    [
        {"text": "✦ Attendance Radar\n86.4% Verified Stat", "box": (0.02, 0.05, 0.28, 0.12), "target": (0.15, 0.16), "border": "#38BDF8"},
        {"text": "✦ Timetable Feed\nUpcoming Lecture Timeline", "box": (0.42, 0.05, 0.70, 0.12), "target": (0.50, 0.16), "border": "#A855F7"},
        {"text": "✦ Continuous Assessment\nProgressive Marks Tracker", "box": (0.72, 0.05, 0.98, 0.12), "target": (0.85, 0.16), "border": "#22C55E"}
    ]
)

annotate_image(
    "05_student_attendance.png",
    "annotated_attendance.png",
    [
        {"text": "✦ Rolling Nonce Token\n30s Time-Expiring Challenge", "box": (0.02, 0.05, 0.32, 0.13), "target": (0.20, 0.18), "border": "#38BDF8"},
        {"text": "✦ Course Attainment Grid\nStatutory 75% Alert System", "box": (0.65, 0.05, 0.98, 0.13), "target": (0.75, 0.22), "border": "#F59E0B"}
    ]
)

annotate_image(
    "02_student_study_hub.png",
    "annotated_study_hub.png",
    [
        {"text": "✦ Curriculum Unit Picker\nDirect Syllabus Integration", "box": (0.02, 0.05, 0.30, 0.13), "target": (0.16, 0.17), "border": "#38BDF8"},
        {"text": "✦ AI Topic Notes\nSingle-Generation DB Cache", "box": (0.35, 0.05, 0.65, 0.13), "target": (0.50, 0.20), "border": "#10B981"},
        {"text": "✦ Rate-Limited Doubts\nMax 3 Doubts/min Barrier", "box": (0.68, 0.05, 0.98, 0.13), "target": (0.82, 0.18), "border": "#EC4899"}
    ]
)

annotate_image(
    "03_student_test_portal.png",
    "annotated_test_portal.png",
    [
        {"text": "✦ Synchronized Timer\nServer-Locked Expiry Clock", "box": (0.02, 0.05, 0.30, 0.13), "target": (0.15, 0.16), "border": "#EF4444"},
        {"text": "✦ Bloom's Taxonomy Tag\nHigher-Order Cognition Evaluation", "box": (0.35, 0.05, 0.68, 0.13), "target": (0.52, 0.19), "border": "#F59E0B"},
        {"text": "✦ Instant Pedagogical Rubric\nFull Answer Explanations", "box": (0.70, 0.05, 0.98, 0.13), "target": (0.85, 0.22), "border": "#22C55E"}
    ]
)

annotate_image(
    "04_student_fee_ledger.png",
    "annotated_fee_ledger.png",
    [
        {"text": "✦ Tuition & Academic Core\nMandatory Semester Fees", "box": (0.02, 0.05, 0.32, 0.13), "target": (0.18, 0.18), "border": "#38BDF8"},
        {"text": "✦ Dynamic Transport Route\nOnly Billed for Transit Users", "box": (0.35, 0.05, 0.68, 0.13), "target": (0.50, 0.22), "border": "#A855F7"},
        {"text": "✦ Hostel & Mess Allocation\nConditional Boarder Fees", "box": (0.70, 0.05, 0.98, 0.13), "target": (0.82, 0.24), "border": "#10B981"}
    ]
)

annotate_image(
    "11_retention_sentinel.png",
    "annotated_retention_sentinel.png",
    [
        {"text": "✦ Multi-Factor Risk Heatmap\nEarly Dropout Warning Index", "box": (0.02, 0.05, 0.34, 0.13), "target": (0.20, 0.18), "border": "#EF4444"},
        {"text": "✦ Proactive Welfare Trigger\n1-Click Emergency Voucher Grant", "box": (0.65, 0.05, 0.98, 0.13), "target": (0.80, 0.20), "border": "#22C55E"}
    ]
)

print("All annotated screenshots successfully created!")
