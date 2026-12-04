// Cliente de compatibilidade para a interface original.
const IBAV_HOMOLOG_URL='https://script.google.com/macros/s/AKfycbxPTwb82_Y0CUaaJ79XgBNuVk6PJCR8Nh1saZ4GnokYzh3N49GQJdxI0_wiRB9CtGykmQ/exec';
const ibavRpc=(()=>{
 const allowed=new Set(['gerarPreviaMensalIBAV', 'regerarPendentesIBAV', 'validarEdicaoEscalaIBAV', 'gravarPreviaAprovadaIBAV', 'publicarCultoComEscalaIBAV', 'limparEscalasMesIBAV', 'responderMinhaParticipacaoIBAV', 'adicionarMinhaIndisponibilidadeIBAV', 'removerMinhaIndisponibilidadeIBAV', 'solicitarSubstituicaoIBAV', 'responderConviteTrocaIBAV', 'cancelarMinhaTrocaIBAV', 'decidirTrocaIBAV', 'aplicarTrocaAprovadaIBAV', 'designarLiderCultoIBAV', 'gerarPinIntegranteIBAV', 'gerarCultosPadraoMesIBAV', 'cadastrarEventoEspecialIBAV', 'editarCultoEventoIBAV', 'cancelarCultoEventoIBAV', 'reativarCultoEventoIBAV', 'excluirCultoEventoIBAV', 'cancelarCultosRecessoIBAV', 'salvarGestaoMembroIBAV', 'salvarRascunhoSetlistIBAV', 'publicarSetlistPlanejadoIBAV', 'atualizarSetlistPublicadoIBAV', 'liberarMusicasMesIBAV', 'reordenarSetlistCultoIBAV', 'salvarOrdemModoCultoIBAV', 'salvarTomModoCultoIBAV', 'salvarPosPregacaoIBAV', 'sincronizarRepertorioManualIBAV', 'salvarMuralIBAV', 'alterarMuralIBAV', 'marcarNotificacoesIBAV', 'testarNotificacaoIBAV', 'listarRepertorioMembroIBAV', 'buscarMusicaEnsaioIBAV', 'listarMeusSetlistsIBAV', 'listarSetlistsPublicadosMesIBAV', 'obterSetlistCultoIBAV', 'listarModoCultoComOrdemIBAV', 'listarCatalogoPosPregacaoIBAV', 'obterPlanejamentoRevisaoIBAV', 'listarGestaoMembrosIBAV', 'listarAcessosIntegrantesIBAV', 'listarLiderancasAdministracaoIBAV', 'visualizarCultosPadraoIBAV', 'listarGestaoCultosIBAV', 'listarMuralIBAV', 'listarNotificacoesIBAV', 'visualizarEscalaMensalIBAV', 'obterCalendarioEscalasIBAV', 'listarMinhasParticipacoesIBAV', 'listarMinhasIndisponibilidadesIBAV', 'painelTrocasIBAV', 'recuperarEscalasGravadasIBAV', 'obterOpcoesEditorEscalaIBAV', 'revisarPublicacaoCultoIBAV', 'revisarLimpezaMesIBAV']);
 const client=import('./api.js?v=3.0.0');
 async function invoke(name,args){
  const {apiMusic}=await client;
  const call=(action,payload)=>apiMusic(IBAV_HOMOLOG_URL,action,payload);
  switch(name){
   case 'obterClientIdGoogleIBAV':return (await call('auth.config',{})).clientId;
   case 'entrarComponenteIBAV':return call('auth.login',{usuario:args[0],senha:args[1],manterConectado:!!args[2]});
   case 'entrarGoogleIBAV':return call('auth.google',{idToken:args[0]});
   case 'minhaSessaoIBAV':return call('auth.session',{token:args[0]});
   case 'sairIBAV':return call('auth.logout',{token:args[0]});
   case 'trocarSenhaInicialIBAV':return call('auth.changeInitial',{token:args[0],novaSenha:args[1]});
  }
  if(!allowed.has(name))throw Error('Operação indisponível nesta etapa.');
  const [token,...params]=args;
  if(name==='gerarPreviaMensalIBAV'&&params.length===1)params.push([]);
  return call(name,{token,args:params});
 }
 function chain(success,failure){return new Proxy(Object.create(null),{get(_,name){
  if(name==='withSuccessHandler')return f=>chain(f,failure);
  if(name==='withFailureHandler')return f=>chain(success,f);
  if(typeof name!=='string'||name==='then')return undefined;
  return (...args)=>{invoke(name,args).then(v=>{if(success)success(v);},e=>{if(failure)failure(e);else console.error('Falha na operação IBAV:',e.message);});};
 }});}
 return {get run(){return chain(null,null);}};
})();
