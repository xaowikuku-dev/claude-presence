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
