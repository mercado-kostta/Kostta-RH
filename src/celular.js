// Tela do celular para Encarregado de setor e Colaborador.
// Mostra só a escala publicada pelo RH (tabela escala_publicada) e as divergências.
// O colaborador vê a própria escala; o encarregado escolhe um colaborador do setor.

const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DOWL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const WORK = new Set(['A', 'I', 'F']);
const CACHE = 'kostta-cel-v1';
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) };
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
const mesTxt = m => { const [y, mm] = m.split('-'); return MES[+mm - 1] + ' de ' + y };
const brs = k => { const d = parse(k); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) };
const quando = x => { const d = new Date(x); return isNaN(d) ? '' : pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) };
const horas = h => { const p = (h || '').split('-'); const out = []; for (let i = 0; i < p.length; i += 2) out.push(p[i] + ' às ' + (p[i + 1] || '')); return out };

const css = `
body.cel{margin:0;background:#f3f1ee;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#141210;-webkit-text-size-adjust:100%}
body.cel>*:not(#cel):not(.cel-ov){display:none!important}
#cel{max-width:560px;margin:0 auto;min-height:100vh;background:#fff;padding-bottom:24px}
.cel-top{background:#0b0b0b;color:#fff;padding:14px 16px calc(14px);padding-top:max(14px,env(safe-area-inset-top));display:flex;align-items:center;gap:12px;border-bottom:3px solid #f28a1a;position:sticky;top:0;z-index:5}
.cel-top img{flex:none;width:40px;height:40px;border-radius:50%}
.cel-top b{display:block;font-size:17px}.cel-top small{display:block;color:#bdbdbd;font-size:13px}
.cel-top button{flex:none;margin-left:auto;background:none;border:1px solid #555;color:#fff;border-radius:8px;padding:8px 12px;font:inherit;font-size:14px}
.cel-sec{padding:16px}
.cel-sel{width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid #ccc;border-radius:10px;background:#fff}
.cel-mes{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px}
.cel-mes b{font-size:18px}
.cel-mes button{width:44px;height:44px;border-radius:10px;border:1px solid #ddd;background:#fff;font-size:22px;line-height:1}
.cel-mes button:disabled{visibility:hidden}
.cel-mes.um{justify-content:center}
.cel-card{background:#faf7f2;border-radius:12px;padding:14px 16px;margin:0 0 14px}
.cel-card h1{font-size:20px;margin:0 0 2px}.cel-card p{margin:0;color:#555;font-size:14px}
.cel-res{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.cel-res span{background:#fff;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:600}
.cel-dias{list-style:none;margin:0;padding:0}
.cel-dias li{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-bottom:1px solid #eee;box-shadow:inset 5px 0 0 transparent}
.cel-dias li.k-A{box-shadow:inset 5px 0 0 #ffd45a}.cel-dias li.k-I{box-shadow:inset 5px 0 0 #c4dcff}.cel-dias li.k-F{box-shadow:inset 5px 0 0 #1f2c55}
.cel-dias li.off{background:#f6f6f6;color:#666}
.cel-dias li{cursor:pointer;-webkit-tap-highlight-color:transparent}
.cel-dias li.sel{outline:2px solid #f28a1a;outline-offset:-2px;border-radius:8px;background:#fffaf3}
.cel-tag.hoje{background:#f28a1a;color:#111}
.cel-acao{margin-top:10px}.cel-acao .cel-btn{padding:11px;font-size:15px}
.cel-dica{font-size:13px;color:#666;margin:0 0 8px}
.cel-d{min-width:46px;text-align:center}.cel-d b{display:block;font-size:20px;line-height:1.1}.cel-d small{font-size:12px;color:#777;text-transform:uppercase}
.cel-t{flex:1}.cel-t b{font-size:15px}.cel-t span{display:block;font-size:15px}
.cel-t span.cel-tag{display:inline-block;font-size:12px}
.cel-tag{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:1px 6px;margin:4px 6px 0 0;background:#eee}
.cel-tag.alt{background:#fde3c4;color:#7a3e00}.cel-tag.fe{background:#ffe0e5;color:#9b0020}.cel-tag.sg{background:#111;color:#fff}
.cel-notas{font-size:14px;padding-left:18px;margin:6px 0 0}
.cel-h2{font-size:17px;margin:22px 0 8px}
.cel-div{border:1px solid #eee;border-radius:10px;padding:12px;margin:0 0 10px;font-size:14px}
.cel-div p{margin:6px 0 0}.cel-div .st{font-weight:700;font-size:12px;border-radius:6px;padding:2px 8px}
.cel-div .st.ab{background:#fde3c4;color:#7a3e00}.cel-div .st.ok{background:#d9f2e1;color:#14662f}
.cel-div .resp{background:#f3f7f4;border-radius:8px;padding:8px 10px}
.cel-btn{display:block;width:100%;max-width:528px;box-sizing:border-box;text-align:center;text-decoration:none;font:inherit;font-weight:700;font-size:16px;padding:14px;border-radius:12px;border:0;background:#f28a1a;color:#111}
.cel-btn.sec{background:#fff;border:1px solid #111;margin-top:10px}
.cel-btn.zap{background:#1f9d55;color:#fff}
.cel-vazio{padding:28px 16px;text-align:center;color:#555}
.cel-aviso{background:#fff6e5;border-left:4px solid #f2b01a;padding:10px 12px;font-size:14px;margin:0 0 12px}
.cel-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;z-index:10}
.cel-sheet{background:#fff;width:100%;max-width:560px;border-radius:16px 16px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom));max-height:92vh;overflow:auto;box-sizing:border-box}
.cel-sheet h2{margin:0 0 4px;font-size:19px}.cel-sheet>p{margin:0 0 14px;color:#555;font-size:14px}
.cel-sheet label{display:block;font-weight:600;font-size:14px;margin:0 0 6px}
.cel-sheet textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border:1px solid #ccc;border-radius:10px;min-height:110px;margin:0 0 6px}
.cel-sheet .cel-sel{margin:0 0 14px}
.cel-erro{color:#c62828;font-size:14px;min-height:18px;margin:0 0 8px}
`;

export async function abrirCelular(sb, acesso, offline = false) {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.getElementById('nv-tela')?.remove();
  document.body.classList.add('cel');
  const raiz = document.createElement('div'); raiz.id = 'cel'; document.body.appendChild(raiz);
  const enc = acesso.nivel === 'enc';
  const U = { mes: '', func: acesso.func_id || '', aviso: '', dia: '' };
  let linhas = [], divs = [];

  const ler = async () => {
    const [a, b] = await Promise.all([
      sb.from('escala_publicada').select('func_id,mes,loja_id,setor_id,dados,publicado_em').order('mes'),
      sb.from('divergencias').select('*').order('criado_em', { ascending: false }).limit(200)
    ]);
    if (a.error) throw a.error;
    linhas = a.data || []; divs = b.error ? divs : (b.data || []);
    try { localStorage.setItem(CACHE, JSON.stringify({ email: acesso.email, linhas, divs })) } catch (e) {}
    U.aviso = '';
  };
  const doCache = () => {
    const c = JSON.parse(localStorage.getItem(CACHE) || 'null');
    if (c && c.email === acesso.email) { linhas = c.linhas || []; divs = c.divs || [] }
    U.aviso = 'Sem conexão: mostrando a última escala vista neste celular.';
  };
  if (offline) doCache(); else { try { await ler() } catch (e) { doCache() } }
  // A Gerência de RH pode tirar do perfil a opção de sinalizar divergência (Perfis > permissões)
  let podeDiv = true;
  try { const c = JSON.parse(localStorage.getItem(CACHE + '-perm') || 'null'); if (c && c.email === acesso.email) podeDiv = c.cel_div !== false } catch (e) {}
  if (!offline) { try { const { data, error } = await sb.rpc('minhas_permissoes'); if (!error && data) { podeDiv = data.cel_div !== false; localStorage.setItem(CACHE + '-perm', JSON.stringify({ email: acesso.email, cel_div: podeDiv })) } } catch (e) {} }

  const meses = () => [...new Set(linhas.map(l => l.mes))].sort();
  const escolherMes = () => {
    const ms = meses(), atual = hoje().slice(0, 7);
    if (ms.includes(U.mes)) return;
    U.mes = ms.includes(atual) ? atual : (ms.filter(m => m <= atual).pop() || ms[0] || '');
  };
  const doMes = () => linhas.filter(l => l.mes === U.mes).sort((a, b) => (a.dados.nome || '').localeCompare(b.dados.nome || ''));
  const linhaAtual = () => {
    const xs = doMes();
    return xs.find(l => l.func_id === U.func) || (enc ? xs[0] : null);
  };

  const desenhar = () => {
    escolherMes();
    const ms = meses(), i = ms.indexOf(U.mes), L = linhaAtual(), xs = doMes();
    if (L) U.func = L.func_id;
    const D = L && L.dados;
    const top = `<header class="cel-top"><img src="${import.meta.env.BASE_URL}icons/icon-192.png" alt="RH Mercado Kostta"><div><b>Kostta RH</b><small>${esc(acesso.nome || acesso.email)}${enc ? ' · Encarregado' : ''}</small></div><button id="cel-sair">Sair</button></header>`;
    let corpo = '';
    if (!ms.length) {
      corpo = `<div class="cel-vazio"><h2>Sua escala ainda não foi publicada</h2><p>Assim que o RH finalizar a escala do mês, ela aparece aqui.</p></div>`;
    } else {
      const nav = ms.length < 2 ? `<div class="cel-mes um"><b>${mesTxt(U.mes)}</b></div>` : `<div class="cel-mes"><button data-m="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Mês anterior">‹</button><b>${mesTxt(U.mes)}</b><button data-m="1" ${i >= ms.length - 1 ? 'disabled' : ''} aria-label="Próximo mês">›</button></div>`;
      const escolha = enc ? `<label for="cel-func" style="display:block;font-weight:600;font-size:14px;margin:0 0 6px">Colaborador do setor</label><select id="cel-func" class="cel-sel" style="margin-bottom:14px">${xs.map(l => `<option value="${esc(l.func_id)}"${l.func_id === U.func ? ' selected' : ''}>${esc(l.dados.nome)}</option>`).join('')}</select>` : '';
      if (!D) corpo = nav + escolha + `<div class="cel-vazio"><p>A escala de ${mesTxt(U.mes).toLowerCase()} ainda não foi publicada para você.</p></div>`;
      else {
        // Escalas publicadas antes da 0.61 traziam o fim da experiência: no celular vira um traço
        const dias = (D.dias || []).map(d => d.c === 'DES' ? { ...d, c: '', t: '—' } : d), hj = hoje();
        const trab = dias.filter(d => WORK.has(d.c)).length;
        const lis = dias.map(d => {
          const w = WORK.has(d.c), dt = parse(d.d);
          const sel = d.d === U.dia;
          return `<li class="${w ? 'k-' + d.c : 'off'}${d.d === hj ? ' hj' : ''}${sel ? ' sel' : ''}" data-d="${d.d}" role="button" tabindex="0" aria-expanded="${sel}"><div class="cel-d"><small>${DOW[dt.getDay()]}</small><b>${dt.getDate()}</b></div><div class="cel-t"><b>${esc(d.t)}</b>${w ? horas(d.h).map(h => `<span>${esc(h)}</span>`).join('') : ''}<div>${d.d === hj ? '<span class="cel-tag hoje">Hoje</span>' : ''}${d.sg ? `<span class="cel-tag sg">${esc(d.sg)}</span>` : ''}${d.fe ? `<span class="cel-tag fe">${esc(d.fe)}</span>` : ''}${d.mv ? '<span class="cel-tag alt">alterado</span>' : ''}</div>${sel && podeDiv ? '<div class="cel-acao"><button class="cel-btn" data-div="' + d.d + '">Sinalizar divergência neste dia</button></div>' : ''}</div></li>`;
        }).join('');
        corpo = nav + escolha + `<div class="cel-card"><h1>${esc(D.nome)}</h1><p>${esc(D.setor)} · ${esc(D.loja)}</p><p>Versão ${esc(D.versao)} publicada pelo RH em ${esc(D.em)}</p><div class="cel-res"><span>${trab} dias de trabalho</span><span>${dias.length - trab} folgas</span></div></div>
          ${(D.notas || []).length ? `<div class="cel-aviso"><b>Mudanças no mês</b><ul class="cel-notas">${D.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
          ${podeDiv ? '<p class="cel-dica">Toque em um dia para sinalizar uma divergência ao RH.</p>' : ''}<ul class="cel-dias">${lis}</ul>`;
      }
    }
    const minhas = divs.filter(d => enc || d.func_id === acesso.func_id);
    const lista = minhas.length ? `<h2 class="cel-h2">${enc ? 'Divergências do setor' : 'Minhas divergências'}</h2>${minhas.map(d => `<div class="cel-div"><span class="st ${d.status === 'aberta' ? 'ab' : 'ok'}">${d.status === 'aberta' ? 'Aguardando o RH' : 'Resolvida'}</span> <b>${DOW[parse(d.dia).getDay()]} ${brs(d.dia)}</b>${enc ? ' · ' + esc(d.nome) : ''}<p>${esc(d.texto)}</p>${d.resposta ? `<p class="resp"><b>RH:</b> ${esc(d.resposta)}</p>` : ''}<p style="color:#777;font-size:12px">Enviada em ${quando(d.criado_em)}</p></div>`).join('')}` : '';
    const resp = minhas.filter(d => d.status !== 'aberta' && d.resolvido_em && Date.now() - new Date(d.resolvido_em) < 7 * 864e5).length;
    const avisoResp = resp ? `<div class="cel-aviso" style="border-color:#1f9d55;background:#eef8f1">O RH respondeu ${resp > 1 ? resp + ' divergências' : 'a sua divergência'}. <button class="cel-ir" id="cel-ir" style="background:none;border:0;font:inherit;font-weight:700;text-decoration:underline;padding:0">Ver resposta</button></div>` : '';
    raiz.innerHTML = top + `<div class="cel-sec">${U.aviso ? `<div class="cel-aviso">${esc(U.aviso)}</div>` : ''}${avisoResp}${corpo}<div id="cel-divs"></div>${lista}</div>`;
    raiz.querySelector('#cel-sair').onclick = async () => { await sb.auth.signOut(); localStorage.removeItem('kostta-acesso'); localStorage.removeItem(CACHE); location.reload() };
    raiz.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { U.mes = ms[i + Number(b.dataset.m)]; U.dia = ''; desenhar(); scrollTo(0, 0) });
    const sf = raiz.querySelector('#cel-func'); if (sf) sf.onchange = () => { U.func = sf.value; U.dia = ''; desenhar() };
    // Toque no dia: marca/desmarca o dia e mostra o botão de divergência logo abaixo dele
    const ul = raiz.querySelector('.cel-dias');
    if (ul) {
      const tocar = li => { U.dia = U.dia === li.dataset.d ? '' : li.dataset.d; const y = li.getBoundingClientRect().top; desenhar(); const n = raiz.querySelector(`li[data-d="${li.dataset.d}"]`); if (n) scrollBy(0, n.getBoundingClientRect().top - y) };
      ul.addEventListener('click', e => { const b = e.target.closest('[data-div]'); if (b) { e.stopPropagation(); return sinalizar(L, b.dataset.div) } const li = e.target.closest('li[data-d]'); if (li) tocar(li) });
      ul.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('li[data-d]')) { e.preventDefault(); tocar(e.target) } });
    }
    const ir = raiz.querySelector('#cel-ir'); if (ir) ir.onclick = () => raiz.querySelector('#cel-divs').scrollIntoView({ behavior: 'smooth' });
  };

  const sinalizar = (L, dia) => {
    const D = L.dados, hj = hoje();
    const dias = D.dias || [];
    const padrao = dias.some(d => d.d === dia) ? dia : dias.some(d => d.d === hj) ? hj : dias[0].d;
    const ov = document.createElement('div'); ov.className = 'cel-ov';
    const fechar = () => ov.remove();
    ov.innerHTML = `<div class="cel-sheet" role="dialog" aria-modal="true"><h2>Sinalizar divergência</h2><p>${enc ? 'Escala de ' + esc(D.nome) + '. ' : ''}Conte ao RH o que não confere. O RH recebe a mensagem e responde aqui no app.</p>
      <label for="cel-dia">Dia</label><select id="cel-dia" class="cel-sel">${dias.map(d => { const dt = parse(d.d); return `<option value="${d.d}"${d.d === padrao ? ' selected' : ''}>${DOW[dt.getDay()]} ${brs(d.d)} · ${esc(d.t)}${WORK.has(d.c) && d.h ? ' ' + esc(horas(d.h)[0]) : ''}</option>` }).join('')}</select>
      <label for="cel-txt">O que não confere?</label><textarea id="cel-txt" maxlength="1000" placeholder="Ex.: Combinei folga neste dia com o encarregado."></textarea>
      <p class="cel-erro"></p><button class="cel-btn" id="cel-env">Enviar ao RH</button><button class="cel-btn sec" id="cel-canc">Cancelar</button></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) fechar() });
    ov.querySelector('#cel-canc').onclick = fechar;
    ov.querySelector('#cel-env').onclick = async () => {
      const dia = ov.querySelector('#cel-dia').value, texto = ov.querySelector('#cel-txt').value.trim();
      const erro = t => { ov.querySelector('.cel-erro').textContent = t };
      if (!texto) return erro('Escreva o que não confere.');
      const b = ov.querySelector('#cel-env'); b.disabled = true; erro('');
      const reg = { loja_id: L.loja_id, setor_id: L.setor_id, func_id: L.func_id, nome: D.nome, mes: L.mes, dia, texto, criado_por_nome: acesso.nome || '' };
      const { error } = await sb.from('divergencias').insert(reg);
      if (error) { b.disabled = false; return erro(!navigator.onLine ? 'Sem conexão. Tente de novo quando a internet voltar.' : 'Não foi possível enviar: ' + error.message) }
      try { await ler() } catch (e) {}
      const dt = parse(dia), rh = D.rh || {};
      const msg = `Olá, ${rh.nome || 'RH'}. ${enc ? `Sou ${acesso.nome || ''}, encarregado do setor ${D.setor}. Encontrei uma divergência na escala de ${D.nome}` : `Sou ${D.nome}, matrícula ${D.mat}, ${D.setor} da ${D.loja}. Encontrei uma divergência na minha escala`} de ${DOWL[dt.getDay()]}, ${brs(dia)}: ${texto} (registrada no Kostta RH)`;
      const link = 'https://wa.me/' + (rh.zap || '') + '?text=' + encodeURIComponent(msg);
      ov.querySelector('.cel-sheet').innerHTML = `<h2>Divergência registrada</h2><p>O RH já vê a sua mensagem no Kostta RH. Para avisar agora, envie também pelo WhatsApp.</p>
        <a class="cel-btn zap" href="${link}" target="_blank" rel="noopener">Avisar o RH pelo WhatsApp</a><button class="cel-btn sec" id="cel-ok">Fechar</button>`;
      ov.querySelector('#cel-ok').onclick = () => { fechar(); U.dia = ''; desenhar() };
      ov.querySelector('a').addEventListener('click', () => setTimeout(() => { fechar(); desenhar() }, 600));
    };
    ov.querySelector('#cel-txt').focus();
  };

  desenhar();
  const hjEl = raiz.querySelector('li.hj'); if (hjEl && !raiz.querySelector('#cel-ir')) hjEl.scrollIntoView({ block: 'center' });
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !navigator.onLine || document.querySelector('.cel-ov')) return;
    try { await ler(); desenhar() } catch (e) {}
  });
  addEventListener('online', async () => { try { await ler(); desenhar() } catch (e) {} });
  return new Promise(() => {});
}
