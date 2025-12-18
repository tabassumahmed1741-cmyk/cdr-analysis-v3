-- Analysis Queue and Job Tracking Tables
-- Created: 2024-12-17

-- Analysis jobs table
CREATE TABLE IF NOT EXISTS analysis_jobs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    file_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('cdr', 'tower_dump', 'road_map', 'mutual_connection', 'geo_intelligence')),
    status TEXT NOT NULL CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'paused', 'cancelled')),
    progress INTEGER DEFAULT 0,
    priority INTEGER DEFAULT 5,
    parameters JSONB,
    result JSONB,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    processing_time BIGINT,
    estimated_time BIGINT
);

-- Worker status tracking
CREATE TABLE IF NOT EXISTS analysis_workers (
    worker_id TEXT PRIMARY KEY,
    status TEXT NOT NULL CHECK (status IN ('idle', 'busy', 'error')),
    current_job_id TEXT REFERENCES analysis_jobs(id),
    processed_jobs INTEGER DEFAULT 0,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Job progress tracking for real-time updates
CREATE TABLE IF NOT EXISTS job_progress (
    id SERIAL PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES analysis_jobs(id) ON DELETE CASCADE,
    progress INTEGER NOT NULL,
    current_step TEXT NOT NULL,
    message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_analysis_jobs_user ON analysis_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_jobs_status ON analysis_jobs(status);
CREATE INDEX IF NOT EXISTS idx_analysis_jobs_type ON analysis_jobs(analysis_type);
CREATE INDEX IF NOT EXISTS idx_analysis_jobs_created ON analysis_jobs(created_at);
CREATE INDEX IF NOT EXISTS idx_job_progress_job ON job_progress(job_id);
CREATE INDEX IF NOT EXISTS idx_analysis_workers_status ON analysis_workers(status);
