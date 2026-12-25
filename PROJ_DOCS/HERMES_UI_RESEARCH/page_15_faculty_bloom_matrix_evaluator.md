# Page 15: Bloom's Matrix Builder & Rubric Evaluator (`BloomMatrixBuilder.tsx`, `AssignmentEvaluator.tsx`)

## 1. What to Remove
- **Remove Cluttered Tabular Overlays**: Distraction-free two-pane grading suite.
- **Remove AI Sparkle Badges**: Clearly delineate AI-generated rubric suggestions from faculty-finalized criteria.

## 2. Bloom's Matrix Question Builder (`BloomMatrixBuilder.tsx`)
- **Focal Point**: The Cognitive Balance Distribution Table:
  - Questions mapped across Bloom's 6 levels: L1 Remember, L2 Understand, L3 Apply, L4 Analyze, L5 Evaluate, L6 Create.
  - Course Outcome (CO) tags for each question.
  - Difficulty weighting visualizer ensuring balanced assessment.
  - Primary CTA: `Save & Author Question Paper`.

## 3. Split-Screen Rubric Evaluator (`AssignmentEvaluator.tsx`)
- **Left Pane (60%)**: High-fidelity student PDF submission viewer with zoom and page controls.
- **Right Pane (40%)**: Structured grading rubrics with point sliders (`Problem Formulation: 5/5`, `Implementation: 8/10`, `Analysis: 5/5`), feedback text box, and single primary CTA `Commit Grade & Publish to Student`.
