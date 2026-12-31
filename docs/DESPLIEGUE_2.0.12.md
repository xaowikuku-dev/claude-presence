# Despliegue de la 2.0.12 (orden exacto)

**Nada de esto se ejecuta sin el OK de Williams.** Rama: `update-2011`. Se hace desde una copia limpia del commit de la versión (sin `propuestas/`).

## Estado de lo que ya está en vivo (31-12)
- Servidor `claude-presence-contador`: versión `3a7b0c80-ce53-4465-8089-52c6fa14837d` (imágenes propias, mensajes libres, Top de anónimos). **Sin** escudo de racha y **sin** `rank_optout`.
- Anterior a esa (para volver atrás): `1f64bb3d-c7df-4cdb-b91d-fbf25efa983c`.
- Web (`pagina`) y app: sin cambios de la 2.0.12 todavía.

## Qué cambia respecto a lo que está en vivo
- Servidor: `streak.js`, `rank.js`, `account.js` (escudo de racha y «borrar datos no vuelve al Top solo»), `schema.sql`.
- Base D1: columna `rank_users.shield_day` y tabla `rank_optout` (solo aditivo: no se borra ni se cambia nada).
- Web: `pagina/src/perfil.js` (escudo), `pagina/src/index.js` (textos del Top y entrada 2.0.12 del historial), imágenes de Novedades.
- App: todo lo de la 2.0.12.

## Orden

### 0. Antes de empezar
1. OK de Williams en el hilo.
2. Imágenes de Novedades listas: `2.0.12_es.webp`, `2.0.12_en.webp` (1446×492) y `2.0.12_mini.webp` (168×168) copiadas a `ui/img/novedades/` **y** a `pagina/public/img/novedades/`, con commit.
3. Instalador compilado y probado en `Probar.cmd` (sin publicar). Árbol limpio y todo en commit.

### 1. Copia de la base (D1)
Desde `contador/`:
```
npx wrangler d1 time-travel info claude-presence-contador
npx wrangler d1 export claude-presence-contador --remote --output ..\respaldo-d1-antes-2.0.12.sql
```
Anotar el *bookmark*/hora de `time-travel info` (es el punto de restauración, vale 30 días).

### 2. Migración de la base (antes del servidor; el servidor actual la ignora)
```
npx wrangler d1 execute claude-presence-contador --remote --command "ALTER TABLE rank_users ADD COLUMN shield_day TEXT"
npx wrangler d1 execute claude-presence-contador --remote --command "CREATE TABLE IF NOT EXISTS rank_optout (uid TEXT PRIMARY KEY)"
```
Comprobar: `SELECT name FROM pragma_table_info('rank_users') WHERE name='shield_day'` y que exista `rank_optout`. Si el `ALTER` dice «duplicate column», ya estaba: seguir.

### 3. Servidor
Desde `contador/` de la copia limpia: `npx wrangler deploy`. Anotar el ID de versión nuevo.
Comprobar en real: `/count`, `/rank` (y `me.streak` con un id de prueba), ver y subir una imagen, `/friends` (conexión), y un mensaje libre entre dos cuentas de prueba (crearlas y borrarlas sin tocar usuarios reales).
Ojo: el servidor de amigos conectados (Durable Object) puede tardar unos minutos en pasar al código nuevo mientras tenga conexiones; en ese rato un mensaje libre puede no llegar.

### 4. Web
Antes de desplegar, anotar la versión actual de la web (`npx wrangler deployments list` en `pagina/`) para poder volver.
Desde `pagina/`: `npm install` y `npx wrangler deploy`. Comprobar la página, un perfil público con racha, y que cargan `img/novedades/2.0.12_es.webp`, `_en` y `_mini`.

### 5. Release
1. Subir la versión a `main` sin `propuestas/` (merge ff o fast-forward de `update-2011`), `git tag v2.0.12`, `git push origin main v2.0.12`.
2. `gh release create v2.0.12 --verify-tag` con los 3 `.exe` de nombres distintos (ojo: `build_instalador.ps1` borra `build/`: escribir las notas después de compilar).
3. Copiar el respaldo («Traspaso»).
4. Comprobar que la app instalada detecta la 2.0.12 y que Novedades y el recorrido salen una sola vez.

## Cómo volver atrás
| Qué | Cómo |
|---|---|
| Servidor | `npx wrangler rollback 3a7b0c80-ce53-4465-8089-52c6fa14837d` (la columna y la tabla nuevas no estorban al código anterior) |
| Base | `npx wrangler d1 time-travel restore claude-presence-contador --bookmark <bookmark>` (o `--timestamp`), solo si hiciera falta; la migración es aditiva |
| Web | `npx wrangler rollback <versión anotada en el paso 4>` en `pagina/` |
| Release | marcar el release como borrador / retirar el tag; la app 2.0.11 sigue funcionando contra el servidor nuevo |

## Compatibilidad
- App 2.0.11 contra el servidor nuevo: sigue funcionando (mismas rutas y formas de respuesta; las que ya usaba no cambian). Los mensajes libres no se le entregan; los rápidos sí.
- App 2.0.12 contra el servidor actual (antes de los pasos 2 y 3): funciona, pero sin escudo en el servidor ni la marca de «borrar datos».
