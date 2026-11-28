// Único arquivo que fala com a plataforma dos cursos: Escola Avançada API V2 (4funead).
// Toda chamada é POST em form-data e leva o campo "token". A remoção de curso é DELETE,
// com os campos nos cabeçalhos. A API responde { "erro": "", "resultado": ... }.

export type Aluno = { id: string; login: string; senha?: string; linkDeAcesso: string };

export async function chamar(
  rota: string,
  campos: Record<string, string>,
  metodo: 'POST' | 'DELETE' = 'POST',
) {
  const base = process.env.LMS_URL;
  const token = process.env.LMS_TOKEN;
  if (!base || !token) throw new Error('LMS_URL ou LMS_TOKEN não configurados');

  let r: Response;
  if (metodo === 'DELETE') {
    r = await fetch(base + rota, { method: 'DELETE', headers: { token, ...campos } });
  } else {
    const form = new FormData();
    form.append('token', token);
    for (const [k, v] of Object.entries(campos)) form.append(k, v);
    r = await fetch(base + rota, { method: 'POST', body: form });
  }
  const corpo = (await r.json().catch(() => ({}))) as { erro?: string; resultado?: any };
  if (!r.ok || corpo.erro) throw new Error(`4funead ${rota}: ${corpo.erro || r.status}`);
  return corpo.resultado;
}

function daquiA12Meses() {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10); // AAAA-MM-DD, como a API pede
}

function primeiro(resultado: any) {
  return Array.isArray(resultado) ? resultado[0] : resultado;
}

function idDe(reg: any): string | undefined {
  const id = reg?.id ?? reg?.id_aluno ?? reg?.ID; // confirmar o nome no 1º teste
  return id ? String(id) : undefined;
}

async function buscarPorEmail(email: string) {
  try {
    const reg = primeiro(await chamar('usuarios/listar', { id: '', email }));
    const id = idDe(reg);
    return id ? { id, login: String(reg.login ?? email), senha: reg.senha as string | undefined } : null;
  } catch {
    return null; // "aluno não encontrado" volta como erro
  }
}

export const lms = {
  async criarOuBuscarAluno(dados: { nome: string; email: string; whatsapp?: string }): Promise<Aluno> {
    const linkDeAcesso = process.env.LMS_PORTAL_URL ?? '';
    const existente = await buscarPorEmail(dados.email);
    if (existente) {
      // Já é aluno: reativa e conta 12 meses a partir de hoje.
      await chamar('usuarios/editar', { id_aluno: existente.id, status: 'ativo', datafinal: daquiA12Meses() });
      return { ...existente, linkDeAcesso };
    }
    const novo = primeiro(
      await chamar('usuarios/novo', {
        nome: dados.nome || dados.email,
        email: dados.email,
        fone: dados.whatsapp ?? '',
        status: 'ativo',
        sexo: process.env.LMS_SEXO_PADRAO ?? '', // obrigatório na API; o checkout não pergunta
        datafinal: daquiA12Meses(),
        certificado: 'S',
        apostila: 'liberar',
      }),
    );
    // Se a criação não devolver o ID, busca pelo e-mail.
    const id = idDe(novo) ?? (await buscarPorEmail(dados.email))?.id;
    if (!id) throw new Error('4funead criou o aluno mas não devolveu o ID');
    return { id, login: String(novo?.login ?? dados.email), senha: novo?.senha, linkDeAcesso };
  },

  // Só busca, sem criar nem reativar (usado no reembolso).
  async buscarAluno(email: string) {
    return buscarPorEmail(email);
  },

  async liberarCurso(alunoId: string, cursoId: string) {
    // Sem idcurso, a API vincula TODOS os cursos. Por isso a trava.
    if (!cursoId) throw new Error('curso sem ID');
    await chamar('usuarios/vinculocurso', { aluno: alunoId, idcurso: cursoId });
  },

  async revogarCurso(alunoId: string, cursoId: string) {
    // Sem idcurso, a API remove TODOS os cursos do aluno. Por isso a trava.
    if (!cursoId) throw new Error('curso sem ID');
    await chamar('usuarios/remover_curso_combo', { aluno: alunoId, idcurso: cursoId }, 'DELETE');
  },

  async enviarEmailDeAcesso(alunoId: string) {
    await chamar('usuarios/envioemail', { aluno: alunoId });
  },
};
