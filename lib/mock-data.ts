// ─── System Overview ──────────────────────────────────────────────────────────
export const systemStats = {
  cpu: 42,
  ram: 67,
  disk: 53,
  activeContainers: 18,
  runningProjects: 7,
  databases: 5,
  redisMemoryMB: 284,
  minioStorageGB: 12.4,
}

// ─── Time-series helpers ──────────────────────────────────────────────────────
function makeTimeSeries(points: number, baseValue: number, variance: number) {
  const now = Date.now()
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 5 * 60 * 1000).toLocaleTimeString('en', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    value: Math.max(0, Math.min(100, baseValue + (Math.random() - 0.5) * variance * 2)),
  }))
}

export const cpuHistory = makeTimeSeries(24, 42, 20)
export const memoryHistory = makeTimeSeries(24, 67, 15)
export const containerHistory = Array.from({ length: 24 }, (_, i) => ({
  time: new Date(Date.now() - (24 - i) * 5 * 60 * 1000).toLocaleTimeString('en', {
    hour: '2-digit',
    minute: '2-digit',
  }),
  value: 14 + Math.floor(Math.random() * 6),
}))

// ─── Recent Activity ──────────────────────────────────────────────────────────
export const recentActivity = [
  { id: 1, type: 'container_start', message: 'Container api-gateway started', time: '2 min ago', severity: 'success' },
  { id: 2, type: 'db_create', message: 'Database shop_db created', time: '8 min ago', severity: 'info' },
  { id: 3, type: 'bucket_delete', message: 'Bucket old-assets deleted', time: '15 min ago', severity: 'warning' },
  { id: 4, type: 'user_login', message: 'User admin@example.com logged in', time: '22 min ago', severity: 'info' },
  { id: 5, type: 'deployment', message: 'Deployment shop-frontend finished', time: '34 min ago', severity: 'success' },
  { id: 6, type: 'container_stop', message: 'Container legacy-worker stopped', time: '1 hr ago', severity: 'warning' },
  { id: 7, type: 'db_backup', message: 'Backup completed for analytics_db', time: '2 hr ago', severity: 'success' },
]

// ─── Projects ─────────────────────────────────────────────────────────────────
export type ResourceAttachment =
  | { mode: 'none' }
  | { mode: 'new'; name: string }
  | { mode: 'existing'; ref: string }
  | { mode: 'external'; url: string }

export interface ProjectResources {
  database: ResourceAttachment
  redis: ResourceAttachment
  storage: ResourceAttachment
}

export const projects = [
  {
    id: 'p1', name: 'shop-frontend', type: 'Next.js', status: 'running',
    domain: 'shop.dev.example.com', containers: 2, cpu: 12, ram: 34,
    lastDeploy: '2025-06-22 14:30', image: 'node:20-alpine',
    resources: {
      database: { mode: 'existing', ref: 'shop_db' },
      redis: { mode: 'existing', ref: 'redis-primary' },
      storage: { mode: 'existing', ref: 'shop-assets' },
    } as ProjectResources,
  },
  {
    id: 'p2', name: 'api-gateway', type: 'Express', status: 'running',
    domain: 'api.dev.example.com', containers: 3, cpu: 28, ram: 51,
    lastDeploy: '2025-06-22 11:15', image: 'node:20-alpine',
    resources: {
      database: { mode: 'existing', ref: 'shop_db' },
      redis: { mode: 'existing', ref: 'redis-primary' },
      storage: { mode: 'none' },
    } as ProjectResources,
  },
  {
    id: 'p3', name: 'auth-service', type: 'Express', status: 'running',
    domain: 'auth.dev.example.com', containers: 1, cpu: 6, ram: 22,
    lastDeploy: '2025-06-21 09:00', image: 'node:20-alpine',
    resources: {
      database: { mode: 'existing', ref: 'auth_db' },
      redis: { mode: 'external', url: 'redis://redis.prod.example.com:6380' },
      storage: { mode: 'none' },
    } as ProjectResources,
  },
  {
    id: 'p4', name: 'analytics-api', type: 'Python', status: 'stopped',
    domain: 'analytics.dev.example.com', containers: 0, cpu: 0, ram: 0,
    lastDeploy: '2025-06-20 16:45', image: 'python:3.12-slim',
    resources: {
      database: { mode: 'existing', ref: 'analytics_db' },
      redis: { mode: 'none' },
      storage: { mode: 'external', url: 's3://analytics-data.s3.amazonaws.com' },
    } as ProjectResources,
  },
  {
    id: 'p5', name: 'cms-backend', type: 'Laravel', status: 'running',
    domain: 'cms.dev.example.com', containers: 2, cpu: 18, ram: 45,
    lastDeploy: '2025-06-19 10:20', image: 'php:8.3-fpm',
    resources: {
      database: { mode: 'existing', ref: 'cms_db' },
      redis: { mode: 'existing', ref: 'redis-primary' },
      storage: { mode: 'existing', ref: 'user-uploads' },
    } as ProjectResources,
  },
  {
    id: 'p6', name: 'worker-queue', type: 'Python', status: 'running',
    domain: '-', containers: 4, cpu: 35, ram: 62,
    lastDeploy: '2025-06-18 08:00', image: 'python:3.12-slim',
    resources: {
      database: { mode: 'existing', ref: 'queue_db' },
      redis: { mode: 'existing', ref: 'redis-primary' },
      storage: { mode: 'none' },
    } as ProjectResources,
  },
  {
    id: 'p7', name: 'media-processor', type: 'Express', status: 'error',
    domain: '-', containers: 1, cpu: 0, ram: 8,
    lastDeploy: '2025-06-17 22:10', image: 'node:20-alpine',
    resources: {
      database: { mode: 'none' },
      redis: { mode: 'none' },
      storage: { mode: 'existing', ref: 'media-processed' },
    } as ProjectResources,
  },
]

export const projectEnvVars = [
  { key: 'NODE_ENV', value: 'production', secret: false },
  { key: 'DATABASE_URL', value: 'postgres://...', secret: true },
  { key: 'REDIS_URL', value: 'redis://...', secret: true },
  { key: 'JWT_SECRET', value: '••••••••', secret: true },
  { key: 'API_BASE_URL', value: 'https://api.dev.example.com', secret: false },
  { key: 'LOG_LEVEL', value: 'info', secret: false },
]

// ─── Containers ───────────────────────────────────────────────────────────────
export const containers = [
  { id: 'c1', name: 'shop-frontend-1', image: 'node:20-alpine', status: 'running', ports: '3000:3000', network: 'app-net', uptime: '4d 12h', cpu: 8, memory: 28, project: 'shop-frontend' },
  { id: 'c2', name: 'shop-frontend-2', image: 'node:20-alpine', status: 'running', ports: '3001:3000', network: 'app-net', uptime: '4d 12h', cpu: 7, memory: 26, project: 'shop-frontend' },
  { id: 'c3', name: 'api-gateway-1', image: 'node:20-alpine', status: 'running', ports: '4000:4000', network: 'app-net', uptime: '2d 8h', cpu: 12, memory: 19, project: 'api-gateway' },
  { id: 'c4', name: 'api-gateway-2', image: 'node:20-alpine', status: 'running', ports: '4001:4000', network: 'app-net', uptime: '2d 8h', cpu: 9, memory: 17, project: 'api-gateway' },
  { id: 'c5', name: 'api-gateway-3', image: 'node:20-alpine', status: 'running', ports: '4002:4000', network: 'app-net', uptime: '1d 4h', cpu: 7, memory: 15, project: 'api-gateway' },
  { id: 'c6', name: 'auth-service-1', image: 'node:20-alpine', status: 'running', ports: '5000:5000', network: 'app-net', uptime: '6d 2h', cpu: 6, memory: 22, project: 'auth-service' },
  { id: 'c7', name: 'cms-backend-1', image: 'php:8.3-fpm', status: 'running', ports: '8080:80', network: 'app-net', uptime: '3d 18h', cpu: 11, memory: 38, project: 'cms-backend' },
  { id: 'c8', name: 'cms-nginx', image: 'nginx:alpine', status: 'running', ports: '80:80,443:443', network: 'app-net', uptime: '3d 18h', cpu: 2, memory: 8, project: 'cms-backend' },
  { id: 'c9', name: 'worker-queue-1', image: 'python:3.12-slim', status: 'running', ports: '-', network: 'worker-net', uptime: '8d 3h', cpu: 14, memory: 18, project: 'worker-queue' },
  { id: 'c10', name: 'worker-queue-2', image: 'python:3.12-slim', status: 'running', ports: '-', network: 'worker-net', uptime: '8d 3h', cpu: 11, memory: 15, project: 'worker-queue' },
  { id: 'c11', name: 'worker-queue-3', image: 'python:3.12-slim', status: 'running', ports: '-', network: 'worker-net', uptime: '5d 11h', cpu: 7, memory: 14, project: 'worker-queue' },
  { id: 'c12', name: 'worker-queue-4', image: 'python:3.12-slim', status: 'running', ports: '-', network: 'worker-net', uptime: '1d 6h', cpu: 3, memory: 15, project: 'worker-queue' },
  { id: 'c13', name: 'media-processor-1', image: 'node:20-alpine', status: 'error', ports: '7000:7000', network: 'app-net', uptime: '0h 8m', cpu: 0, memory: 8, project: 'media-processor' },
  { id: 'c14', name: 'postgres-primary', image: 'postgres:16', status: 'running', ports: '5432:5432', network: 'db-net', uptime: '30d 0h', cpu: 4, memory: 42, project: 'infra' },
  { id: 'c15', name: 'redis-primary', image: 'redis:7-alpine', status: 'running', ports: '6379:6379', network: 'db-net', uptime: '30d 0h', cpu: 1, memory: 12, project: 'infra' },
  { id: 'c16', name: 'minio-1', image: 'minio/minio', status: 'running', ports: '9000:9000,9001:9001', network: 'storage-net', uptime: '30d 0h', cpu: 2, memory: 22, project: 'infra' },
  { id: 'c17', name: 'traefik', image: 'traefik:v3', status: 'running', ports: '80:80,443:443', network: 'proxy-net', uptime: '30d 0h', cpu: 1, memory: 10, project: 'infra' },
  { id: 'c18', name: 'cloudflared', image: 'cloudflare/cloudflared', status: 'running', ports: '-', network: 'proxy-net', uptime: '28d 14h', cpu: 0, memory: 6, project: 'infra' },
]

export const containerLogs = [
  '[2025-06-23 14:31:02] INFO  Server listening on port 3000',
  '[2025-06-23 14:31:05] INFO  Connected to database',
  '[2025-06-23 14:31:10] INFO  Health check passed',
  '[2025-06-23 14:32:01] INFO  GET /api/health 200 4ms',
  '[2025-06-23 14:32:15] INFO  GET /api/products 200 34ms',
  '[2025-06-23 14:32:22] WARN  Rate limit approaching for IP 192.168.1.45',
  '[2025-06-23 14:32:35] INFO  POST /api/cart 201 12ms',
  '[2025-06-23 14:33:00] INFO  Health check passed',
  '[2025-06-23 14:33:12] ERROR Connection timeout to redis:6379 - retrying',
  '[2025-06-23 14:33:13] INFO  Reconnected to redis:6379',
  '[2025-06-23 14:34:01] INFO  GET /api/orders 200 89ms',
]

export const containerVolumes = [
  { source: '/var/lib/docker/volumes/app_data/_data', target: '/app/data', mode: 'rw' },
  { source: '/var/lib/docker/volumes/app_logs/_data', target: '/app/logs', mode: 'rw' },
  { source: '/etc/ssl/certs', target: '/etc/ssl/certs', mode: 'ro' },
]

// ─── PostgreSQL ───────────────────────────────────────────────────────────────
export const pgDatabases = [
  { id: 'db1', name: 'shop_db', owner: 'shop_user', size: '2.4 GB', connections: 12, tables: 34 },
  { id: 'db2', name: 'analytics_db', owner: 'analytics_user', size: '8.1 GB', connections: 4, tables: 18 },
  { id: 'db3', name: 'auth_db', owner: 'auth_user', size: '340 MB', connections: 6, tables: 8 },
  { id: 'db4', name: 'cms_db', owner: 'cms_user', size: '1.1 GB', connections: 8, tables: 25 },
  { id: 'db5', name: 'queue_db', owner: 'queue_user', size: '560 MB', connections: 16, tables: 12 },
]

export const pgUsers = [
  { name: 'postgres', role: 'superuser', databases: ['all'], created: '2025-01-01' },
  { name: 'shop_user', role: 'user', databases: ['shop_db'], created: '2025-02-15' },
  { name: 'analytics_user', role: 'user', databases: ['analytics_db'], created: '2025-02-20' },
  { name: 'auth_user', role: 'user', databases: ['auth_db'], created: '2025-03-01' },
  { name: 'cms_user', role: 'user', databases: ['cms_db'], created: '2025-03-10' },
  { name: 'queue_user', role: 'user', databases: ['queue_db'], created: '2025-04-05' },
  { name: 'readonly', role: 'readonly', databases: ['analytics_db', 'shop_db'], created: '2025-05-01' },
]

export const pgTables = [
  { name: 'users', rows: 48291, size: '12 MB', indexes: 4, lastVacuum: '2025-06-22' },
  { name: 'products', rows: 3842, size: '4 MB', indexes: 6, lastVacuum: '2025-06-22' },
  { name: 'orders', rows: 182034, size: '86 MB', indexes: 8, lastVacuum: '2025-06-21' },
  { name: 'order_items', rows: 642811, size: '214 MB', indexes: 5, lastVacuum: '2025-06-21' },
  { name: 'categories', rows: 128, size: '128 KB', indexes: 2, lastVacuum: '2025-06-20' },
  { name: 'reviews', rows: 21034, size: '18 MB', indexes: 4, lastVacuum: '2025-06-20' },
  { name: 'sessions', rows: 4821, size: '2 MB', indexes: 3, lastVacuum: '2025-06-22' },
]

export const pgBackups = [
  { id: 'bk1', name: 'shop_db_20250623_0200', size: '2.2 GB', status: 'success', created: '2025-06-23 02:00' },
  { id: 'bk2', name: 'shop_db_20250622_0200', size: '2.1 GB', status: 'success', created: '2025-06-22 02:00' },
  { id: 'bk3', name: 'analytics_db_20250623_0300', size: '7.8 GB', status: 'success', created: '2025-06-23 03:00' },
  { id: 'bk4', name: 'analytics_db_20250622_0300', size: '7.6 GB', status: 'success', created: '2025-06-22 03:00' },
  { id: 'bk5', name: 'auth_db_20250623_0100', size: '310 MB', status: 'success', created: '2025-06-23 01:00' },
]

// ─── Redis ────────────────────────────────────────────────────────────────────
export const redisStats = {
  keyCount: 18432,
  memoryUsedMB: 284,
  memoryMaxMB: 512,
  hitRate: 94.2,
  connectedClients: 12,
  ops: 2840,
}

export const redisKeys = [
  { key: 'session:usr_a1b2c3', type: 'hash', ttl: 3600, size: '2.1 KB' },
  { key: 'session:usr_d4e5f6', type: 'hash', ttl: 2840, size: '1.9 KB' },
  { key: 'cache:products:list', type: 'string', ttl: 300, size: '84 KB' },
  { key: 'cache:categories', type: 'string', ttl: 3600, size: '4.2 KB' },
  { key: 'queue:email:pending', type: 'list', ttl: -1, size: '12 KB' },
  { key: 'queue:notifications', type: 'list', ttl: -1, size: '8 KB' },
  { key: 'ratelimit:192.168.1.45', type: 'string', ttl: 58, size: '24 B' },
  { key: 'ratelimit:192.168.1.12', type: 'string', ttl: 102, size: '24 B' },
  { key: 'lock:checkout:order_291', type: 'string', ttl: 30, size: '32 B' },
  { key: 'pubsub:events', type: 'stream', ttl: -1, size: '142 KB' },
]

export const redisMetrics = makeTimeSeries(24, 284, 30)

// ─── Object Storage ───────────────────────────────────────────────────────────
export const buckets = [
  { id: 'bk1', name: 'shop-assets', sizeGB: 4.2, objects: 8421, region: 'us-east-1', public: true },
  { id: 'bk2', name: 'user-uploads', sizeGB: 3.1, objects: 5230, region: 'us-east-1', public: false },
  { id: 'bk3', name: 'backups', sizeGB: 3.8, objects: 124, region: 'us-east-1', public: false },
  { id: 'bk4', name: 'media-processed', sizeGB: 1.1, objects: 2042, region: 'us-east-1', public: true },
  { id: 'bk5', name: 'logs-archive', sizeGB: 0.2, objects: 38, region: 'us-east-1', public: false },
]

export const bucketObjects = [
  { key: 'products/hero-banner.jpg', size: '842 KB', lastModified: '2025-06-22', type: 'image/jpeg' },
  { key: 'products/img-001.webp', size: '124 KB', lastModified: '2025-06-21', type: 'image/webp' },
  { key: 'products/img-002.webp', size: '98 KB', lastModified: '2025-06-21', type: 'image/webp' },
  { key: 'logos/brand-logo.svg', size: '12 KB', lastModified: '2025-05-10', type: 'image/svg+xml' },
  { key: 'fonts/Inter.woff2', size: '214 KB', lastModified: '2025-04-01', type: 'font/woff2' },
]

// ─── Domains ──────────────────────────────────────────────────────────────────
export const domains = [
  { id: 'd1', domain: 'shop.dev.example.com', project: 'shop-frontend', target: 'shop-frontend-1:3000', status: 'active', ssl: true, proxy: 'traefik' },
  { id: 'd2', domain: 'api.dev.example.com', project: 'api-gateway', target: 'api-gateway-1:4000', status: 'active', ssl: true, proxy: 'traefik' },
  { id: 'd3', domain: 'auth.dev.example.com', project: 'auth-service', target: 'auth-service-1:5000', status: 'active', ssl: true, proxy: 'traefik' },
  { id: 'd4', domain: 'cms.dev.example.com', project: 'cms-backend', target: 'cms-nginx:80', status: 'active', ssl: true, proxy: 'traefik' },
  { id: 'd5', domain: 'analytics.dev.example.com', project: 'analytics-api', target: 'analytics-api-1:8000', status: 'inactive', ssl: false, proxy: 'traefik' },
  { id: 'd6', domain: 'minio.dev.example.com', project: 'infra', target: 'minio-1:9001', status: 'active', ssl: true, proxy: 'traefik' },
]

// ─── Tunnel ───────────────────────────────────────────────────────────────────
export const tunnelInfo = {
  id: 'a7f2b1c9-4d3e-4f8a-9b2c-1e6d5f7a8b9c',
  name: 'dev-platform-tunnel',
  status: 'healthy',
  connectorCount: 2,
  hostnameCount: 4,
  uptimeHours: 696,
}

export const tunnelHistory = Array.from({ length: 24 }, (_, i) => ({
  time: new Date(Date.now() - (24 - i) * 60 * 60 * 1000).toLocaleTimeString('en', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
  }),
  requests: Math.floor(800 + Math.random() * 400),
  latencyMs: Math.floor(8 + Math.random() * 12),
}))

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = [
  { id: 'u1', name: 'Alex Chen', email: 'alex@example.com', role: 'Owner', status: 'active', lastSeen: '2 min ago', avatar: 'AC' },
  { id: 'u2', name: 'Brenda Wu', email: 'brenda@example.com', role: 'Admin', status: 'active', lastSeen: '1 hr ago', avatar: 'BW' },
  { id: 'u3', name: 'Carlos R.', email: 'carlos@example.com', role: 'Developer', status: 'active', lastSeen: '3 hr ago', avatar: 'CR' },
  { id: 'u4', name: 'Dana Kim', email: 'dana@example.com', role: 'Developer', status: 'active', lastSeen: 'Yesterday', avatar: 'DK' },
  { id: 'u5', name: 'Evan Park', email: 'evan@example.com', role: 'Viewer', status: 'active', lastSeen: '2 days ago', avatar: 'EP' },
  { id: 'u6', name: 'Fiona Ng', email: 'fiona@example.com', role: 'Developer', status: 'inactive', lastSeen: '5 days ago', avatar: 'FN' },
  { id: 'u7', name: 'George Li', email: 'george@example.com', role: 'Viewer', status: 'inactive', lastSeen: '2 weeks ago', avatar: 'GL' },
]

export const userSessions = [
  { id: 's1', ip: '192.168.1.45', device: 'Chrome on macOS', location: 'San Francisco, US', created: '2025-06-23 14:10', current: true },
  { id: 's2', ip: '10.0.0.12', device: 'Firefox on Linux', location: 'Austin, US', created: '2025-06-22 09:00', current: false },
]

export const userApiKeys = [
  { id: 'k1', name: 'CI/CD Pipeline', prefix: 'dvp_ci_', lastUsed: '5 min ago', created: '2025-05-10', expires: '2026-05-10' },
  { id: 'k2', name: 'Monitoring Bot', prefix: 'dvp_mo_', lastUsed: '1 min ago', created: '2025-04-01', expires: 'Never' },
]

// ─── API Keys ─────────────────────────────────────────────────────────────────
export const apiKeys = [
  { id: 'k1', name: 'CI/CD Pipeline', prefix: 'dvp_ci_a1b2', lastUsed: '5 min ago', created: '2025-05-10', expires: '2026-05-10', scopes: ['deploy', 'read'] },
  { id: 'k2', name: 'Monitoring Bot', prefix: 'dvp_mo_c3d4', lastUsed: '1 min ago', created: '2025-04-01', expires: 'Never', scopes: ['read', 'metrics'] },
  { id: 'k3', name: 'Backup Script', prefix: 'dvp_bk_e5f6', lastUsed: '2 hr ago', created: '2025-03-15', expires: '2025-09-15', scopes: ['backup', 'read'] },
  { id: 'k4', name: 'External Dashboard', prefix: 'dvp_ex_g7h8', lastUsed: '1 day ago', created: '2025-02-20', expires: 'Never', scopes: ['read', 'metrics'] },
]

// ─── Metrics ──────────────────────────────────────────────────────────────────
export const networkMetrics = Array.from({ length: 24 }, (_, i) => ({
  time: new Date(Date.now() - (24 - i) * 5 * 60 * 1000).toLocaleTimeString('en', {
    hour: '2-digit',
    minute: '2-digit',
  }),
  ingress: Math.floor(20 + Math.random() * 80),
  egress: Math.floor(10 + Math.random() * 60),
}))

export const diskMetrics = makeTimeSeries(24, 53, 5)

// ─── Logs ─────────────────────────────────────────────────────────────────────
export const systemLogs = [
  { id: 1, ts: '2025-06-23 14:34:01', severity: 'INFO', service: 'api-gateway', message: 'GET /api/orders 200 89ms' },
  { id: 2, ts: '2025-06-23 14:34:00', severity: 'INFO', service: 'auth-service', message: 'Token validated for user alex@example.com' },
  { id: 3, ts: '2025-06-23 14:33:58', severity: 'WARN', service: 'worker-queue', message: 'Job retry attempt 2/3 for job_id=982' },
  { id: 4, ts: '2025-06-23 14:33:55', severity: 'INFO', service: 'shop-frontend', message: 'GET /products/42 200 24ms' },
  { id: 5, ts: '2025-06-23 14:33:50', severity: 'ERROR', service: 'media-processor', message: 'FFMPEG process crashed: exit code 1' },
  { id: 6, ts: '2025-06-23 14:33:48', severity: 'INFO', service: 'cms-backend', message: 'POST /api/articles 201 142ms' },
  { id: 7, ts: '2025-06-23 14:33:45', severity: 'INFO', service: 'traefik', message: 'New certificate issued for shop.dev.example.com' },
  { id: 8, ts: '2025-06-23 14:33:40', severity: 'WARN', service: 'postgres', message: 'Slow query detected: 2340ms on orders table' },
  { id: 9, ts: '2025-06-23 14:33:38', severity: 'INFO', service: 'redis', message: 'Memory usage at 55.5% (284MB/512MB)' },
  { id: 10, ts: '2025-06-23 14:33:35', severity: 'INFO', service: 'cloudflared', message: 'Tunnel connection healthy, latency 9ms' },
  { id: 11, ts: '2025-06-23 14:33:30', severity: 'ERROR', service: 'media-processor', message: 'Failed to process upload: invalid format' },
  { id: 12, ts: '2025-06-23 14:33:25', severity: 'INFO', service: 'api-gateway', message: 'POST /api/checkout 201 312ms' },
  { id: 13, ts: '2025-06-23 14:33:20', severity: 'INFO', service: 'worker-queue', message: 'Email job completed for order_id=4821' },
  { id: 14, ts: '2025-06-23 14:33:15', severity: 'DEBUG', service: 'shop-frontend', message: 'Cache hit for products:list' },
  { id: 15, ts: '2025-06-23 14:33:10', severity: 'INFO', service: 'auth-service', message: 'New session created for brenda@example.com' },
  { id: 16, ts: '2025-06-23 14:33:05', severity: 'WARN', service: 'traefik', message: 'Upstream analytics.dev.example.com unreachable' },
  { id: 17, ts: '2025-06-23 14:33:00', severity: 'INFO', service: 'minio', message: 'Object uploaded: shop-assets/products/img-034.webp' },
  { id: 18, ts: '2025-06-23 14:32:55', severity: 'INFO', service: 'api-gateway', message: 'GET /api/products?page=2 200 45ms' },
  { id: 19, ts: '2025-06-23 14:32:50', severity: 'DEBUG', service: 'cms-backend', message: 'Cache invalidated for article_id=128' },
  { id: 20, ts: '2025-06-23 14:32:45', severity: 'INFO', service: 'cloudflared', message: 'Request routed: shop.dev.example.com → shop-frontend-1' },
]
