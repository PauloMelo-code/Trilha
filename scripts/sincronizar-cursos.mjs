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
// A 4funead pode devolver uma lista ou um objeto com o ID de cada curso como chave.
const bruto = corpo.resultado ?? {};
// A rota cursos/listar não traz o campo ID. A capa de cada curso fica em
// .../imagemcursos/<ID>.jpg, então o número do arquivo é usado como ID.
const idDaCapa = (c) => String(c?.capa_image ?? '').match(/\/imagemcursos\/(\d+)\.(?:jpe?g|png|webp|gif)$/i)?.[1];
const idDe = (c) => c?.id ?? c?.idcurso ?? c?.id_curso ?? c?.ID ?? c?.codigo ?? c?.curso_id ?? idDaCapa(c);
const entradas = Array.isArray(bruto) ? [] : Object.entries(bruto);
// Chaves 0, 1, 2... são só a posição na lista, não o ID.
const chavesSaoPosicao = entradas.every(([chave], i) => chave === String(i));
const lista = Array.isArray(bruto)
  ? bruto.map((c) => ({ ...c, _id: idDe(c) }))
  : entradas.map(([chave, c]) => ({ ...c, _id: idDe(c) ?? (chavesSaoPosicao ? undefined : chave) }));
console.log(`A 4funead devolveu ${lista.length} cursos (${Array.isArray(bruto) ? 'lista' : 'objeto com chaves'}).`);
if (lista[0]) {
  console.log('Campos do primeiro curso:', Object.keys(lista[0]).filter((k) => k !== '_id').join(', '));
  console.log('Primeiro curso:', JSON.stringify({ nome: lista[0].nome, id: lista[0]._id }));
}
if (!lista.some((c) => c._id !== undefined && c._id !== null && c._id !== '')) {
  console.error('\nA resposta não traz o ID dos cursos. Estrutura recebida (me mande este trecho):');
  console.error(JSON.stringify({ chaves: Object.keys(corpo), exemplo: Array.isArray(bruto) ? bruto[0] : Object.entries(bruto)[0] }).slice(0, 1500));
  process.exit(1);
}

// Trava: se dois cursos diferentes tiverem o mesmo número, o número não é um ID confiável.
const vistos = new Map();
for (const c of lista) {
  if (!c._id) continue;
  const outro = vistos.get(String(c._id));
  if (outro && normalizar(outro) !== normalizar(c.nome)) {
    console.error(`Os cursos "${outro}" e "${c.nome}" têm o mesmo número (${c._id}). Nada foi gravado.`);
    process.exit(1);
  }
  vistos.set(String(c._id), c.nome);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();
const { rows } = await client.query('select nome from cursos');
const porNome = new Map(lista.map((c) => [normalizar(c.nome), c]));

const semPar = [];
for (const { nome } of rows) {
  const c = porNome.get(normalizar(nome));
  const id = c?._id;
  if (!id) {
    semPar.push(nome);
    continue;
  }
  await client.query('update cursos set lms_id = $2 where nome = $1', [nome, String(id)]);
}
await client.end();

console.log(`IDs gravados: ${rows.length - semPar.length} de ${rows.length}.`);
console.log('Confira na compra de teste: os cursos liberados na área do aluno têm que ser os da trilha comprada.');
if (semPar.length) {
  console.log('\nNão encontrei estes cursos pelo nome. Ajuste com um UPDATE no banco:');
  for (const n of semPar) console.log(`  - ${n}`);
  console.log("\nExemplo: update cursos set lms_id = '123' where nome = 'Nome do curso';");
}
