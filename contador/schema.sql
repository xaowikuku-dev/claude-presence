-- Totales globales: k = 'minutes' (minutos de uso sumados) y k = 'people' (instalaciones distintas)
CREATE TABLE IF NOT EXISTS totals (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0
);
-- Instalaciones vistas alguna vez (id anonimo): para contar personas
CREATE TABLE IF NOT EXISTS installs (
  uid       TEXT PRIMARY KEY,
  first_day TEXT
);
-- Minutos sumados por cada instalacion (id anonimo) y dia: limite contra trampas
CREATE TABLE IF NOT EXISTS ids (
  day TEXT NOT NULL,
  uid TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, uid)
);
-- Minutos sumados por cada IP (huella con sal diaria) y dia: limite contra trampas
CREATE TABLE IF NOT EXISTS ips (
  day TEXT NOT NULL,
  ip  TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, ip)
);

-- ---------- Top Global (opcional: solo quien se une aparece) ----------
-- Quien se unió: nombre y foto de Discord (o anónimo) y su racha. uid = id anónimo de la instalación (nunca se publica)
CREATE TABLE IF NOT EXISTS rank_users (
  uid    TEXT PRIMARY KEY,
  did    TEXT,                 -- id de Discord (NULL si entró como anónimo)
  name   TEXT,
  avatar TEXT,
  anon   INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,   -- 0 = salió del ranking (se conservan sus minutos)
  joined TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS rank_users_did ON rank_users (did) WHERE did IS NOT NULL;
-- Minutos de quienes están en el ranking, por día (para Semana y Mes) y en total
CREATE TABLE IF NOT EXISTS rank_days (
  day TEXT NOT NULL,
  uid TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, uid)
);
CREATE TABLE IF NOT EXISTS rank_total (
  uid TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0
);
-- Inicios de sesión con Discord en curso (se borran a los 15 minutos)
CREATE TABLE IF NOT EXISTS auth_pending (
  nonce   TEXT PRIMARY KEY,
  uid     TEXT NOT NULL,
  created INTEGER NOT NULL,
  done    INTEGER NOT NULL DEFAULT 0,
  name    TEXT,
  avatar  TEXT,
  err     TEXT
);

-- Migración (una sola vez, solo si rank_users ya existía sin la columna): ALTER TABLE rank_users ADD COLUMN active INTEGER NOT NULL DEFAULT 1;

-- Minutos de por vida de cada instalación (id anónimo). Se guardan para siempre, solo el número.
-- Migración única: INSERT OR IGNORE INTO lifetime (uid, n) SELECT uid, SUM(n) FROM ids GROUP BY uid;
CREATE TABLE IF NOT EXISTS lifetime (
  uid TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0
);
