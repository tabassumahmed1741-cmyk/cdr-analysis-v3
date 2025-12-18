-- Integration System Database Schema
-- Developer: Rifat Ahmed (01760502222)
-- Purpose: Support project file integration with zero data loss

-- Integration status tracking
CREATE TABLE IF NOT EXISTS integration_status (
  id VARCHAR(255) PRIMARY KEY,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP,
  current_phase VARCHAR(50) NOT NULL,
  progress INTEGER DEFAULT 0,
  conflicts_detected INTEGER DEFAULT 0,
  conflicts_resolved INTEGER DEFAULT 0,
  backup_created BOOLEAN DEFAULT FALSE,
  rollback_available BOOLEAN DEFAULT FALSE,
  can_proceed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Integration logs
CREATE TABLE IF NOT EXISTS integration_logs (
  id VARCHAR(255) PRIMARY KEY,
  integration_id VARCHAR(255) REFERENCES integration_status(id),
  timestamp TIMESTAMP NOT NULL,
  phase VARCHAR(50) NOT NULL,
  action VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL,
  details TEXT,
  user_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Backup metadata
CREATE TABLE IF NOT EXISTS backup_metadata (
  id VARCHAR(255) PRIMARY KEY,
  timestamp TIMESTAMP NOT NULL,
  type VARCHAR(50) NOT NULL,
  source VARCHAR(50) NOT NULL,
  size BIGINT NOT NULL,
  checksum VARCHAR(64) NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  codebase_backed_up BOOLEAN DEFAULT FALSE,
  database_backed_up BOOLEAN DEFAULT FALSE,
  media_backed_up BOOLEAN DEFAULT FALSE,
  configs_backed_up BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Conflict detection
CREATE TABLE IF NOT EXISTS detected_conflicts (
  id SERIAL PRIMARY KEY,
  integration_id VARCHAR(255) REFERENCES integration_status(id),
  type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  source_a TEXT NOT NULL,
  source_b TEXT NOT NULL,
  description TEXT NOT NULL,
  auto_resolvable BOOLEAN DEFAULT FALSE,
  suggested_resolution TEXT,
  resolved BOOLEAN DEFAULT FALSE,
  resolution_applied VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data integrity checks
CREATE TABLE IF NOT EXISTS integrity_checks (
  id SERIAL PRIMARY KEY,
  integration_id VARCHAR(255) REFERENCES integration_status(id),
  table_name VARCHAR(255) NOT NULL,
  record_count_before INTEGER NOT NULL,
  record_count_after INTEGER NOT NULL,
  duplicates_detected INTEGER DEFAULT 0,
  duplicates_removed INTEGER DEFAULT 0,
  checksum_before VARCHAR(64) NOT NULL,
  checksum_after VARCHAR(64) NOT NULL,
  passed BOOLEAN DEFAULT TRUE,
  issues TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merge rules
CREATE TABLE IF NOT EXISTS merge_rules (
  id VARCHAR(255) PRIMARY KEY,
  conflict_type VARCHAR(50) NOT NULL,
  strategy VARCHAR(50) NOT NULL,
  namespace VARCHAR(255),
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_integration_logs_integration_id ON integration_logs(integration_id);
CREATE INDEX idx_integration_logs_timestamp ON integration_logs(timestamp);
CREATE INDEX idx_conflicts_integration_id ON detected_conflicts(integration_id);
CREATE INDEX idx_conflicts_resolved ON detected_conflicts(resolved);
CREATE INDEX idx_integrity_checks_integration_id ON integrity_checks(integration_id);
CREATE INDEX idx_backup_metadata_timestamp ON backup_metadata(timestamp);

-- Insert default merge rules
INSERT INTO merge_rules (id, conflict_type, strategy, priority) VALUES
  ('rule-route-rename', 'route', 'rename', 1),
  ('rule-table-manual', 'table', 'manual', 10),
  ('rule-api-rename', 'api', 'rename', 2),
  ('rule-config-rename', 'config', 'rename', 1),
  ('rule-namespace-merge', 'namespace', 'merge', 5)
ON CONFLICT (id) DO NOTHING;
