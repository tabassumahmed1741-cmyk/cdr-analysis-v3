-- Security, Backup, and Audit System Tables
-- Created: 2024-12-17

-- Backup records table
CREATE TABLE IF NOT EXISTS system_backups (
    id TEXT PRIMARY KEY,
    backup_type TEXT NOT NULL CHECK (backup_type IN ('full', 'incremental', 'manual')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'failed')),
    file_path TEXT,
    size_bytes BIGINT,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    error_message TEXT,
    created_by TEXT,
    checksum TEXT
);

-- Data integrity checks table
CREATE TABLE IF NOT EXISTS integrity_checks (
    id SERIAL PRIMARY KEY,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    checksum TEXT NOT NULL,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL CHECK (status IN ('valid', 'corrupted', 'missing'))
);

-- Security incidents table
CREATE TABLE IF NOT EXISTS security_incidents (
    id SERIAL PRIMARY KEY,
    incident_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    user_id TEXT,
    ip_address TEXT,
    details JSONB,
    resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP,
    resolved_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rate limit tracking table
CREATE TABLE IF NOT EXISTS rate_limit_violations (
    id SERIAL PRIMARY KEY,
    identifier TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    request_count INTEGER NOT NULL,
    window_start TIMESTAMP NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Encryption keys management (metadata only, never store actual keys)
CREATE TABLE IF NOT EXISTS encryption_metadata (
    id SERIAL PRIMARY KEY,
    key_id TEXT UNIQUE NOT NULL,
    algorithm TEXT NOT NULL,
    purpose TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    rotated_at TIMESTAMP,
    status TEXT NOT NULL CHECK (status IN ('active', 'rotated', 'revoked'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_backups_type ON system_backups(backup_type);
CREATE INDEX IF NOT EXISTS idx_backups_status ON system_backups(status);
CREATE INDEX IF NOT EXISTS idx_backups_start_time ON system_backups(start_time);
CREATE INDEX IF NOT EXISTS idx_integrity_resource ON integrity_checks(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_security_incidents_severity ON security_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_security_incidents_created ON security_incidents(created_at);
CREATE INDEX IF NOT EXISTS idx_rate_violations_identifier ON rate_limit_violations(identifier);
CREATE INDEX IF NOT EXISTS idx_encryption_status ON encryption_metadata(status);
