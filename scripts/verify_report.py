import docx
import os

doc = docx.Document('AcademiaX_PBL_Project_Report.docx')
size = os.path.getsize('AcademiaX_PBL_Project_Report.docx')
print(f"File size: {size / 1024:.2f} KB ({size} bytes)")
print(f"Paragraphs: {len(doc.paragraphs)}")
print(f"Tables: {len(doc.tables)}")

words = sum(len(p.text.split()) for p in doc.paragraphs)
for t in doc.tables:
    for row in t.rows:
        for c in row.cells:
            words += sum(len(p.text.split()) for p in c.paragraphs)
print(f"Total word count: {words}")

# Count page breaks
page_breaks = 0
for p in doc.paragraphs:
    for run in p.runs:
        if 'w:br' in run._r.xml and 'type="page"' in run._r.xml:
            page_breaks += 1
print(f"Explicit page breaks: {page_breaks}")

# Check embedded images
images = 0
for p in doc.paragraphs:
    for run in p.runs:
        if 'w:drawing' in run._r.xml or 'a:blip' in run._r.xml:
            images += 1
print(f"Embedded images: {images}")
