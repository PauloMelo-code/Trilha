// Busca a lista de cursos na 4funead e grava o ID de cada um na tabela "cursos", casando pelo nome.
// Rode uma vez depois do primeiro deploy (EasyPanel > App > Console): npm run cursos:sincronizar
// Mostra no final os cursos que não casaram, para você ajustar o nome à mão.
import pg from 'pg';

const { LMS_URL, LMS_TOKEN, DATABASE_URL } = process.env;
if (!LMS_URL || !LMS_TOKEN || !DATABASE_URL) {
  console.error('Defina LMS_URL, LMS_TOKEN e DATABASE_URL.');
  process.exit(1);
}

const normalizar = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const form = new FormData();
form.append('token', LMS_TOKEN);
const r = await fetch(LMS_URL + 'cursos/listar', { method: 'POST', body: form });
const corpo = await r.json().catch(() => ({}));
if (!r.ok || corpo.erro) {
  console.error('A 4funead respondeu com erro:', corpo.erro || r.status);
  process.exit(1);
}
const lista = Array.isArray(corpo.resultado) ? corpo.resultado : Object.values(corpo.resultado ?? {});
console.log(`A 4funead devolveu ${lista.length} cursos.`);
if (lista[0]) console.log('Campos do primeiro curso:', Object.keys(lista[0]).join(', '));

const idDe = (c) => c.id ?? c.idcurso ?? c.id_curso ?? c.ID ?? c.codigo;

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();
const { rows } = await client.query('select nome from cursos');
const porNome = new Map(lista.map((c) => [normalizar(c.nome), c]));

const semPar = [];
for (const { nome } of rows) {
  const c = porNome.get(normalizar(nome));
  const id = c && idDe(c);
  if (!id) {
    semPar.push(nome);
    continue;
  }
  await client.query('update cursos set lms_id = $2 where nome = $1', [nome, String(id)]);
}
await client.end();

console.log(`IDs gravados: ${rows.length - semPar.length} de ${rows.length}.`);
if (semPar.length) {
  console.log('\nNão encontrei estes cursos pelo nome. Ajuste com um UPDATE no banco:');
  for (const n of semPar) console.log(`  - ${n}`);
  console.log("\nExemplo: update cursos set lms_id = '123' where nome = 'Nome do curso';");
}
