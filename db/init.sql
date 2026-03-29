-- NAS Platform — PostgreSQL Schema
-- All tables for the process automation marketplace

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    plan VARCHAR(50) NOT NULL DEFAULT 'free',
    magic_token VARCHAR(255),
    magic_token_expires TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_companies_slug ON companies(slug);
CREATE INDEX idx_companies_email ON companies(email);

-- Processes table
CREATE TABLE processes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    config JSONB NOT NULL DEFAULT '{}',
    last_run_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_processes_company ON processes(company_id);
CREATE INDEX idx_processes_status ON processes(status);
CREATE INDEX idx_processes_type ON processes(type);

-- Process logs table
CREATE TABLE process_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    process_id UUID NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    level VARCHAR(20) NOT NULL DEFAULT 'info',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_process_logs_process ON process_logs(process_id);
CREATE INDEX idx_process_logs_created ON process_logs(created_at DESC);
CREATE INDEX idx_process_logs_level ON process_logs(level);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    process_id UUID NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    result JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_process ON tasks(process_id);
CREATE INDEX idx_tasks_status ON tasks(status);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER companies_updated_at
    BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER processes_updated_at
    BEFORE UPDATE ON processes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed: catalog of available process types
CREATE TABLE process_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'cog',
    price_monthly INTEGER NOT NULL DEFAULT 0,
    features JSONB NOT NULL DEFAULT '[]',
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO process_catalog (type, name, description, icon, price_monthly, features) VALUES
(
    'lead_hunter',
    'LeadHunter',
    'Automatyczne wyszukiwanie kontaktów B2B i wysyłka cold outreach. Znajduje potencjalnych klientów na podstawie Twoich kryteriów.',
    'target',
    299,
    '["Wyszukiwanie leadów B2B", "Automatyczny cold email", "Scoring kontaktów", "CRM integration", "Raporty tygodniowe"]'
),
(
    'social_pilot',
    'SocialPilot',
    'Autonomiczne tworzenie contentu i publikacja na social media. AI generuje posty dopasowane do Twojej marki.',
    'share',
    199,
    '["Generowanie postów AI", "Auto-publikacja", "LinkedIn + Twitter", "Kalendarz contentu", "Analityka engagement"]'
),
(
    'weekly_report',
    'WeeklyReport',
    'Tygodniowy raport biznesowy generowany z danych Twojej firmy. Kluczowe metryki, trendy i rekomendacje.',
    'chart',
    99,
    '["Raport PDF co tydzień", "Kluczowe KPI", "Trendy i anomalie", "Rekomendacje AI", "Email delivery"]'
);
