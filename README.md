# Trilha Contratado

Quiz de diagnóstico + venda de trilhas de cursos (R$ 19,90 / R$ 29,90) com liberação automática.

**Como funciona:** o anúncio leva ao quiz → a pessoa vê o plano e escolhe → paga no checkout da Wiven → a Wiven avisa este app (webhook) → o app cria o aluno na 4funead, libera os cursos e manda login e senha por WhatsApp (Uazapi), pelo e-mail da 4funead e pelo e-mail próprio (SMTP da Hostinger).

## Páginas

| Endereço | O que é |
|---|---|
| `/` | Quiz (7 perguntas, espelho, montagem do plano e resultado com os planos) |
| `/?objetivo=primeiro-emprego` | Anúncio por objetivo: pula a pergunta 1. Valores: `primeiro-emprego`, `mudar-de-area`, `horas`, `seletivo`, `renda-extra`, `enem` |
| `/upsell` | Oferta do Inglês depois da compra (funil da Wiven). `?funil=passaporte` para quem comprou o Passaporte |
| `/downsell` | Upgrade para as 8 trilhas por + R$ 9,90 (quem recusou o Inglês) |
| `/obrigado` | Compra confirmada e próximos passos |
| `/curriculo-pronto` | Entrega do Currículo Pronto (order bump): 8 modelos em Word e o Guia de Entrevista em PDF. Fora do Google |
| `/termos` e `/privacidade` | Textos legais (rascunho, revisar com advogado) |
| `POST /api/webhooks/wiven` | Recebe os avisos da Wiven |

## Subir no EasyPanel (passo a passo)

1. **Banco:** no projeto do EasyPanel, `+ Service` → **Postgres**. Copie a *Internal Connection URL*.
2. **App:** `+ Service` → **App** → Source: **GitHub**, repositório `PauloMelo-code/Trilha`, branch `main`. Build: **Dockerfile** (já está na raiz).
3. **Environment:** cole as variáveis do arquivo `.env.example` preenchidas (veja a tabela abaixo). Clique em **Save**.
4. **Domains:** adicione `quiz.lideresdeimpacto.com.br`, porta **3000**, HTTPS ligado. No DNS do domínio, crie um registro **A** com nome `quiz` apontando para o IP do servidor.
5. **Deploy.** A cada início, o app cria as tabelas e carrega os cursos e as ofertas sozinho.
6. **IDs dos cursos (uma vez):** no EasyPanel, abra o **Console** do app e rode `npm run cursos:sincronizar`. Ele busca os cursos na 4funead e grava o ID de cada um. Se algum nome não casar, ele lista para você ajustar.
7. **Teste o webhook:** na Wiven, Integrações › Webhooks › ícone de frasco. A resposta deve ser 200.

### Variáveis de ambiente

| Variável | O que colocar |
|---|---|
| `DATABASE_URL` | Internal Connection URL do Postgres do EasyPanel |
| `WIVEN_WEBHOOK_TOKEN` | Coluna **Token** do webhook em Integrações › Webhooks da Wiven |
| `LMS_URL` | `https://4funead.log.br/api/v2/index.php?` |
| `LMS_TOKEN` | Token da API da 4funead (gere um novo, o antigo foi exposto) |
| `LMS_PORTAL_URL` | Endereço em que o aluno faz login |
| `LMS_SEXO_PADRAO` | Deixe vazio. Só preencha se a 4funead recusar o cadastro sem sexo |
| `UAZAPI_URL` | `https://liaautomacoes.uazapi.com` |
| `UAZAPI_TOKEN` | Token da instância (gere um novo, o antigo foi exposto) |
| `SMTP_HOST`, `SMTP_PORTA`, `SMTP_USUARIO` | `smtp.hostinger.com`, `465`, `contato@lideresdeimpacto.com.br` |
| `SMTP_SENHA` | Senha da caixa de e-mail na Hostinger (só no EasyPanel) |
| `SMTP_REMETENTE` | `Trilha Contratado <contato@lideresdeimpacto.com.br>` |
| `SITE_URL` | `https://quiz.lideresdeimpacto.com.br` |
| `META_PIXEL_ID` | `1700004051778515` |
| `META_CAPI_TOKEN` | Token da API de Conversões (Gerenciador de Eventos › Trilha › Configurações › Gerar token de acesso). O mesmo token vai nos produtos da Wiven |
| `META_TEST_EVENT_CODE` | Opcional, só no teste: código da aba Eventos de teste. Apague depois |
| `WHATSAPP_SUPORTE` | `5511987959188` |
| `EMAIL_SUPORTE` | `contatopaulonvr@gmail.com` |
| `EMPRESA_NOME`, `EMPRESA_CNPJ` | `4FUN Escola de Tecnologia` e `20.907.216/0001-42` (já são o padrão) |
| `EMPRESA_ENDERECO`, `FORO` | `Rua da Consolação, 881, São Paulo – SP` e `São Paulo – SP` (já são o padrão) |
| `CURRICULO_PRONTO_URL` | Opcional. Deixe vazio para usar a página `/curriculo-pronto` do próprio site |

Nenhuma chave fica no código. Mudou uma variável? Basta reiniciar o app.

## Onde mexer

| Quero mudar... | Arquivo |
|---|---|
| Cursos de uma trilha, código de oferta, links de checkout | `lib/trilhas.ts` e `db/seed.sql` |
| Perguntas, regra da trilha, plano de estudo, frase do espelho | `lib/quiz.ts` |
| Telas do quiz | `components/Quiz.tsx` |
| Tela de resultado e planos | `components/Resultado.tsx` |
| Upsell, downsell e obrigado | `components/PosCompra.tsx` |
| Textos de WhatsApp e de e-mail | `lib/mensagens.ts` (visual do e-mail em `lib/email.ts`) |
| Modelos de currículo e guia (arquivos) | `public/curriculo-pronto/` (troque o arquivo mantendo o nome) e a lista em `lib/curriculo.ts` |
| Termos e Política | `content/termos.md` e `content/privacidade.md` |
| Cores e espaçamentos | `app/globals.css` |

## Consultas úteis (banco)

```sql
-- Pago e ainda não liberado (olhe a coluna erro)
select criado_em, email, oferta_codigo, erro from pedidos
 where status = 'aprovado' and liberado_em is null order by criado_em;

-- Funil do quiz por tela (últimos 7 dias)
select tela, count(distinct sessao_id) from eventos
 where criado_em > now() - interval '7 days' group by tela order by 2 desc;

-- Carrinhos abandonados para recuperação
select criado_em, nome, whatsapp, email from recuperacao
 where evento = 'SESSION_ABANDONED' order by criado_em desc;
```

## Testes feitos antes de subir

Com um Postgres local e uma 4funead/Uazapi simuladas: webhook sem token (401), venda paga com order bump (aluno criado, 5 cursos vinculados, e-mail e 2 WhatsApps), mesmo aviso repetido (nada em dobro), carrinho abandonado (guardado), reembolso (cursos removidos), curso sem ID (erro 500 e liberação na nova tentativa) e o quiz completo no celular.

## Pontos a confirmar no primeiro teste real

- Se `usuarios/novo` da 4funead devolve o ID do aluno (o código busca pelo e-mail se não devolver).
- Se o campo `sexo` aceita ficar vazio.
- O endereço de login do aluno (`LMS_PORTAL_URL`).
- Se o modelo de e-mail da 4funead cita a marca certa.
