# PostgreSQL 17 Best Practices (2025)

## Overview

This document outlines the latest best practices for PostgreSQL 17 development,
incorporating significant performance improvements, new features, and
optimization strategies released in 2025.

## Key New Features in PostgreSQL 17

### Performance Improvements

#### Enhanced Write Operations

- **WAL Processing**: Enhancements to write-ahead log (WAL) processing double
  PostgreSQL's ability to handle concurrent transactions
- **Improved Vacuum**: Memory footprint reduced by up to 20 times with 20%
  faster vacuum operations
- **Better Query Optimization**: Eliminates redundant IS NOT NULL checks and
  improves B-tree index scans

#### WAL Summarizer

A new feature that tracks changes more efficiently, reducing the need to scan
large log files:

```sql
-- Check WAL summarizer status
SELECT * FROM pg_stat_wal_summary;

-- Configure WAL summarizer
SET wal_summarizer = on;
SET wal_summarizer_max_lag = '1min';
```

#### Incremental Backups

Support for incremental backups that capture only changes since the last backup:

```bash
# Create incremental backup
pg_basebackup -D /backup/incremental -c fast -X stream --incremental /backup/previous

# Restore from incremental backup
pg_combinebackup /backup/base /backup/incremental -o /restore/location
```

### JSON Enhancements

#### JSON_TABLE Function

Convert JSON data into standard PostgreSQL tables:

```sql
-- JSON_TABLE example
SELECT *
FROM JSON_TABLE(
    '{"users": [{"id": 1, "name": "John"}, {"id": 2, "name": "Jane"}]}',
    '$.users[*]'
    COLUMNS (
        id INT PATH '$.id',
        name VARCHAR(50) PATH '$.name'
    )
) AS user_data;
```

### Enhanced Common Table Expressions (CTEs)

Optimized materialized CTEs for better query planning:

```sql
-- Optimized CTE with materialization control
WITH RECURSIVE department_hierarchy AS (
    SELECT id, name, parent_id, 1 as level
    FROM departments
    WHERE parent_id IS NULL

    UNION ALL

    SELECT d.id, d.name, d.parent_id, dh.level + 1
    FROM departments d
    JOIN department_hierarchy dh ON d.parent_id = dh.id
)
SELECT * FROM department_hierarchy
ORDER BY level, name;
```

## Performance Optimization Best Practices

### 1. Configuration Tuning

#### Memory Configuration

```postgresql
# postgresql.conf optimizations for PostgreSQL 17

# Memory settings
shared_buffers = 256MB                    # 25% of RAM for smaller systems
effective_cache_size = 1GB                # 75% of RAM
work_mem = 4MB                           # Per-connection memory for sorts/hashes
maintenance_work_mem = 64MB               # For maintenance operations

# WAL settings
wal_buffers = 16MB                       # WAL buffer size
checkpoint_completion_target = 0.9        # Spread checkpoints
max_wal_size = 1GB                       # Maximum WAL size
min_wal_size = 80MB                      # Minimum WAL size

# Connection settings
max_connections = 200                     # Adjust based on workload
```

#### Query Optimization Settings

```postgresql
# Query planner settings
random_page_cost = 1.1                   # For SSDs
seq_page_cost = 1.0                      # Sequential scan cost
cpu_tuple_cost = 0.01                    # CPU cost per tuple
cpu_operator_cost = 0.0025               # CPU cost per operator

# Parallel query settings
max_parallel_workers_per_gather = 4       # Parallel workers per query
max_parallel_workers = 8                  # Total parallel workers
max_parallel_maintenance_workers = 4      # Parallel maintenance workers
```

### 2. Index Optimization

#### B-tree Index Best Practices

```sql
-- Composite index ordering (most selective first)
CREATE INDEX idx_orders_status_date ON orders (status, created_at)
WHERE status IN ('pending', 'processing');

-- Partial indexes for specific conditions
CREATE INDEX idx_active_users ON users (last_login)
WHERE status = 'active';

-- Expression indexes for computed values
CREATE INDEX idx_users_email_lower ON users (lower(email));
```

#### Advanced Index Types

```sql
-- GIN index for JSONB columns
CREATE INDEX idx_documents_metadata ON documents USING gin (metadata);

-- Full-text search indexes
CREATE INDEX idx_articles_search ON articles USING gin (to_tsvector('english', title || ' ' || content));

-- Hash indexes for equality lookups (improved in PostgreSQL 17)
CREATE INDEX idx_users_uuid ON users USING hash (uuid);
```

### 3. Query Performance Optimization

#### Efficient Query Patterns

```sql
-- Use EXISTS instead of IN for subqueries
SELECT u.*
FROM users u
WHERE EXISTS (
    SELECT 1 FROM orders o
    WHERE o.user_id = u.id
    AND o.status = 'completed'
);

-- Use LIMIT with ORDER BY for pagination
SELECT *
FROM products
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 0;

-- Use window functions for ranking
SELECT
    name,
    category,
    price,
    ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) as rank
FROM products;
```

#### Avoiding Common Performance Pitfalls

```sql
-- Bad: Leading wildcard prevents index usage
SELECT * FROM users WHERE email LIKE '%@example.com';

-- Good: Use suffix search with functional index
CREATE INDEX idx_users_email_reverse ON users (reverse(email));
SELECT * FROM users WHERE reverse(email) LIKE reverse('%@example.com');

-- Bad: Function in WHERE clause prevents index usage
SELECT * FROM orders WHERE EXTRACT(YEAR FROM created_at) = 2025;

-- Good: Use range conditions
SELECT * FROM orders
WHERE created_at >= '2025-01-01' AND created_at < '2026-01-01';
```

### 4. Connection and Resource Management

#### Connection Pooling

```sql
-- Configure connection pooling with PgBouncer
# pgbouncer.ini
[databases]
dmqa = host=localhost port=5432 dbname=dmqa user=dmqa_user

[pgbouncer]
listen_addr = 127.0.0.1
listen_port = 6432
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
```

#### Resource Limits

```sql
-- Set statement timeout to prevent long-running queries
SET statement_timeout = '30s';

-- Set lock timeout to prevent deadlocks
SET lock_timeout = '10s';

-- Set idle timeout for connections
SET idle_in_transaction_session_timeout = '10min';
```

### 5. Monitoring and Maintenance

#### Performance Monitoring Queries

```sql
-- Check long-running queries
SELECT
    pid,
    now() - pg_stat_activity.query_start AS duration,
    query,
    state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes';

-- Check index usage
SELECT
    schemaname,
    tablename,
    attname,
    n_distinct,
    correlation
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY n_distinct DESC;

-- Monitor vacuum and analyze statistics
SELECT
    schemaname,
    tablename,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables;
```

#### Automated Maintenance

```sql
-- Configure autovacuum for high-write tables
ALTER TABLE domains SET (
    autovacuum_vacuum_scale_factor = 0.1,
    autovacuum_vacuum_threshold = 1000,
    autovacuum_analyze_scale_factor = 0.05,
    autovacuum_analyze_threshold = 500
);

-- Schedule manual maintenance
-- Use pg_cron extension for scheduling
SELECT cron.schedule('vacuum-analyze', '0 2 * * *', 'VACUUM ANALYZE;');
```

## JSONB Best Practices

### 1. Efficient JSONB Operations

```sql
-- Use JSONB operators for efficient queries
SELECT * FROM domains
WHERE metadata @> '{"pattern": "Alpha_DoubleWord"}';

-- Extract specific fields efficiently
SELECT
    name,
    metadata->>'pattern' as pattern,
    metadata->'brandability'->>'score' as brandability_score
FROM domains;

-- Use JSONB path operations
SELECT * FROM domains
WHERE jsonb_path_exists(metadata, '$.components[*] ? (@.type == "ADJECTIVE")');
```

### 2. JSONB Indexing Strategies

```sql
-- GIN index for general JSONB queries
CREATE INDEX idx_domains_metadata ON domains USING gin (metadata);

-- Specific path indexes for frequent queries
CREATE INDEX idx_domains_pattern ON domains USING gin ((metadata->'pattern'));

-- Multi-column indexes with JSONB
CREATE INDEX idx_domains_pattern_score ON domains (
    (metadata->>'pattern'),
    (metadata->'brandability'->>'score')::numeric
);
```

## High-Performance Patterns

### 1. Partitioning Strategies

```sql
-- Range partitioning by date
CREATE TABLE domains_partitioned (
    id SERIAL,
    name VARCHAR(255),
    tld VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
) PARTITION BY RANGE (created_at);

-- Create partitions
CREATE TABLE domains_2025_01 PARTITION OF domains_partitioned
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE domains_2025_02 PARTITION OF domains_partitioned
FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
```

### 2. Bulk Operations

```sql
-- Efficient bulk insert with COPY
COPY domains (name, tld, metadata) FROM STDIN WITH (FORMAT csv, HEADER);

-- Bulk update with UPDATE...FROM
UPDATE domains
SET metadata = metadata || temp_updates.new_metadata
FROM temp_updates
WHERE domains.id = temp_updates.domain_id;

-- Bulk upsert with ON CONFLICT
INSERT INTO domains (name, tld, metadata)
VALUES ($1, $2, $3)
ON CONFLICT (name, tld)
DO UPDATE SET metadata = EXCLUDED.metadata;
```

### 3. Parallel Processing

```sql
-- Enable parallel query execution
SET max_parallel_workers_per_gather = 4;
SET parallel_tuple_cost = 0.1;
SET parallel_setup_cost = 1000;

-- Parallel aggregation
SELECT
    tld,
    COUNT(*) as domain_count,
    AVG((metadata->'brandability'->>'score')::numeric) as avg_brandability
FROM domains
WHERE created_at >= '2025-01-01'
GROUP BY tld;
```

## Security Best Practices

### 1. Authentication and Authorization

```sql
-- Create roles with specific permissions
CREATE ROLE dmqa_read_only;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO dmqa_read_only;

CREATE ROLE dmqa_application;
GRANT SELECT, INSERT, UPDATE, DELETE ON domains TO dmqa_application;
GRANT USAGE ON SEQUENCE domains_id_seq TO dmqa_application;

-- Row Level Security (RLS)
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_domains ON domains
FOR ALL TO dmqa_application
USING (user_id = current_user_id());
```

### 2. Data Encryption

```sql
-- Enable transparent data encryption
ALTER TABLE domains ALTER COLUMN sensitive_data TYPE TEXT
USING pgp_sym_encrypt(sensitive_data, 'encryption_key');

-- Use SSL connections
# postgresql.conf
ssl = on
ssl_cert_file = '/path/to/server.crt'
ssl_key_file = '/path/to/server.key'
```

## Backup and Recovery

### 1. Backup Strategies

```bash
# Full backup with compression
pg_dump -h localhost -U dmqa_user -d dmqa \
    --format=custom --compress=9 \
    --file=dmqa_backup_$(date +%Y%m%d).dump

# Incremental backup (PostgreSQL 17 feature)
pg_basebackup -D /backup/incremental \
    --checkpoint=fast --wal-method=stream \
    --incremental /backup/previous
```

### 2. Point-in-Time Recovery

```bash
# Configure continuous archiving
# postgresql.conf
archive_mode = on
archive_command = 'cp %p /path/to/archive/%f'

# Recovery configuration
# postgresql.conf
restore_command = 'cp /path/to/archive/%f %p'
recovery_target_time = '2025-01-15 14:30:00'
```

## Monitoring and Alerting

### 1. Key Metrics to Monitor

```sql
-- Database connections
SELECT count(*) as active_connections
FROM pg_stat_activity
WHERE state = 'active';

-- Cache hit ratio
SELECT
    schemaname,
    tablename,
    heap_blks_read,
    heap_blks_hit,
    round(heap_blks_hit::numeric / (heap_blks_hit + heap_blks_read) * 100, 2) as cache_hit_ratio
FROM pg_statio_user_tables
WHERE heap_blks_read > 0
ORDER BY cache_hit_ratio;

-- Index usage
SELECT
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

### 2. Alerting Thresholds

```sql
-- Monitor replication lag
SELECT
    client_addr,
    state,
    pg_wal_lsn_diff(pg_current_wal_lsn(), flush_lsn) as lag_bytes
FROM pg_stat_replication;

-- Monitor table bloat
SELECT
    schemaname,
    tablename,
    n_dead_tup,
    n_live_tup,
    round(n_dead_tup::numeric / n_live_tup * 100, 2) as dead_tuple_ratio
FROM pg_stat_user_tables
WHERE n_live_tup > 0
ORDER BY dead_tuple_ratio DESC;
```

## Integration with Application

### 1. Connection Management in Go

```go
import (
    "context"
    "time"
    "github.com/jackc/pgx/v5/pgxpool"
)

func setupDatabase() (*pgxpool.Pool, error) {
    config, err := pgxpool.ParseConfig(os.Getenv("DATABASE_URL"))
    if err != nil {
        return nil, err
    }

    // Configure connection pool
    config.MaxConns = 30
    config.MinConns = 5
    config.MaxConnLifetime = time.Hour
    config.MaxConnIdleTime = time.Minute * 30

    return pgxpool.NewWithConfig(context.Background(), config)
}
```

### 2. Efficient Query Patterns

```go
// Use prepared statements for repeated queries
const findDomainQuery = `
    SELECT id, name, tld, metadata
    FROM domains
    WHERE name = $1 AND tld = $2
`

func FindDomain(ctx context.Context, db *pgxpool.Pool, name, tld string) (*Domain, error) {
    var domain Domain
    err := db.QueryRow(ctx, findDomainQuery, name, tld).Scan(
        &domain.ID,
        &domain.Name,
        &domain.TLD,
        &domain.Metadata,
    )
    return &domain, err
}
```

## Conclusion

PostgreSQL 17 introduces significant performance improvements and new features
that can dramatically improve your database performance. Key areas to focus on
include:

1. **Performance**: Leverage enhanced WAL processing, improved vacuum
   operations, and better query optimization
2. **Monitoring**: Implement comprehensive monitoring and alerting for key
   metrics
3. **Maintenance**: Use automated maintenance and proper configuration tuning
4. **Security**: Implement proper authentication, authorization, and encryption
5. **Backup**: Utilize incremental backups and point-in-time recovery

By following these best practices and leveraging PostgreSQL 17's new features,
you can build a highly performant, scalable, and reliable database system for
your DMQA application.
