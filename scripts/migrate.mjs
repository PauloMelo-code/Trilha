// Cria as tabelas e carrega cursos/ofertas. Roda a cada início do app; é seguro repetir.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import pg from 'pg';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

if (!process.env.DATABASE_URL) {
  console.warn('[migrate] DATABASE_URL não definida: pulando a criação das tabelas.');
  process.exit(0);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query(readFileSync(join(raiz, 'db/schema.sql'), 'utf8'));
  await client.query(readFileSync(join(raiz, 'db/seed.sql'), 'utf8'));
  const { rows } = await client.query('select count(*)::int as total, count(lms_id)::int as com_id from cursos');
  console.log(`[migrate] ok. Cursos: ${rows[0].total}, com ID da 4funead: ${rows[0].com_id}.`);
  if (rows[0].com_id === 0) {
    console.warn('[migrate] Nenhum curso tem ID da 4funead ainda. Rode: npm run cursos:sincronizar');
  }
} catch (e) {
  console.error('[migrate] falhou:', e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
