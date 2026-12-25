import os
import re

SRC_DIR = r"d:\Master_Folder\academia-x\src"

def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    original = content

    # 1. Replace #76B900 (acid lime) with #10B981 (calm forest sage)
    content = content.replace("#76B900", "#10B981")
    content = content.replace("#76b900", "#10B981")

    # 2. Replace #00BFFF (electric cyan) with #3B82F6 (calm dusk blue)
    content = content.replace("#00BFFF", "#3B82F6")
    content = content.replace("#00bfff", "#3B82F6")

    # 3. Replace gradient text clips: text-transparent bg-clip-text bg-gradient-to-...
    content = re.sub(
        r'text-transparent\s+bg-clip-text\s+bg-gradient-to-[a-z0-9\-\/]+',
        'text-[var(--color-text-primary)] font-bold',
        content
    )
    content = re.sub(
        r'bg-gradient-to-r\s+from-purple-\d+\s+to-[a-z0-9\-]+',
        'bg-[var(--color-surface-secondary)] border border-[var(--color-border)]',
        content
    )
    content = re.sub(
        r'bg-gradient-to-br\s+from-purple-\d+\s+to-[a-z0-9\-]+',
        'bg-[var(--color-surface-secondary)] border border-[var(--color-border)]',
        content
    )

    # 4. Remove bouncing and distracting pulse animations
    content = content.replace("animate-bounce", "transition-all duration-150")
    # Replace pulsing on cards, but keep subtle pulse on active status dots if necessary
    content = re.sub(r'animate-pulse\s+shadow-lg', 'shadow-sm', content)

    # 5. Replace backdrop-blur overlays
    content = re.sub(r'backdrop-blur-[a-z0-9]+', 'bg-[var(--color-surface-primary)]', content)

    # 6. Replace tiny all-caps micro text
    content = content.replace("text-[10px] font-mono uppercase tracking-wider", "text-xs font-medium")
    content = content.replace("text-[10px] uppercase tracking-wider", "text-xs font-medium")
    content = content.replace("text-[9px] uppercase tracking-wider", "text-[11px] font-medium")

    # 7. Replace overly pill-shaped rounded-full badges on rectangular items
    content = re.sub(
        r'rounded-full\s+px-3\s+py-1\s+text-xs\s+font-mono\s+bg-#10B981/10',
        'rounded-md px-2.5 py-1 text-xs font-medium bg-[#10B981]/10',
        content
    )

    if content != original:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

modified_files = []
total_files = 0

for root, _, files in os.walk(SRC_DIR):
    for file in files:
        if file.endswith((".tsx", ".ts", ".css")):
            total_files += 1
            full_path = os.path.join(root, file)
            if process_file(full_path):
                modified_files.append(full_path)

print(f"Scanned {total_files} files in {SRC_DIR}.")
print(f"Updated {len(modified_files)} files with new design system tokens.")
