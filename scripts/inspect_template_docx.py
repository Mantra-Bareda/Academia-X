import docx

doc = docx.Document('template_converted.docx')
print(f"Total paragraphs: {len(doc.paragraphs)}")
print(f"Total tables: {len(doc.tables)}")

for i, p in enumerate(doc.paragraphs):
    txt = p.text.replace('\n', ' ').strip()
    if txt:
        print(f"P{i:02d}: {txt}")

for i, t in enumerate(doc.tables):
    print(f"\n--- Table {i} ({len(t.rows)} rows, {len(t.columns)} cols) ---")
    for r_idx, row in enumerate(t.rows):
        cells = [c.text.replace('\n', ' ').strip() for c in row.cells]
        print(f"  Row {r_idx:02d}: {cells}")
