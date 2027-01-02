// Banco na nuvem (Supabase): login, leitura, gravação e importação da cópia.
// O protótipo guarda tudo num objeto S. Aqui S é dividido em documentos:
//   rede_dados (todos leem), rh_dados (RH e Diretoria), loja_dados (uma linha por loja)
// e os acessos (Perfis) vão para a tabela acessos.
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js';
// Tela do celular no mesmo arquivo do app: depois de uma atualização o app nunca fica esperando um pedaço que não existe mais.
/* global __VERSAO__ */
import { abrirCelular } from './celular.js';

// Se algo falhar enquanto o app abre, mostra o aviso com "Tentar de novo" em vez de ficar parado em "Abrindo…".
const falhaAoAbrir = () => {
  const t = document.getElementById('nv-tela');
  if (!t || !/Abrindo/.test(t.textContent)) return;
  if (!sessionStorage.getItem('kostta-recarregou')) { sessionStorage.setItem('kostta-recarregou', '1'); location.reload(); return }
  t.querySelector('.nv-caixa')?.insertAdjacentHTML('beforeend', '<p>Não foi possível abrir agora.</p><button id="nv-de-novo">Tentar de novo</button>');
  const b = document.getElementById('nv-de-novo'); if (b) b.onclick = () => { sessionStorage.removeItem('kostta-recarregou'); location.reload() };
};
addEventListener('vite:preloadError', e => { e.preventDefault(); falhaAoAbrir() });
addEventListener('unhandledrejection', falhaAoAbrir);
addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('kostta-recarregou'), 15000));

const CACHE = 'kostta-rh-v1';
// O perfil Operador de loja saiu (App 0.39): quem ainda estiver como op entra como Gerente de loja.
const NIVEL_PERFIL = { rh: 'editor', dir: 'diretoria', ger: 'gerente', op: 'gerente' };
const CELULAR = ['enc', 'col'];        // Encarregado e Colaborador: só a escala publicada no celular
const NIVEIS = ['rh', 'dir', 'ger', 'op', 'enc', 'col'];
// horarios: um quadro de horários só, para todas as lojas (App 0.39)
const REDE = ['lojas', 'ref', 'fer', 'turnos', 'horarios', 'contatos', 'evSeed', 'perm'];
// Permissões que gravam os dados da loja (o banco confere de novo: 007_permissoes.sql)
const GRAVA = ['escala_aj', 'finalizar', 'cad_ed', 'cand_ed', 'exp', 'hx'];
const podeGravar = S => acesso && !acesso.offline && (acesso.nivel === 'rh' || (['dir', 'ger', 'op'].includes(acesso.nivel) && GRAVA.some(k => ((S.perm || {})[acesso.nivel] || {})[k])));
const POR_COLAB = ['occ', 'he', 'aj', 'hdia']; // chaves "idColaborador|data"
const FORA = ['usuarios', 'loja', 'div']; // acessos e divergências têm tabela própria; loja é a escolha da tela

// Aberto pelo link de "Esqueci minha senha"? (o Supabase limpa o endereço logo depois)
const RECUPERAR = /type=recovery/.test(location.hash);
// Convite de instalação do navegador (Chrome/Edge/Android), guardado para o botão "Instalar"
let convite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; document.dispatchEvent(new Event('nv-convite')) });
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const ativo = Boolean(SUPABASE_URL && SUPABASE_CHAVE);
const sb = ativo ? createClient(SUPABASE_URL, SUPABASE_CHAVE, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
}) : null;

let acesso = null;            // { email, nome, nivel, loja_id, lojas }
// Várias lojas por acesso (App 0.41): coluna lojas (008_varias_lojas.sql). Sem ela, segue com uma loja só.
let temLojas = true;
const CAMPOS = 'email,nome,nivel,loja_id,setor_id,func_id';
async function lerAcessos(montar) {
  if (temLojas) { const r = await montar(CAMPOS + ',lojas'); if (!r.error || !/lojas/.test(r.error.message || '')) return r; temLojas = false }
  return montar(CAMPOS);
}
// Lojas que o acesso vê: null = todas
const lojasDo = a => a.nivel === 'rh' ? null : (Array.isArray(a.lojas) && a.lojas.length ? a.lojas : a.loja_id ? [a.loja_id] : null);
const enviado = {};           // última versão gravada de cada documento (JSON)
const versao = {};            // atualizado_em visto de cada documento
let acessosEnviados = '';
let listaPedidos = [];       // contas criadas aguardando liberação (só o Gerente de RH vê)
export const pedidos = (us = []) => listaPedidos.filter(p => !us.some(u => (u.email || '').toLowerCase() === p.email));
export async function recusarPedido(email) { const { error } = await sb.from('pedidos_acesso').delete().eq('email', email); if (!error) listaPedidos = listaPedidos.filter(p => p.email !== email); return !error }
let timer = null, gravando = false, pendente = null, aoRemoto = null, aoDiv = null;

/* ---------- escala publicada e divergências ---------- */
let listaDiv = [];
export const divergencias = () => listaDiv;
export const quandoMudarDiv = cb => { aoDiv = cb };
async function lerDiv() {
  const { data, error } = await sb.from('divergencias').select('*').order('criado_em', { ascending: false }).limit(500);
  if (error) return false;
  const mudou = JSON.stringify(data) !== JSON.stringify(listaDiv);
  listaDiv = data || [];
  return mudou;
}
export async function novaDivergencia(d) {
  const { error } = await sb.from('divergencias').insert({ ...d, criado_por_nome: acesso.nome || d.criado_por_nome || '' });
  if (error) return false;
  await lerDiv(); return true;
}
export async function resolverDivergencia(id, resposta) {
  const { data, error } = await sb.from('divergencias').update({ status: 'resolvida', resposta, resolvido_em: new Date().toISOString(), resolvido_por: acesso.email }).eq('id', id).select('id');
  // O banco pode recusar sem dar erro (nenhuma linha alterada): avisa em vez de fingir que resolveu.
  if (error || !(data && data.length)) {
    status(error ? 'A resposta não foi gravada: ' + error.message : 'A resposta não foi gravada: o banco não liberou este acesso para resolver divergências.', 'erro');
    await lerDiv(); return false;
  }
  await lerDiv(); return true;
}
// Ao finalizar: grava a escala de cada colaborador da loja no mês e tira quem saiu
export async function publicar(lojaId, mes, linhas) {
  if (!acesso || !['rh', 'dir', 'ger', 'op'].includes(acesso.nivel)) return 0;
  for (let i = 0; i < linhas.length; i += 200) {
    const { error } = await sb.from('escala_publicada').upsert(linhas.slice(i, i + 200).map(l => ({ ...l, publicado_em: new Date().toISOString() })));
    if (error) throw error;
  }
  let q = sb.from('escala_publicada').delete().eq('loja_id', lojaId).eq('mes', mes);
  if (linhas.length) q = q.not('func_id', 'in', '(' + linhas.map(l => '"' + l.func_id + '"').join(',') + ')');
  const { error } = await q;
  if (error) throw error;
  return linhas.length;
}

/* ---------- dividir e juntar ---------- */
export function dividir(S) {
  const lojaDe = {};
  for (const f of S.func || []) lojaDe[f.id] = f.lojaId;
  const rede = {}, rh = {}, lojas = {};
  for (const l of S.lojas || []) lojas[l.id] = {};
  const daLoja = id => (lojas[id] = lojas[id] || {});
  for (const k of Object.keys(S)) {
    if (FORA.includes(k)) continue;
    const v = S[k];
    if (REDE.includes(k)) { rede[k] = v; continue }
    if (POR_COLAB.includes(k) && v && typeof v === 'object') {
      rh[k] = {};
      for (const [ch, x] of Object.entries(v)) {
        const l = lojaDe[ch.split('|')[0]];
        if (l) { const d = daLoja(l); (d[k] = d[k] || {})[ch] = x } else rh[k][ch] = x;
      }
      continue;
    }
    if (Array.isArray(v) && v.some(x => x && x.lojaId)) {
      rh[k] = [];
      for (const x of v) {
        if (x && x.lojaId) { const d = daLoja(x.lojaId); (d[k] = d[k] || []).push(x) } else rh[k].push(x);
      }
      continue;
    }
    rh[k] = v;
  }
  // cada loja leva as listas vazias também, para o gerente de loja abrir sem dados faltando
  for (const k of Object.keys(rh)) {
    const vazio = Array.isArray(rh[k]) ? [] : POR_COLAB.includes(k) ? {} : null;
    if (vazio) for (const id of Object.keys(lojas)) if (!(k in lojas[id])) lojas[id][k] = Array.isArray(vazio) ? [] : {};
  }
  return { rede, rh, lojas };
}

export function juntar(rede, rh, lojas) {
  const S = { ...(rh || {}), ...(rede || {}) };
  for (const d of Object.values(lojas || {})) {
    for (const [k, v] of Object.entries(d || {})) {
      if (Array.isArray(v)) S[k] = (Array.isArray(S[k]) ? S[k] : []).concat(v);
      else if (v && typeof v === 'object') S[k] = { ...(S[k] || {}), ...v };
      else if (!(k in S)) S[k] = v;
    }
  }
  for (const k of POR_COLAB) S[k] = S[k] || {};
  // histórico do RH e das lojas juntos, do mais recente para o mais antigo
  if (Array.isArray(S.hist)) { const ch = h => { const m = /^(\d\d)\/(\d\d)\/(\d{4}) ?(\d\d:\d\d)?/.exec(h && h.t || ''); return m ? m[3] + m[2] + m[1] + (m[4] || '') : '' }; S.hist = S.hist.map((h, i) => [ch(h), i, h]).sort((a, b) => a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : a[1] - b[1]).map(x => x[2]) }
  return S;
}

/* ---------- tela de entrada ---------- */
const css = `
.nv-tela{position:fixed;inset:0;z-index:9999;background:#0b0b0b;display:flex;align-items:center;justify-content:center;padding:20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.nv-caixa{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:28px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.nv-caixa img{width:64px;height:64px;border-radius:50%;display:block;margin-bottom:12px}
.nv-caixa h1{font-size:22px;margin:0 0 4px}.nv-caixa p{color:#555;font-size:15px;margin:0 0 16px;line-height:1.45}
.nv-caixa label{display:block;font-size:14px;font-weight:600;margin:0 0 6px}
.nv-caixa input[type=email],.nv-caixa input[type=text],.nv-caixa input[type=password]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border:1px solid #ccc;border-radius:10px;margin-bottom:12px}
.nv-caixa button{font:inherit;font-weight:700;font-size:16px;width:100%;padding:12px;border-radius:10px;border:0;background:#f28a1a;color:#111;cursor:pointer;margin-bottom:8px}
.nv-caixa button.nv-sec{background:#fff;border:1px solid #111}
.nv-abas{display:flex;gap:4px;background:#f1f1f1;border-radius:10px;padding:4px;margin:4px 0 18px}.nv-abas button{flex:1;margin:0;background:none;border:0;padding:10px;font-weight:600;color:#555}.nv-abas button.on{background:#fff;color:#111;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.nv-caixa .nv-link{background:none;border:0;color:#111;text-decoration:underline;font-weight:500;font-size:15px;padding:6px}
.nv-caixa .nv-ok{color:#1b7f3b;font-size:14px;margin:0 0 8px}
.nv-caixa .nv-erro{color:#c62828;font-size:14px;min-height:20px;margin:0 0 8px}
.nv-caixa .nv-dica{font-size:14px;color:#333;background:#f6f6f6;border-radius:10px;padding:12px;margin:0 0 10px}
.nv-caixa .nv-centro{text-align:center}
.nv-caixa h1.nv-centro{margin-bottom:22px}
.nv-caixa:has(.nv-centro) img{margin:0 auto 16px}
.nv-caixa:has(.nv-centro) .nv-link{display:block;width:auto;margin:4px auto 0}
.nv-caixa small{display:block;color:#777;font-size:13px;margin-top:8px}
.nv-status{font-size:13px;opacity:.85}
`;
function tela(html) {
  if (!document.getElementById('nv-css')) {
    const st = document.createElement('style'); st.id = 'nv-css'; st.textContent = css; document.head.appendChild(st);
  }
  let t = document.getElementById('nv-tela');
  if (!t) { t = document.createElement('div'); t.id = 'nv-tela'; t.className = 'nv-tela'; document.body.appendChild(t) }
  t.innerHTML = `<div class="nv-caixa"><img src="${import.meta.env.BASE_URL}icons/icon-192.png" alt="RH Mercado Kostta">${html}</div>`;
  return t;
}
const fecharTela = () => document.getElementById('nv-tela')?.remove();
const q = s => document.querySelector('#nv-tela ' + s);

// Erro vindo do link do e-mail (link vencido ou já usado) e limpeza do endereço.
function erroDoLink() {
  const u = new URL(location.href), h = new URLSearchParams(location.hash.replace(/^#/, ''));
  const tem = u.searchParams.get('error_description') || h.get('error_description') || u.searchParams.get('code');
  if (u.search) history.replaceState(null, '', u.pathname + (h.get('error') ? '' : location.hash));
  if (h.get('error')) history.replaceState(null, '', u.pathname);
  return tem ? 'O link do e-mail venceu ou já foi usado. Entre com a sua senha ou clique de novo em "Esqueci minha senha".' : '';
}
function msgErro(e) {
  const m = (e && e.message) || '';
  if (/rate|limit|too many|seconds/i.test(m)) return 'Muitos e-mails enviados em pouco tempo. Espere alguns minutos e tente de novo.';
  return 'Não foi possível concluir: ' + m;
}

function pedirLogin(aviso = '') {
  return new Promise(resolve => {
    const sub = sb.auth.onAuthStateChange((ev, sess) => { if (sess) { sub.data.subscription.unsubscribe(); resolve(sess) } });
    const emailSalvo = () => localStorage.getItem('kostta-email') || '';
    const valido = e => /^\S+@\S+\.\S+$/.test(e);
    const abas = ativa => `<div class="nv-abas"><button class="${ativa === 'entrar' ? 'on' : ''}" data-aba="entrar">Entrar</button><button class="${ativa === 'criar' ? 'on' : ''}" data-aba="criar">Criar conta</button></div>`;
    const ligarAbas = () => document.querySelectorAll('#nv-tela [data-aba]').forEach(b => b.onclick = () => (b.dataset.aba === 'entrar' ? entrar() : criar()));

    const entrar = (msg = '', ok = '') => {
      tela(`<h1>Kostta RH</h1>${abas('entrar')}
        <label for="nv-email">E-mail</label><input type="email" id="nv-email" autocomplete="username" value="${emailSalvo()}">
        <label for="nv-senha">Senha</label><input type="password" id="nv-senha" autocomplete="current-password">
        <p class="nv-erro">${msg}</p>${ok ? `<p class="nv-ok">${ok}</p>` : ''}<button id="nv-entrar">Entrar</button>
        <button class="nv-link" id="nv-esqueci">Esqueci minha senha</button>`);
      ligarAbas();
      const ir = async () => {
        const email = q('#nv-email').value.trim().toLowerCase(), password = q('#nv-senha').value;
        if (!valido(email)) return entrar('Informe um e-mail válido.');
        if (!password) { q('.nv-erro').textContent = 'Digite a sua senha.'; return }
        q('#nv-entrar').disabled = true; localStorage.setItem('kostta-email', email);
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) entrar(/confirm/i.test(error.message) ? 'Confirme o seu e-mail antes de entrar: clique no link que enviamos.' : 'E-mail ou senha incorretos.');
      };
      q('#nv-entrar').onclick = ir; q('#nv-senha').onkeydown = e => { if (e.key === 'Enter') ir() };
      q('#nv-esqueci').onclick = async () => {
        const email = q('#nv-email').value.trim().toLowerCase();
        if (!valido(email)) { q('.nv-erro').textContent = 'Digite o seu e-mail acima e clique de novo em "Esqueci minha senha".'; return }
        q('#nv-esqueci').disabled = true;
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        localStorage.setItem('kostta-email', email);
        if (error) entrar(msgErro(error));
        else entrar('', `Enviamos para ${email} um link para criar uma nova senha. Abra o e-mail neste computador e clique no link.`);
      };
      (emailSalvo() ? q('#nv-senha') : q('#nv-email')).focus();
    };

    const criar = (msg = '') => {
      tela(`<h1>Kostta RH</h1>${abas('criar')}
        <label for="nv-nome">Nome de usuário</label><input type="text" id="nv-nome" autocomplete="name">
        <label for="nv-email">E-mail</label><input type="email" id="nv-email" autocomplete="email">
        <label for="nv-s1">Crie sua senha (mínimo 8 caracteres)</label><input type="password" id="nv-s1" autocomplete="new-password">
        <label for="nv-s2">Confirme sua senha</label><input type="password" id="nv-s2" autocomplete="new-password">
        <p class="nv-erro">${msg}</p><button id="nv-criar">Criar conta</button>`);
      ligarAbas();
      const ir = async () => {
        const nome = q('#nv-nome').value.trim(), email = q('#nv-email').value.trim().toLowerCase(), a = q('#nv-s1').value, b = q('#nv-s2').value;
        const erro = t => { q('.nv-erro').textContent = t };
        if (!nome) return erro('Informe o seu nome.');
        if (!valido(email)) return erro('Informe um e-mail válido.');
        if (a.length < 8) return erro('A senha precisa ter pelo menos 8 caracteres.');
        if (a !== b) return erro('As duas senhas estão diferentes.');
        q('#nv-criar').disabled = true; erro('');
        const { data, error } = await sb.auth.signUp({ email, password: a, options: { data: { nome }, emailRedirectTo: location.origin + location.pathname } });
        localStorage.setItem('kostta-email', email);
        if (error) return criar(/registered|exists/i.test(error.message) ? 'Este e-mail já tem conta. Use "Entrar" ou "Esqueci minha senha".' : msgErro(error));
        if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) return entrar('Este e-mail já tem conta. Entre com a sua senha ou use "Esqueci minha senha".');
        if (!data.session) entrar('', `Conta criada. Enviamos um e-mail para ${email}: clique no link para confirmar e depois entre com a sua senha.`);
      };
      q('#nv-criar').onclick = ir; q('#nv-s2').onkeydown = e => { if (e.key === 'Enter') ir() };
      q('#nv-nome').focus();
    };
    entrar(aviso);
  });
}

// Link de "Esqueci minha senha": pede a nova senha
function novaSenha() {
  return new Promise(resolve => {
    const ver = (msg = '') => {
      tela(`<h1>Nova senha</h1><p>Crie a sua nova senha para entrar no Kostta RH.</p>
        <label for="nv-s1">Nova senha (mínimo 8 caracteres)</label><input type="password" id="nv-s1" autocomplete="new-password">
        <label for="nv-s2">Confirme a nova senha</label><input type="password" id="nv-s2" autocomplete="new-password">
        <p class="nv-erro">${msg}</p><button id="nv-salvar">Salvar e entrar</button>`);
      const ok = async () => {
        const a = q('#nv-s1').value, b = q('#nv-s2').value;
        if (a.length < 8) { q('.nv-erro').textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return }
        if (a !== b) { q('.nv-erro').textContent = 'As duas senhas estão diferentes.'; return }
        q('#nv-salvar').disabled = true;
        const { error } = await sb.auth.updateUser({ password: a });
        if (error) { ver(/same|different/i.test(error.message) ? 'Escolha uma senha diferente da anterior.' : 'Não foi possível salvar: ' + error.message); return }
        resolve();
      };
      q('#nv-salvar').onclick = ok; q('#nv-s2').onkeydown = e => { if (e.key === 'Enter') ok() };
      q('#nv-s1').focus();
    };
    ver();
  });
}

// Conta criada, mas o Gerente de RH ainda não liberou
async function aguardando(email, nome) {
  await sb.from('pedidos_acesso').upsert({ email, nome: nome || '' });
  tela(`<h1>Cadastro recebido</h1><p>Olá${nome ? ', ' + nome : ''}! A sua conta foi criada. Agora o Gerente de RH precisa liberar o seu acesso e definir o que você pode ver.</p><p>Assim que for liberado, é só entrar de novo.</p><button class="nv-sec" id="nv-sair">Sair</button>`);
  q('#nv-sair').onclick = async () => { await sb.auth.signOut(); location.reload() };
  return new Promise(() => {});
}

// Primeiro acesso do Gerente de RH: o banco ainda não tem cadastros
function importar(exemplo, nome) {
  return new Promise(resolve => {
    const ver = (msg = '') => {
      tela(`<h1>Configuração inicial</h1><p>Bem-vindo${nome ? ', ' + nome.split(' ')[0] : ''}! O Kostta RH ainda não tem cadastros. Escolha como começar:</p>
        <input type="file" id="nv-arq" hidden>
        <button id="nv-imp">Carregar arquivo de dados</button>
        <small style="margin:-2px 0 14px">Arquivo do Kostta RH (.json) com lojas, setores, colaboradores e escalas.</small>
        <p class="nv-erro">${msg}</p>
        <button class="nv-sec" id="nv-vazio">Começar com cadastro vazio</button>
        <small>Você cadastra lojas, setores e colaboradores em Cadastros e ajustes. Natal e Ano-Novo já vêm no calendário.</small>`);
      q('#nv-imp').onclick = () => q('#nv-arq').click();
      q('#nv-arq').onchange = async () => {
        const f = q('#nv-arq').files[0]; if (!f) return;
        try {
          const d = JSON.parse(String(await f.text()).replace(/^\uFEFF/, '').trim());
          if (d && d.formato === 'kostta-rh-backup') return resolve(d);
          if (!d || !Array.isArray(d.lojas)) throw new Error('formato');
          d.copia = { ...d.copia, car: { t: new Date().toISOString(), u: nome || '', de: d.copia && d.copia.ger ? d.copia.ger.t : f.lastModified ? new Date(f.lastModified).toISOString() : '' } };
          resolve(d);
        } catch (e) { ver('Este arquivo não é um arquivo de dados do Kostta RH (.json).') }
      };
      q('#nv-vazio').onclick = () => {
        const ex = exemplo() || {};
        location.hash = 'lojas';
        resolve({ lojas: [], setores: [], horarios: [], org: [], func: [], occ: {}, he: {}, aj: {}, ref: ex.ref || '2026-12-06', hist: [], fer: ex.fer || [], cand: [], contatos: { dir: { nome: 'Diretoria' } } });
      };
    };
    ver();
  });
}

// Primeira tela no navegador: instalar o app
function instalar() {
  return new Promise(resolve => {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const seguir = () => { localStorage.setItem('kostta-navegador', '1'); resolve() };
    const ver = () => {
      const pronto = Boolean(convite);
      tela(`<h1 class="nv-centro">Instalar Kostta RH neste dispositivo?</h1>
        ${pronto ? '<button id="nv-instalar">Instalar</button>'
          : ios ? '<p class="nv-dica">Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>'
          : '<p class="nv-dica">Clique no ícone de instalar no fim da barra de endereço. Se já instalou, abra o Kostta RH pelo atalho.</p>'}
        <button class="nv-link" id="nv-navegador">Continuar no navegador</button>`);
      if (pronto) q('#nv-instalar').onclick = async () => {
        convite.prompt();
        const r = await convite.userChoice; convite = null;
        if (r.outcome === 'accepted') tela('<h1 class="nv-centro">Kostta RH instalado</h1><p class="nv-centro">Pode fechar esta aba.</p><button class="nv-link" id="nv-navegador">Continuar no navegador</button>');
        else ver();
        q('#nv-navegador').onclick = seguir;
      };
      q('#nv-navegador').onclick = seguir;
    };
    document.addEventListener('nv-convite', ver);
    ver();
  });
}

/* ---------- leitura ---------- */
const semRh = () => acesso.nivel !== 'rh' && !(acesso.nivel === 'dir' && !lojasDo(acesso));
const paraUsuario = a => {
  const ls = lojasDo(a), u = { id: a.email, nome: a.nome, email: a.email, nivel: a.nivel, lojas: !ls ? 'all' : ls.length > 1 ? ls : ls[0] };
  if (a.setor_id) u.setor = a.setor_id;
  if (a.func_id) u.func = a.func_id;
  return u;
};
async function lerTudo() {
  const nivel = acesso.nivel;
  const [r1, r2, r3, r4] = await Promise.all([
    sb.from('rede_dados').select('dados,atualizado_em').maybeSingle(),
    semRh() ? Promise.resolve({ data: null }) : sb.from('rh_dados').select('dados,atualizado_em').maybeSingle(),
    sb.from('loja_dados').select('loja_id,dados,atualizado_em'),
    nivel === 'rh' ? lerAcessos(c => sb.from('acessos').select(c).order('nome')) : Promise.resolve({ data: [acesso] })
  ]);
  await lerDiv();
  if (nivel === 'rh') { const pd = await sb.from('pedidos_acesso').select('email,nome,criado_em').order('criado_em'); listaPedidos = pd.data || [] }
  for (const r of [r1, r2, r3, r4]) if (r.error) throw r.error;
  if (!r1.data) return null;
  const lojas = {};
  versao.rede = r1.data.atualizado_em; enviado.rede = JSON.stringify(r1.data.dados);
  if (r2.data) { versao.rh = r2.data.atualizado_em; enviado.rh = JSON.stringify(r2.data.dados) }
  for (const l of r3.data || []) { lojas[l.loja_id] = l.dados; versao['loja:' + l.loja_id] = l.atualizado_em; enviado['loja:' + l.loja_id] = JSON.stringify(l.dados) }
  const S = juntar(r1.data.dados, r2.data ? r2.data.dados : {}, lojas);
  S.usuarios = (r4.data || []).map(paraUsuario);
  acessosEnviados = JSON.stringify(S.usuarios);
  // quem tem uma loja definida só enxerga essa loja
  const vis = lojasDo(acesso); if (vis) S.lojas = (S.lojas || []).filter(l => vis.includes(l.id));
  return S;
}

/* ---------- início ---------- */
// Devolve { S, acesso, perfil } ou null quando a nuvem não está configurada.
export async function iniciar(exemplo) {
  if (!ativo) return null;
  let { data: { session } } = await sb.auth.getSession();
  // Sem internet: abre a última cópia deste aparelho, só para consulta.
  const semRede = () => {
    const cache = JSON.parse(localStorage.getItem(CACHE) || 'null');
    const a = JSON.parse(localStorage.getItem('kostta-acesso') || 'null');
    if (session && a && CELULAR.includes(a.nivel)) { acesso = a; return abrirCelular(sb, a, true) }
    if (!(session && cache && a)) return null;
    acesso = { ...a, nivel: a.nivel === 'rh' ? 'dir' : a.nivel, offline: true }; // não grava sem conexão
    fecharTela();
    status('Sem conexão: mostrando a última cópia deste aparelho, só para consulta. Abra de novo quando a internet voltar.', 'aviso');
    addEventListener('online', () => status('A conexão voltou. Feche e abra o app para atualizar e voltar a editar.', 'aviso'));
    return { S: cache, acesso, perfil: NIVEL_PERFIL[acesso.nivel], offline: true };
  };
  const falhaRede = e => !navigator.onLine || /fetch|network|Failed/i.test((e && e.message) || '');
  if (!navigator.onLine) { const r = semRede(); if (r) return r }
  const doEmail = /access_token|error_description|type=/.test(location.hash + location.search);
  if (!doEmail && !instalado() && !localStorage.getItem('kostta-navegador')) await instalar();
  const aviso = erroDoLink();
  if (!session) session = await pedirLogin(aviso);
  if (RECUPERAR) { await novaSenha(); history.replaceState(null, '', location.pathname) }
  tela('<h1>Abrindo…</h1><p>Carregando os dados da nuvem.</p>');
  // Se a internet estiver lenta demais, oferece tentar de novo em vez de deixar a tela parada.
  setTimeout(() => { const t = document.getElementById('nv-tela'); if (t && /Abrindo/.test(t.textContent) && !t.querySelector('#nv-de-novo')) { t.querySelector('.nv-caixa')?.insertAdjacentHTML('beforeend', '<p>Está demorando mais que o normal.</p><button id="nv-de-novo">Tentar de novo</button>'); q('#nv-de-novo').onclick = () => location.reload() } }, 25000);
  const email = (session.user.email || '').toLowerCase();
  const { data: a, error } = await lerAcessos(c => sb.from('acessos').select(c).eq('email', email).maybeSingle());
  if (error) {
    if (falhaRede(error)) { const r = semRede(); if (r) return r }
    tela(`<h1>Erro ao abrir</h1><p>${error.message}</p><button id="nv-de-novo">Tentar de novo</button>`); q('#nv-de-novo').onclick = () => location.reload(); return new Promise(() => {});
  }
  if (!a) return aguardando(email, (session.user.user_metadata || {}).nome);
  if (a.nivel === 'op') a.nivel = 'ger';
  acesso = a; localStorage.setItem('kostta-acesso', JSON.stringify(a));
  if (CELULAR.includes(a.nivel)) return abrirCelular(sb, a)
  let S;
  try { S = await lerTudo() } catch (e) {
    if (falhaRede(e)) { const r = semRede(); if (r) return r }
    tela(`<h1>Erro ao abrir</h1><p>${e.message}</p><button id="nv-de-novo">Tentar de novo</button>`); q('#nv-de-novo').onclick = () => location.reload(); return new Promise(() => {});
  }
  if (!S) {
    if (a.nivel !== 'rh') { tela('<h1>Ainda sem dados</h1><p>O Gerente de RH ainda não carregou os cadastros no app. Tente mais tarde.</p>'); return new Promise(() => {}) }
    const arq = await importar(exemplo, a.nome);
    if (arq.formato === 'kostta-rh-backup') {
      // Banco novo: o backup completo volta com lojas, acessos, escalas do celular e divergências
      tela('<h1>Restaurando…</h1><p>Não feche esta janela.</p>');
      try { await rpc('restaurar_backup', { p_id: await rpc('importar_backup', { p_arquivo: arq }), p_acessos: true, p_ver: __VERSAO__ }) } catch (e) {
        tela(`<h1>Não foi possível restaurar</h1><p class="nv-erro"></p><button id="nv-de-novo">Tentar de novo</button>`); q('.nv-erro').textContent = e.message; q('#nv-de-novo').onclick = () => location.reload(); return new Promise(() => {});
      }
      location.reload(); return new Promise(() => {});
    }
    S = arq;
    tela('<h1>Enviando…</h1><p>Gravando os dados na nuvem. Não feche esta janela.</p>');
    await gravarAgora(S, true);
    S = await lerTudo();
  }
  try { const c = JSON.parse(localStorage.getItem(CACHE) || '{}') || {}; localStorage.setItem(CACHE, JSON.stringify({ ...S, loja: c.loja })) } catch (e) {}
  fecharTela();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') conferirRemoto() });
  addEventListener('online', () => { if (pendente) agendar(pendente) });
  if (a.nivel === 'rh') rpc('backup_do_dia').catch(() => {}); // garante o backup do dia mesmo sem o agendamento
  status('Conectado como ' + (a.nome || a.email));
  return { S, acesso: a, perfil: NIVEL_PERFIL[a.nivel] };
}

export const meuAcesso = () => acesso;
export const sair = async () => { await sb.auth.signOut(); localStorage.removeItem('kostta-acesso'); location.reload() };
export const quandoMudarFora = cb => { aoRemoto = cb };

/* ---------- gravação ---------- */
export function salvar(S) {
  if (!ativo || restaurando || !podeGravar(S)) return;
  agendar(S);
}
function agendar(S) {
  pendente = S; clearTimeout(timer);
  status('Alterações a salvar…');
  timer = setTimeout(() => { gravarAgora(pendente).catch(() => {}) }, 1200);
}

async function gravarAgora(S, primeira = false) {
  if (restaurando) return;
  if (gravando) { clearTimeout(timer); timer = setTimeout(() => gravarAgora(pendente || S), 800); return }
  if (!navigator.onLine) { status('Sem conexão: as alterações ficam guardadas e sobem quando a internet voltar', 'aviso'); return }
  gravando = true; pendente = null;
  try {
    const { rede, rh, lojas } = dividir(S);
    const rhGrava = acesso.nivel === 'rh';
    // Antes de o RH abrir a versão nova, o quadro de horários ainda está nas lojas: quem não é RH mantém a cópia lá.
    if (!rhGrava) { let temRede = false; try { temRede = 'horarios' in JSON.parse(enviado.rede || '{}') } catch (e) {} if (!temRede) for (const d of Object.values(lojas)) d.horarios = S.horarios || [] }
    // outros perfis com permissão gravam só os dados das lojas que já existem e que eles veem
    if (rhGrava) await gravarDoc('rede', 'rede_dados', { id: 'rede' }, rede, primeira);
    if (rhGrava) await gravarDoc('rh', 'rh_dados', { id: 'rh' }, rh, primeira);
    for (const [id, d] of Object.entries(lojas)) if (rhGrava || versao['loja:' + id]) await gravarDoc('loja:' + id, 'loja_dados', { loja_id: id }, d, primeira);
    if (!rhGrava) { status('Salvo na nuvem às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })); return }
    // lojas excluídas no app (o banco guarda uma cópia no histórico)
    for (const k of Object.keys(enviado)) {
      if (!k.startsWith('loja:')) continue;
      const id = k.slice(5);
      if (!lojas[id]) {
        const { error } = await sb.from('loja_dados').delete().eq('loja_id', id);
        if (error) throw error;
        delete enviado[k]; delete versao[k];
      }
    }
    await gravarAcessos(S.usuarios || [], primeira);
    status('Salvo na nuvem às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
  } catch (e) {
    if (e && e.conflito) {
      status('Outra pessoa alterou ' + e.conflito + ' ao mesmo tempo. Os dados foram recarregados: confira e refaça a última alteração.', 'erro');
      await recarregar();
    } else {
      pendente = pendente || S;
      status('Não foi possível salvar na nuvem (' + (e && e.message || 'erro') + '). Tentando de novo…', 'erro');
      clearTimeout(timer); timer = setTimeout(() => { if (pendente) gravarAgora(pendente).catch(() => {}) }, 15000);
    }
  } finally { gravando = false }
}

async function gravarDoc(chave, tabela, id, dados, primeira) {
  const json = JSON.stringify(dados);
  if (!primeira && enviado[chave] === json) return;
  let r;
  if (versao[chave]) {
    const campo = Object.keys(id)[0];
    r = await sb.from(tabela).update({ dados }).eq(campo, id[campo]).eq('atualizado_em', versao[chave]).select('atualizado_em');
    if (r.error) throw r.error;
    if (!r.data.length) { const e = new Error('conflito'); e.conflito = chave === 'rede' ? 'os cadastros da rede' : chave === 'rh' ? 'o histórico' : 'os dados de uma loja'; throw e }
  } else {
    r = await sb.from(tabela).upsert({ ...id, dados }).select('atualizado_em');
    if (r.error) throw r.error;
  }
  versao[chave] = r.data[0].atualizado_em; enviado[chave] = json;
}

async function gravarAcessos(us, primeira) {
  const json = JSON.stringify(us);
  if (json === acessosEnviados) return;
  const antes = primeira ? [] : JSON.parse(acessosEnviados || '[]');
  const valido = u => u.email && /^\S+@\S+\.\S+$/.test(u.email) && !/\.example$/i.test(u.email) && NIVEIS.includes(u.nivel);
  const varias = us.some(u => Array.isArray(u.lojas) && u.lojas.length > 1);
  if (varias && !temLojas) throw new Error('para dar acesso a mais de uma loja, rode uma vez o 008_varias_lojas.sql no Supabase');
  const linhas = us.filter(valido).map(u => ({ email: u.email.toLowerCase(), nome: u.nome || '', nivel: u.nivel,
    loja_id: u.nivel === 'rh' || !u.lojas || u.lojas === 'all' ? null : Array.isArray(u.lojas) ? u.lojas[0] : u.lojas,
    ...(temLojas ? { lojas: u.nivel !== 'rh' && Array.isArray(u.lojas) && u.lojas.length > 1 ? u.lojas : null } : {}),
    setor_id: ['enc', 'col'].includes(u.nivel) ? (u.setor || null) : null,
    func_id: u.nivel === 'col' ? (u.func || null) : null }));
  if (linhas.length) { const { error } = await sb.from('acessos').upsert(linhas); if (error) throw error }
  const liberados = listaPedidos.filter(p => linhas.some(l => l.email === p.email));
  for (const p of liberados) await recusarPedido(p.email);
  const ficam = new Set(linhas.map(l => l.email));
  const sairam = antes.filter(u => u.email && !ficam.has(u.email.toLowerCase()) && u.email.toLowerCase() !== acesso.email);
  for (const u of sairam) { const { error } = await sb.from('acessos').delete().eq('email', u.email.toLowerCase()); if (error) throw error }
  acessosEnviados = json;
}

/* ---------- mudanças feitas por outra pessoa ---------- */
async function conferirRemoto() {
  if (!acesso || gravando || pendente || restaurando || !navigator.onLine) return;
  if (await lerDiv() && aoDiv) aoDiv();
  const [a, b, c] = await Promise.all([
    sb.from('rede_dados').select('atualizado_em').maybeSingle(),
    semRh() ? Promise.resolve({ data: null }) : sb.from('rh_dados').select('atualizado_em').maybeSingle(),
    sb.from('loja_dados').select('loja_id,atualizado_em')
  ]);
  if (a.error || b.error || c.error) return;
  const mudou = (a.data && a.data.atualizado_em !== versao.rede) || (b.data && b.data.atualizado_em !== versao.rh) ||
    (c.data || []).some(l => l.atualizado_em !== versao['loja:' + l.loja_id]) ||
    Object.keys(versao).filter(k => k.startsWith('loja:')).length !== (c.data || []).length;
  if (mudou) { await recarregar(); status('Dados atualizados com as alterações mais recentes.') }
}
async function recarregar() {
  for (const k of Object.keys(versao)) delete versao[k];
  for (const k of Object.keys(enviado)) delete enviado[k];
  const S = await lerTudo();
  if (S && aoRemoto) aoRemoto(S);
}

/* ---------- backup e recuperação (010_backup.sql) ---------- */
// O banco tira a foto e restaura, sempre por inteiro; aqui só se pede, lista e compara.
let restaurando = false;
const rpc = async (nome, args) => {
  const { data, error } = await sb.rpc(nome, args);
  if (!error) return data;
  const e = new Error(error.message);
  e.falta = error.code === 'PGRST202' || error.code === '42883'; // banco ainda sem o 010_backup.sql
  if (e.falta) e.message = 'O backup ainda não foi ativado no banco de dados.';
  throw e;
};
// Sobe o que ainda não foi gravado, para o backup sair com tudo o que está na tela
async function tudoSalvo() {
  clearTimeout(timer);
  for (let i = 0; i < 60 && (gravando || pendente); i++) {
    if (!gravando) { await gravarAgora(pendente); if (pendente) break } else await new Promise(ok => setTimeout(ok, 250));
  }
  if (gravando || pendente) throw new Error('Há alterações que ainda não subiram para a nuvem. Confira a internet e tente de novo.');
}
const visao = d => ({ S: juntar(d.rede, d.rh, d.lojas), acessos: d.acessos || [], divergencias: d.divergencias || [], publicadas: d.publicadas || [], eu: acesso.email });
const lerBackup = async (id, campos) => {
  const { data, error } = await sb.from('backups').select(campos).eq('id', id).single();
  if (error) throw error;
  return data;
};
export const backup = {
  async listar() {
    // 1000 é o limite de linhas por consulta do Supabase; com um backup por dia, sobra
    const { data, error } = await sb.from('backups').select('id,momento,tipo,nome,por,tamanho,resumo').order('momento', { ascending: false }).limit(1000);
    if (error) { if (error.code === '42P01' || error.code === 'PGRST205') return { rows: [], agendado: false, falta: true }; throw error }
    return { rows: data, agendado: await rpc('backup_agendado').catch(() => false) };
  },
  async criar(tipo, nome) { await tudoSalvo(); return rpc('criar_backup', { p_tipo: tipo, p_nome: nome || '', p_ver: __VERSAO__ }) },
  async agora() { await tudoSalvo(); return visao(await rpc('backup_agora')) },
  async ler(id) { return visao((await lerBackup(id, 'dados')).dados) },
  async arquivo(id) {
    const b = await lerBackup(id, 'momento,nome,app_ver,verificacao,dados');
    return { formato: 'kostta-rh-backup', versao: 1, ...b };
  },
  importar: f => rpc('importar_backup', { p_arquivo: f }),
  async restaurar(id, acessos) {
    await tudoSalvo();
    restaurando = true; // daqui até recarregar, esta janela não grava nada por cima
    try { await rpc('restaurar_backup', { p_id: Number(id), p_acessos: acessos, p_ver: __VERSAO__ }) } catch (e) { restaurando = false; throw e }
  }
};

/* ---------- vias assinadas das advertências (011_advertencias.sql) ---------- */
// Arquivos no Storage, em pasta privada por loja. Nunca são apagados nem trocados por cima: cada envio é um arquivo novo.
const PASTA = 'advertencias';
const erroAnexo = e => {
  const m = (e && e.message) || '';
  if (/bucket not found/i.test(m)) return new Error('O envio de arquivos ainda não foi ativado no banco de dados.');
  if (/row-level security|unauthorized|not authorized/i.test(m)) return new Error('O banco não liberou este acesso.');
  if (/object not found|not_found/i.test(m)) return new Error('Arquivo não encontrado ou sem acesso.');
  if (/fetch|network/i.test(m)) return new Error('Confira a internet e tente de novo.');
  return new Error(m || 'Tente de novo.');
};
export const anexos = {
  async guardar(lojaId, advId, blob) {
    const cam = `${lojaId}/${advId}-${Date.now()}.${blob.type === 'application/pdf' ? 'pdf' : 'jpg'}`;
    const { error } = await sb.storage.from(PASTA).upload(cam, blob, { contentType: blob.type, upsert: false });
    if (error) throw erroAnexo(error);
    return cam;
  },
  async abrir(cam) {
    const { data, error } = await sb.storage.from(PASTA).download(cam);
    if (error) throw erroAnexo(error);
    return data;
  }
};

/* ---------- aviso no rodapé ---------- */
function status(txt, tipo) {
  const el = document.getElementById('nv-status');
  if (!el) { setTimeout(() => status(txt, tipo), 300); return }
  el.textContent = txt;
  el.style.color = tipo === 'erro' ? '#ff6b6b' : tipo === 'aviso' ? '#f2b01a' : '';
}
