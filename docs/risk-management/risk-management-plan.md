# Risk Management Plan & Initial Risk Register (Experiment 8)

## 1. Risk Assessment Matrix Criteria
- **Likelihood**: Low (1), Medium (2), High (3)
- **Impact**: Low (1), Medium (2), High (3)
- **Priority Score**: Likelihood × Impact (1–3 Low, 4–6 Medium, 9 High)

## 2. Initial Risk Register
| Risk ID | Description | Likelihood | Impact | Mitigation Strategy | Contingency Plan | Status |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **RSK-01** | Accidental introduction of TypeScript (`.ts`/`.tsx`/`@types/*`) by tooling or dependencies | Medium | High | `AGENTS.md` explicit ban + `scripts/verify-no-ts.js` automated scanner | Reject/refactor offending files back to `.js`/`.jsx` before commit | Mitigated |
| **RSK-02** | Mixing Digital Storefront purchases with Physical Library circulation workflows | Medium | High | Separate DB tables, separate service/controller/route namespaces | Code review checklist verifying zero cross-domain FK coupling | Mitigated |
| **RSK-03** | Plaintext password or secret leakage (as shown in PDF Exp 3 `Login` table) | Low | High | `bcrypt` hashing (`BCRYPT_SALT_ROUNDS=12`), Sequelize default scope exclusions, `.env` gitignored | Rotate JWT/DB credentials and invalidate refresh tokens | Mitigated |
| **RSK-04** | Local MySQL / Docker unavailability blocking live migration execution | High | Medium | Provide `docker-compose.yml` + graceful `/api/v1/health` degraded reporting | Run migrations as soon as MySQL 8.x or Docker is provisioned | Active (Env Blocker) |
| **RSK-05** | Response time exceeding Exp 2 `< 3 seconds` constraint under multi-user load | Medium | Medium | MySQL indexes on search/circulation columns, connection pooling, gzip compression | Add Redis caching and query tuning in Phase 2/3 | Monitoring |
