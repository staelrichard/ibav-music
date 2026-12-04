/* Cliente de homologação. Não armazena sessões nem credenciais. */
export async function apiMusic(url, action, payload = {}) {
  const endpoint = new URL(url);
  if (endpoint.origin !== 'https://script.google.com' || !/^\/macros\/s\/[\w-]+\/exec$/.test(endpoint.pathname) || endpoint.search || endpoint.hash || endpoint.username || endpoint.password) throw new Error('Informe a URL /exec da implantação de homologação.');
  const controller = new AbortController();
  const timeoutSeconds = [
    'gerarPreviaMensalIBAV', 'regerarPendentesIBAV',
    'cancelarCultosRecessoIBAV', 'gerarCultosPadraoMesIBAV',
    'gravarPreviaAprovadaIBAV', 'publicarCultoComEscalaIBAV',
    'limparEscalasMesIBAV', 'cancelarCultoEventoIBAV',
    'reativarCultoEventoIBAV', 'excluirCultoEventoIBAV',
    'sincronizarRepertorioManualIBAV', 'publicarSetlistPlanejadoIBAV',
    'atualizarSetlistPublicadoIBAV', 'liberarMusicasMesIBAV'
  ].includes(action) ? 180 : 30;
  const timer = setTimeout(() => controller.abort(), timeoutSeconds * 1000);
  try {
    const response = await fetch(endpoint.href, {method:'POST',credentials:'omit',redirect:'follow',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'text/plain'},body:JSON.stringify({...payload,api:'ibav-music-v1',action})});
    if (!response.ok) throw new Error('HTTP '+response.status);
    let result;
    try { result = await response.json(); } catch (_) { throw new Error('Resposta não JSON. Confira a implantação e a URL.'); }
    if (!result || typeof result.ok !== 'boolean') throw new Error('Formato de resposta inesperado.');
    if (!result.ok) { const e = new Error(result.error?.message || 'Falha na API.'); e.code = result.error?.code; throw e; }
    return result.data;
  } catch(e) { if(e.name === 'AbortError') throw new Error('Tempo limite de '+timeoutSeconds+' segundos. A operação pode ainda estar em execução no servidor.'); throw e; } finally { clearTimeout(timer); }
}
