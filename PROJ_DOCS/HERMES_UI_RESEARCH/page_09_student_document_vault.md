# Page 09: Document Vault & Instant Certificates (`src/pages/student/DocumentVaultPortal.tsx`)

## 1. What to Remove
- **Remove Fake Digital Seals**: Replace cartoonish gold badge graphics with authentic cryptographic proof readouts (HMAC-SHA256 signatures).
- **Remove Multiple Competing Request CTAs**: Unified certificate request drawer.

## 2. Dominant Focal Point
- **The Certificate Generation & Issuance Station**: Quick request panel for:
  - *Bonafide Certificate* (For bank loans, passport, transit pass).
  - *No Objection Certificate (NOC)* (For internships, conferences).
  - *Character Certificate* (For scholarship and job applications).
  - *Course Completion Certificate*.

## 3. Single Primary CTA Button
- **Appearance**: Solid Dusk Blue (`#3B82F6`), height `40px`, text `Request Certificate`.

## 4. Active Issued Certificates Ledger
- **Columns**: Certificate Type, Reference Number (`CERT-BON-2026-091`), Issue Date, Digital Signature Proof, QR Verification Code, Actions (`View PDF`, `Download PDF`, `Verify Publicly`).
- **QR Modal**: Generates high-contrast QR code linking directly to public verification URL `/api/certificates/verify/:ref`.

## 5. Central Document Vault Section
- Secure repository storing matriculation mark sheets, entrance score cards, transfer certificates, and category affidavits with upload/preview actions.
