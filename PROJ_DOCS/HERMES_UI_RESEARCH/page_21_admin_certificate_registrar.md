# Page 21: Certificate Registrar & Cryptographic Authority (`src/pages/admin/CertificateRegistrarPortal.tsx`)

## 1. What to Remove
- **Remove Unsigned Paper Certificates**: 100% digital, cryptographic issuance with tamper-evident SHA-256 signatures and QR verification.

## 2. Dominant Focal Point
- **The Registrar Approval & Digital Signing Queue**:
  - Displays pending student certificate requests.
  - Single Primary CTA: `Digitally Sign & Approve Certificate`.

## 3. Certificate Details & Public Registry
- Institutional Signing Key Status (`Active / Secure`).
- Public verification lookup allowing third-party employers and foreign universities to verify certificates via reference ID or QR code.
