-- Admin and Access Control System Tables
-- Created: 2024-12-17

-- Police stations table
CREATE TABLE IF NOT EXISTS police_stations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    district TEXT NOT NULL,
    state TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Station users table
CREATE TABLE IF NOT EXISTS station_users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    station_id TEXT NOT NULL REFERENCES police_stations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('station_admin', 'analyst', 'viewer')),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User permissions table
CREATE TABLE IF NOT EXISTS user_permissions (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES station_users(id) ON DELETE CASCADE,
    permission TEXT NOT NULL CHECK (permission IN ('upload_data', 'view_analysis', 'export_reports', 'manage_cases', 'delete_data', 'configure_tools')),
    granted_by TEXT,
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, permission)
);

-- System configuration table
CREATE TABLE IF NOT EXISTS system_config (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL CHECK (category IN ('upload', 'analysis', 'security', 'general')),
    config_key TEXT NOT NULL,
    config_value JSONB NOT NULL,
    description TEXT,
    updated_by TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(category, config_key)
);

-- Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'error', 'critical')),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_stations_active ON police_stations(is_active);
CREATE INDEX IF NOT EXISTS idx_station_users_station ON station_users(station_id);
CREATE INDEX IF NOT EXISTS idx_station_users_active ON station_users(is_active);
CREATE INDEX IF NOT EXISTS idx_user_permissions_user ON user_permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_system_config_category ON system_config(category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_activity_logs_severity ON activity_logs(severity);
