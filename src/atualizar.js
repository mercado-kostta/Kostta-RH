// Atualização do app instalado.
// A cada abertura (e ao voltar para o app) confere no servidor qual é a versão publicada.
// Se for outra, baixa a versão nova e recarrega: logo ao abrir, na hora; depois de 20 s de uso,
// mostra o aviso "Atualizar" para não interromper quem está no meio de uma alteração.
/* global __VERSAO__ */
const INICIO = Date.now();
const CHAVE = 'kostta-atualizando';
const pronta = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost');

async function publicada() {
  try {
    const r = await fetch('./versao.json?t=' + Date.now(), { cache: 'no-store' });
    return r.ok ? (await r.json()).versao : null;
  } catch (e) { return null }
}

async function aplicar(reg, nova) {
  // segunda tentativa para a mesma versão: limpa a cópia guardada e busca tudo do servidor
  if (sessionStorage.getItem(CHAVE) === nova) {
    sessionStorage.removeItem(CHAVE);
    try { for (const k of await caches.keys()) await caches.delete(k) } catch (e) {}
    try { await reg.unregister() } catch (e) {}
    location.reload();
    return;
  }
  sessionStorage.setItem(CHAVE, nova);
  try { await reg.update() } catch (e) {}
  const sw = reg.installing || reg.waiting;
  if (sw && sw.state !== 'activated') await new Promise(ok => {
    const t = setTimeout(ok, 8000);
    const fim = () => { clearTimeout(t); ok() };
    sw.addEventListener('statechange', () => { if (sw.state === 'activated') fim() });
    navigator.serviceWorker.addEventListener('controllerchange', fim, { once: true });
  });
  location.reload();
}

function aviso(reg, nova) {
  if (document.getElementById('nv-atualizar')) return;
  const b = document.createElement('div');
  b.id = 'nv-atualizar';
  b.setAttribute('role', 'status');
  b.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;background:#0b0b0b;color:#fff;border-radius:12px;padding:10px 12px 10px 16px;display:flex;gap:14px;align-items:center;font:600 15px "Plus Jakarta Sans",system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)';
  b.innerHTML = '<span>Nova versão do Kostta RH</span><button type="button" style="background:#f28a1a;color:#111;border:0;border-radius:8px;padding:8px 14px;font:inherit;cursor:pointer">Atualizar</button>';
  b.querySelector('button').onclick = () => { b.querySelector('button').disabled = true; aplicar(reg, nova) };
  document.body.appendChild(b);
}

if (pronta) {
  navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
    const conferir = async () => {
      const v = await publicada();
      if (!v || v === __VERSAO__) { sessionStorage.removeItem(CHAVE); return }
      if (Date.now() - INICIO < 20000) aplicar(reg, v); else aviso(reg, v);
    };
    conferir();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') conferir() });
    setInterval(conferir, 30 * 60 * 1000);
  }).catch(() => {});
}
