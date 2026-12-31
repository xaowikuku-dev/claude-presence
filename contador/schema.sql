-- Totales globales: k = 'minutes' (minutos de uso sumados) y k = 'people' (instalaciones distintas)
CREATE TABLE IF NOT EXISTS totals (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0
);
-- Instalaciones vistas alguna vez (id anonimo): para contar personas
CREATE TABLE IF NOT EXISTS installs (
  uid       TEXT PRIMARY KEY,
  first_day TEXT,
  last_ts   INTEGER                -- hasta cuándo (segundos) ya se acreditaron minutos: solo se aceptan minutos posibles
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

-- Peticiones e instalaciones nuevas por IP (huella con sal diaria) y día: limite contra trampas
CREATE TABLE IF NOT EXISTS ip_hits (
  day   TEXT NOT NULL,
  ip    TEXT NOT NULL,
  req   INTEGER NOT NULL DEFAULT 0,
  fresh INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, ip)
);
-- Migración (una sola vez, tablas que ya existían):
--   ALTER TABLE installs ADD COLUMN last_ts INTEGER;
--   ALTER TABLE rank_users ADD COLUMN streak_day TEXT;
--   ALTER TABLE rank_users ADD COLUMN shield_day TEXT;   (2.0.12, antes de desplegar contador y página)
--   CREATE TABLE IF NOT EXISTS rank_optout (uid TEXT PRIMARY KEY);   (2.0.12)
--   ALTER TABLE auth_pending ADD COLUMN did TEXT;
--   ALTER TABLE auth_pending ADD COLUMN tries INTEGER NOT NULL DEFAULT 0;

-- ---------- Top Global (opcional: solo quien se une aparece) ----------
-- Quien se unió: nombre y foto de Discord (o anónimo) y su racha. uid = id anónimo de la instalación (nunca se publica)
CREATE TABLE IF NOT EXISTS rank_users (
  uid    TEXT PRIMARY KEY,
  did    TEXT,                 -- id de Discord (NULL si entró como anónimo)
  name   TEXT,
  avatar TEXT,
  anon   INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,   -- la calcula el servidor
  streak_day TEXT,                     -- último día contado en la racha
  shield_day TEXT,                     -- último día salvado por el escudo (uno por semana)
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
  err     TEXT,
  did     TEXT,                -- id de Discord ya verificado, a la espera del código de la app
  tries   INTEGER NOT NULL DEFAULT 0
);

-- Migración (una sola vez, solo si rank_users ya existía sin la columna): ALTER TABLE rank_users ADD COLUMN active INTEGER NOT NULL DEFAULT 1;

-- Minutos de por vida de cada instalación (id anónimo). Se guardan para siempre, solo el número.
-- Migración única: INSERT OR IGNORE INTO lifetime (uid, n) SELECT uid, SUM(n) FROM ids GROUP BY uid;
CREATE TABLE IF NOT EXISTS lifetime (
  uid TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0
);

-- ---------- 2.0.6: tus PCs en una cuenta y perfil público (tablas nuevas, sin migraciones) ----------
-- PCs que entraron con la misma cuenta de Discord. owner = uid donde se guardan los minutos del ranking (la primera PC)
CREATE TABLE IF NOT EXISTS pcs (
  uid       TEXT PRIMARY KEY,
  did       TEXT NOT NULL,
  owner     TEXT NOT NULL,
  num       INTEGER NOT NULL,
  active    INTEGER NOT NULL DEFAULT 1,
  last_ts   INTEGER,             -- última vez que envió algo
  credit_ts INTEGER,             -- solo en la fila del owner: hasta cuándo ya se contó (dos PCs a la vez = una vez)
  games     TEXT                 -- juegos con sus horas, solo si activas «Enviar también mis juegos»
);
CREATE INDEX IF NOT EXISTS pcs_did ON pcs (did);
CREATE TABLE IF NOT EXISTS profiles (
  owner  TEXT PRIMARY KEY,
  slug   TEXT NOT NULL UNIQUE,
  pub    INTEGER NOT NULL DEFAULT 0,
  photo  INTEGER NOT NULL DEFAULT 1,
  rank   INTEGER NOT NULL DEFAULT 1,
  streak INTEGER NOT NULL DEFAULT 1,
  badges INTEGER NOT NULL DEFAULT 1,
  home   INTEGER NOT NULL DEFAULT 1
);

-- ---------- Insignias (2.0.8) ----------
-- Migración (una sola vez, antes de desplegar): ALTER TABLE profiles ADD COLUMN extra TEXT;
CREATE TABLE IF NOT EXISTS ustats (owner TEXT PRIMARY KEY, days INTEGER NOT NULL DEFAULT 0, best INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS awards (owner TEXT NOT NULL, id TEXT NOT NULL, lvl INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (owner, id, lvl));
-- top 3 de cada semana terminada; la fila uid='' marca la semana como cerrada
CREATE TABLE IF NOT EXISTS weeks (week TEXT NOT NULL, uid TEXT NOT NULL, pos INTEGER NOT NULL, PRIMARY KEY (week, uid));

-- ---------- Amigos (2.0.9). Solo quién es amigo de quién; lo que se hace ahora y los chats viven en memoria (hub.js) ----------
CREATE TABLE IF NOT EXISTS friends_me (owner TEXT PRIMARY KEY, fid TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, share INTEGER NOT NULL DEFAULT 0, sg INTEGER NOT NULL DEFAULT 1, sm INTEGER NOT NULL DEFAULT 1, st INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS friends (owner TEXT NOT NULL, other TEXT NOT NULL, state TEXT NOT NULL, muted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (owner, other));

-- ---------- Invitar y ganar (2.0.9) ----------
CREATE TABLE IF NOT EXISTS invite_codes (owner TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE);
-- invitee = cuenta que entró (una sola vez por cuenta de Discord: did)
CREATE TABLE IF NOT EXISTS invites (did TEXT PRIMARY KEY, invitee TEXT NOT NULL, inviter TEXT NOT NULL, ts INTEGER NOT NULL);

-- imagenes propias del presence (2.0.12): el archivo va en R2 (bucket freepresence-imagenes), aquí solo la ficha
CREATE TABLE IF NOT EXISTS uimg (token TEXT PRIMARY KEY, owner TEXT NOT NULL, bytes INTEGER NOT NULL, ct TEXT NOT NULL, ts INTEGER NOT NULL, ok INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS uimg_owner ON uimg (owner);
CREATE TABLE IF NOT EXISTS uimg_ip (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, ip));

-- quien borra sus datos no vuelve a entrar al Top solo (2.0.12): solo se guarda el id anónimo de la instalación, nada más.
-- Se quita si la persona entra a propósito (botón del Top o iniciar sesión con Discord).
CREATE TABLE IF NOT EXISTS rank_optout (uid TEXT PRIMARY KEY);
