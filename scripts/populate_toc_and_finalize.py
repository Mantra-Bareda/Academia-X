import docx
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def finalize_toc():
    doc = docx.Document("AcademiaX_PBL_Project_Report.docx")
    t2 = doc.tables[2]
    
    page_mapping = {
        2: "6",
        3: "8",
        4: "10",
        5: "11",
        6: "12",
        7: "13",
        8: "15",
        9: "17",
        10: "22",
        11: "23",
        12: "24"
    }
    
    for row_idx, page_str in page_mapping.items():
        cell = t2.rows[row_idx].cells[2]
        cell.text = page_str
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in p.runs:
            r.font.name = "Times New Roman"
            r.font.size = Pt(11)
            r.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
            
    doc.save("AcademiaX_PBL_Project_Report.docx")
    print("Table of Contents populated successfully.")

if __name__ == "__main__":
    finalize_toc()
