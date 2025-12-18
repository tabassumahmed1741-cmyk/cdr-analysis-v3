-- Database schema for persistent session management
-- User Session State Table
CREATE TABLE IF NOT EXISTS user_session_state (
    state_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    session_id VARCHAR(100) NOT NULL,
    
    -- Current State Data
    current_step VARCHAR(50) DEFAULT 'upload',
    uploaded_files JSONB DEFAULT '[]',
    file_mappings JSONB DEFAULT '{}',
    analysis_config JSONB DEFAULT '{}',
    
    -- Analysis Progress
    progress_data JSONB DEFAULT '{}',
    partial_results JSONB DEFAULT '{}',
    temp_data JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days'),
    
    UNIQUE(user_id, session_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_id ON user_session_state(user_id);
CREATE INDEX IF NOT EXISTS idx_session_id ON user_session_state(session_id);
CREATE INDEX IF NOT EXISTS idx_last_accessed ON user_session_state(last_accessed);

-- Uploaded Files Cache
CREATE TABLE IF NOT EXISTS uploaded_files_cache (
    file_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    session_id VARCHAR(100) NOT NULL,
    
    -- File Information
    original_name VARCHAR(255) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size BIGINT,
    row_count INTEGER,
    column_count INTEGER,
    
    -- File Content (for small files) or reference
    file_preview JSONB,
    column_data JSONB,
    
    -- Status
    is_processed BOOLEAN DEFAULT FALSE,
    processing_errors TEXT[],
    
    -- Timestamps
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for uploaded files
CREATE INDEX IF NOT EXISTS idx_user_session_files ON uploaded_files_cache(user_id, session_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_at ON uploaded_files_cache(uploaded_at);

-- Analysis State Cache
CREATE TABLE IF NOT EXISTS analysis_state_cache (
    cache_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    session_id VARCHAR(100) NOT NULL,
    analysis_type VARCHAR(50) NOT NULL,
    
    -- State Data
    input_data JSONB,
    parameters JSONB,
    intermediate_results JSONB,
    final_results JSONB,
    
    -- Progress
    progress_percentage INTEGER DEFAULT 0,
    current_stage VARCHAR(100),
    stage_details JSONB,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Indexes for analysis state
CREATE INDEX IF NOT EXISTS idx_user_session_type ON analysis_state_cache(user_id, session_id, analysis_type);
CREATE INDEX IF NOT EXISTS idx_updated_at ON analysis_state_cache(updated_at);

-- Function to automatically update last_accessed timestamp
CREATE OR REPLACE FUNCTION update_last_accessed()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_accessed = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-updating last_accessed
CREATE TRIGGER update_session_last_accessed
    BEFORE UPDATE ON user_session_state
    FOR EACH ROW
    EXECUTE FUNCTION update_last_accessed();

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM user_session_state WHERE expires_at < CURRENT_TIMESTAMP;
    DELETE FROM uploaded_files_cache WHERE uploaded_at < (CURRENT_TIMESTAMP - INTERVAL '7 days');
    DELETE FROM analysis_state_cache WHERE created_at < (CURRENT_TIMESTAMP - INTERVAL '7 days');
END;
$$ LANGUAGE plpgsql;
