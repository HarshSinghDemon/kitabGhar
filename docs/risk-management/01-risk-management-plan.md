# 1. Risk Management Plan — KitabGhar (Experiment 8)

- **Document ID**: `KG-RSK-01`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 8 (`Risk Management Plan`, Page 17)

---

## 1. Framework & Purpose
This plan defines the continuous identification, qualitative/quantitative assessment, mitigation planning, contingency response, and monitoring of technical, security, operational, and compliance risks across KitabGhar.

## 2. Risk Identification Techniques
- Architecture & code-path reviews (`server/src/services/`, `client/src/pages/`).
- Specification gap analysis against Experiments 1–11 of the reference PDF.
- Automated checks (`verify-no-ts.js`, `npm test`, `npm run build`).
- Environment & external dependency audits (MySQL, SMTP, Razorpay, file storage).

## 3. Risk Assessment Scale
- **Likelihood**: Low (`1`), Medium (`2`), High (`3`)
- **Impact**: Low (`1`), Medium (`2`), High (`3`)
- **Priority Score (`L × I`)**:
  - `1–2`: **Low**
  - `3–4`: **Medium**
  - `6–9`: **High**

## 4. Roles & Review Cadence
- **Risk Manager / Lead Architect**: Maintains Risk Register and approves response plans.
- **Backend / Security Engineer**: Monitors auth, RBAC, payment, storage, and DB transaction risks.
- **Review Frequency**: Re-evaluated at every phase gate (Phases 1–5) and before production deployment.
