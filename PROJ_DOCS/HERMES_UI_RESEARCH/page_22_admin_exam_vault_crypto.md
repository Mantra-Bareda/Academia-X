# Page 22: Cryptographic Examination Paper Vault (`src/pages/admin/ExamVaultPortal.tsx`)

## 1. What to Remove
- **Remove Unencrypted Paper Storage**: Full AES-256-GCM encryption with immutable SHA-256 paper fingerprints.
- **Remove Single-Person Access**: Dual-custodian M-of-N key quorum requirement.

## 2. Dominant Focal Point
- **The Dual-Custodian Quorum Progress Console**:
  - Requires simultaneous authorization from both the **Controller of Examinations (COE)** and the **Department Head (HOD)**.
  - Visual Quorum Progress Bar: `[ Key 1: COE Approved ] [ Key 2: Pending HOD ]`.

## 3. Decryption & Printing Station
- Once the dual-key quorum is satisfied:
  - Primary CTA: `Decrypt Examination Paper for Secure Print`.
  - Dynamic Security Watermarking: Prints paper with authorized officer's name, timestamp, and machine IP address across every page.
  - Immutable Audit Trail: Logs every print and decryption event with cryptographic proof.
