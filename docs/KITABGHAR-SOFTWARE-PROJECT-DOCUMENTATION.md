# KitabGhar — Master Software Project Documentation

- **Project Name**: **KitabGhar — Ebook Management System & Institutional Library Platform**
- **Document ID**: `KG-MASTER-01`
- **Version**: `3.0` (Phase 5 QA & Audit Complete)
- **Last Updated**: `2026-12-16`
- **Technology Mandate**: **JavaScript & JSX Only** (React, Vite, Tailwind CSS, Node.js, Express, Sequelize, MySQL 8+) — see [`AGENTS.md`](../AGENTS.md)
- **Primary Reference Specification**: [`docs/reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf`](./reference/61702_PCC-CSM791_Software_Tools-Techniques_Manual.pdf) (Experiments 1–11)

---

## 1. Executive Summary
**KitabGhar** is a full-stack JavaScript web application implementing both a **Digital eBook Management Platform** (storefront, publishing, multi-format uploads, search/NLP/voice discovery, commerce/subscriptions, `PDF.js`/`EPUB.js` online reader, TTS, themes, secure sharing, AI/rules recommendations) and a strictly separated **Institutional Library Management System** (institutions, branches, librarians, students, faculty, physical book/journal/magazine copies, issue/return/renewal transactions, overdue fine calculations, and bills).

---

## 2. Complete Documentation Index

### A. Architecture, Planning, SRS & Data Modeling (Experiments 1, 2, 3, 6 & 11)
1. [01. Project Overview](./architecture/project-overview.md)
2. [02. Problem Statement (Exp 1)](./architecture/problem-statement.md)
3. [03. Project Scope (Exp 1 & 2)](./architecture/project-scope.md)
4. [04. Infrastructure Requirements (Exp 1 & 2)](./architecture/infrastructure-requirements.md)
5. [05. Software Requirement Specification — SRS (Exp 2)](./architecture/software-requirement-specification.md)
6. [06. Software Requirement Analysis (Exp 6)](./architecture/software-requirement-analysis.md)
7. [07. System Architecture](./architecture/system-architecture.md)
8. [08. Technology Stack](./architecture/technology-stack.md)
9. [09. Database Design (Exp 3 & 4)](./architecture/database-design.md)
10. [10. Complete Data Dictionary (Exp 3 Preserved & Expanded)](./architecture/data-dictionary.md)
11. [11. Functional Requirements](./architecture/functional-requirements.md)
12. [12. Non-Functional Requirements](./architecture/non-functional-requirements.md)
13. [13. User Roles & Permissions](./architecture/user-roles-and-permissions.md)
14. [14. Implementation Roadmap](./architecture/implementation-roadmap.md)
15. [15. Future Development Report (Exp 11)](./architecture/future-development.md)

*(Phase 1 preliminary drafts are also preserved in `docs/architecture/01-*`–`08-*` for audit history.)*

### B. Software Design & CASE Tool Diagrams (Experiments 3, 4 & 9)
- [Diagrams README & Regeneration Guide](./diagrams/README.md)
- **Context Level Diagram (Exp 3)**: [PlantUML](./diagrams/source/context-level-diagram.puml) | [SVG](./diagrams/rendered/context-level-diagram.svg) | [draw.io](./diagrams/source/context-level-diagram.drawio)
- **Use Case Diagram (Exp 4 & 9)**: [PlantUML](./diagrams/source/use-case-diagram.puml) | [SVG](./diagrams/rendered/use-case-diagram.svg)
- **Class Diagram (Exp 4 & 9)**: [PlantUML](./diagrams/source/class-diagram.puml) | [SVG](./diagrams/rendered/class-diagram.svg)
- **Entity-Relationship Diagram (Exp 9)**: [PlantUML](./diagrams/source/er-diagram.puml) | [SVG](./diagrams/rendered/er-diagram.svg) | [draw.io](./diagrams/source/er-diagram.drawio)
- **Activity Diagrams (Exp 4)**:
  - Customer Activity: [PlantUML](./diagrams/source/customer-activity-diagram.puml) | [SVG](./diagrams/rendered/customer-activity-diagram.svg)
  - Administrator Activity: [PlantUML](./diagrams/source/admin-activity-diagram.puml) | [SVG](./diagrams/rendered/admin-activity-diagram.svg)
- **Sequence Diagrams (Exp 9 — 7 Flows)**:
  - User Login: [PUML](./diagrams/source/seq-user-login.puml) | [SVG](./diagrams/rendered/seq-user-login.svg)
  - eBook Search: [PUML](./diagrams/source/seq-ebook-search.puml) | [SVG](./diagrams/rendered/seq-ebook-search.svg)
  - eBook Upload: [PUML](./diagrams/source/seq-ebook-upload.puml) | [SVG](./diagrams/rendered/seq-ebook-upload.svg)
  - Book Purchase: [PUML](./diagrams/source/seq-book-purchase.puml) | [SVG](./diagrams/rendered/seq-book-purchase.svg)
  - Online Reading & Sync: [PUML](./diagrams/source/seq-online-reading.puml) | [SVG](./diagrams/rendered/seq-online-reading.svg)
  - Physical Book Issuing: [PUML](./diagrams/source/seq-physical-issue.puml) | [SVG](./diagrams/rendered/seq-physical-issue.svg)
  - Physical Book Returning: [PUML](./diagrams/source/seq-physical-return.puml) | [SVG](./diagrams/rendered/seq-physical-return.svg)

### C. Testing Phase Documentation & Automated Suites (Experiments 7 & 10)
1. [01. Test Plan](./testing/01-test-plan.md)
2. [02. Test Cases](./testing/02-test-cases.md)
3. [03. Test Scenarios](./testing/03-test-scenarios.md)
4. [04. Test Data](./testing/04-test-data.md)
5. [05. Defect Report](./testing/05-defect-report.md)
6. [06. Test Execution Report](./testing/06-test-execution-report.md)
7. [07. Requirement Traceability Matrix (RTM)](./testing/07-requirement-traceability-matrix.md)
8. [08. Performance Test Report](./testing/08-performance-test-report.md)
9. [09. User Acceptance Test (UAT) Report](./testing/09-user-acceptance-test-report.md)
10. [10. Test Summary Report](./testing/10-test-summary-report.md)
- **Automated Test Code**: [`server/tests/experiment10.test.js`](../server/tests/experiment10.test.js), [`server/tests/phase3.test.js`](../server/tests/phase3.test.js), [`server/tests/phase5.test.js`](../server/tests/phase5.test.js)

### D. Software Configuration Management (Experiment 8)
1. [01. SCM Plan](./scm/01-scm-plan.md)
2. [02. Configuration Identification](./scm/02-configuration-identification.md)
3. [03. Change Request & Control Log](./scm/03-change-request-control-log.md)
4. [04. Version Control Log](./scm/04-version-control-log.md)
5. [05. Configuration Audit Report](./scm/05-configuration-audit-report.md)

### E. Risk Management (Experiment 8)
1. [01. Risk Management Plan](./risk-management/01-risk-management-plan.md)
2. [02. Risk Register](./risk-management/02-risk-register.md)
3. [03. Risk Assessment Matrix](./risk-management/03-risk-assessment-matrix.md)
4. [04. Risk Response Plan](./risk-management/04-risk-response-plan.md)
5. [05. Risk Monitoring Report](./risk-management/05-risk-monitoring-report.md)

### F. Production Deployment, Operations & Final QA Audit (Phase 5)
1. [Deployment Guide](./deployment/deployment-guide.md)
2. [External Integrations & Fallbacks Guide](./deployment/external-integrations-guide.md)
3. [Database Setup, Backup & Recovery Guide](./deployment/database-setup-and-backup-guide.md)
4. [Troubleshooting Guide](./deployment/troubleshooting-guide.md)
5. [Nginx Reverse Proxy Configuration](../deploy/nginx.conf.example)
6. [Final Project QA, Security & Deployment Audit](./FINAL-PROJECT-AUDIT.md)
