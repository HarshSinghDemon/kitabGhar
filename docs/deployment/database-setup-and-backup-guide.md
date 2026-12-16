# KitabGhar — Database Setup, Backup & Recovery Guide

**Version:** 1.0  
**Last Updated:** 2026-12-16  
**Database Engine:** MySQL 8.4 InnoDB (`utf8mb4_unicode_ci`)  
**ORM & Migrator:** Sequelize 6 + Umzug (`server/src/migrations/001`–`007`)

---

## 1. Initial Provisioning

Create a dedicated least-privilege database user in MySQL 8+:

```sql
CREATE DATABASE IF NOT EXISTS kitabghar_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'kitabghar_app'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
  ON kitabghar_db.* TO 'kitabghar_app'@'localhost';
FLUSH PRIVILEGES;
```

Run migrations & baseline seeders cleanly (idempotent):

```bash
cd server
npm run db:test
npm run db:migrate:status
npm run db:migrate
npm run db:seed
```

---

## 2. Backup Procedure (Before Every Upgrade or Migration)

Always capture both the MySQL database and private upload files (`UPLOAD_DIR`) before running new migrations or restoring snapshots:

```bash
BACKUP_DIR="/var/backups/kitabghar/$(date +%Y-%m-%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

# 1. Logical point-in-time consistent MySQL dump (no table locking on InnoDB)
mysqldump \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  --hex-blob \
  -u kitabghar_app -p kitabghar_db | gzip > "$BACKUP_DIR/kitabghar_db.sql.gz"

# 2. Private uploads (eBooks, covers, support attachments)
tar -czf "$BACKUP_DIR/kitabghar_uploads.tar.gz" -C /var/lib/kitabghar uploads
```

### Automated Nightly Cron Example

```cron
0 2 * * * /usr/local/bin/kitabghar-backup.sh >> /var/log/kitabghar-backup.log 2>&1
```

Retain at least 7 daily, 4 weekly, and 3 monthly off-site encrypted snapshots.

---

## 3. Safe Restore & Rollback Procedure

1. Put the API in maintenance mode (`pm2 stop kitabghar-api`).
2. Restore uploads and database snapshot:

```bash
gunzip -c /var/backups/kitabghar/<TIMESTAMP>/kitabghar_db.sql.gz | mysql -u kitabghar_app -p kitabghar_db
tar -xzf /var/backups/kitabghar/<TIMESTAMP>/kitabghar_uploads.tar.gz -C /var/lib/kitabghar
```

3. Verify Umzug migration table state and health check:

```bash
cd server
npm run db:migrate:status
npm run db:test
pm2 start kitabghar-api
```

4. If rolling back a schema migration without full snapshot restore, inspect `npm run db:migrate:status` and run `npm run db:migrate:undo` carefully (verify backups first, as `down()` drops newly added tables/columns).
