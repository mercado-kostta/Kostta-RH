import './style.css';
import './app-extra.css';
import * as nuvem from './nuvem.js';
{
const DOW=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const DOWL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const TURNO={A:'Abertura',I:'Intermediário',F:'Fechamento'};
const ROD={FA:'Feminino A',FB:'Feminino B',MA:'Masculino A',MB:'Masculino B',MC:'Masculino C',ND:'Não trabalha domingo'};
const PAPEL={A:'Abertura',I:'Intermediário',F:'Fechamento'};
const LBL={A:'Abertura',I:'Intermediário',F:'Fechamento',FS:'Folga semanal',FC:'Folga compensatória',FD:'Folga de domingo',FA:'Falta',AT:'Atestado',FE:'Férias',FER:'Feriado com loja fechada (folga)',DES:'Fim da experiência (não renovado)'};
const NA={A:'na abertura',I:'no intermediário',F:'no fechamento'};const NA0={...NA};
// Nas folhas para a loja e no celular, a saída da experiência não aparece: vira um traço
const LBLP=c=>c==='DES'?'—':LBL[c];
const WORK=new Set(['A','I','F']);
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const br=s=>{const d=typeof s==='string'?parse(s):s;return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()};
const brs=d=>pad(d.getDate())+'/'+pad(d.getMonth()+1);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtH=h=>{if(!h)return '';const p=h.split('-');return p.length===4?`${p[0]} às ${p[1]} / ${p[2]} às ${p[3]}`:p.join(' às ')};
const span=h=>{if(!h)return '';const p=h.split('-');return p[0]+'–'+p[p.length-1]};
const HRE=/^\d{2}:\d{2}(-\d{2}:\d{2}){1,3}$/;
const now=new Date();const TODAY=new Date(now.getFullYear(),now.getMonth(),now.getDate());const TK=key(TODAY);
const uid=()=>Math.random().toString(36).slice(2,9);
const stamp=()=>{const d=new Date();return br(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};

/* ---------- dados de exemplo ---------- */
function seedExp(S){
  const set=(id,adm,d30,d60,d90,hist)=>{const f=S.func.find(x=>x.id===id);if(f){f.adm=adm;f.exp={d30,d60,d90,hist:hist||[]}}};
  set('l3f4','2026-11-22','pendente','pendente','pendente');set('l3f13','2026-09-22','renovado','renovado','pendente',[{p:30,dec:'renovado',t:'2026-10-18',u:'Fábio'},{p:60,dec:'renovado',t:'2026-11-17',u:'Fábio'}]);set('l3f9','2026-10-24','renovado','pendente','pendente',[{p:30,dec:'renovado',t:'2026-11-19',u:'Fábio'}]);
  set('l3f5','2026-08-03','renovado','renovado','efetivado',[{p:30,dec:'renovado',t:'2026-08-28',u:'Fábio'},{p:60,dec:'renovado',t:'2026-09-28',u:'Fábio'},{p:90,dec:'efetivado',t:'2026-10-27',u:'Fábio'}]);
  set('d2','2026-08-24','renovado','renovado','nao',[{p:30,dec:'renovado',t:'2026-09-19',u:'Fábio'},{p:60,dec:'renovado',t:'2026-10-19',u:'Fábio'},{p:90,dec:'nao',t:'2026-11-17',u:'Fábio'}]);
}
function seedCand(){
  const c=(nome,setorId,turno,etapa,origem,dom,ent,criado)=>({id:uid(),nome,tel:'',lojaId:'l3',setorId,turno,etapa,origem,dom,obs:'',criado,ent});
  return [
    c('PAULO HENRIQUE LIMA','l3s1','A','Entrevista gestor','Indicação',true,[{data:'2026-11-28',tipo:'Entrevista RH',quem:'Fábio',nota:4,parecer:'Dois anos em açougue de supermercado. Disponível para abertura e domingos.',res:'Segue para o gestor'}],'2026-11-25'),
    c('JOANA PEREIRA','l3s2','F','Aprovado','Site de vagas',true,[{data:'2026-11-24',tipo:'Entrevista RH',quem:'Fábio',nota:4,parecer:'Experiência como operadora de caixa. Mora perto da loja.',res:'Segue para o gestor'},{data:'2026-11-27',tipo:'Entrevista gestor',quem:'Gerência Loja 03',nota:5,parecer:'Boa postura com cliente, aceita fechamento.',res:'Aprovada'}],'2026-11-20'),
    c('BEATRIZ ALVES','l3s0','I','Entrevista RH','Currículo na loja',false,[{data:'2026-12-08',tipo:'Entrevista RH',quem:'Fábio',nota:0,parecer:'',res:'Agendada'}],'2026-12-02'),
    {...c('RENATA SOUZA','l3s2','A','Em teste','Indicação',true,[{data:'2026-12-04',tipo:'Entrevista gestor',quem:'Gerência Loja 03',nota:4,parecer:'',res:'Aprovado'}],'2026-12-01'),teste:{ini:'2026-12-07'}},
    {...c('MARCOS VINICIUS DIAS','l3s0','F','Exame ASO','Site de vagas',true,[{data:'2026-12-01',tipo:'Entrevista gestor',quem:'Gerência Loja 03',nota:5,parecer:'',res:'Aprovado'}],'2026-11-27'),teste:{ini:'2026-12-03',res:'apto',em:'2026-12-08',obs:''},aso:{ag:'2026-12-11'}},
    c('LUCAS MOREIRA','l3s3','A','Triagem','Site de vagas',true,[],'2026-12-03'),
    c('CARLOS EDUARDO NUNES','l3s2','A','Reprovado','Indicação',false,[{data:'2026-11-18',tipo:'Entrevista RH',quem:'Fábio',nota:2,parecer:'Sem disponibilidade aos domingos.',res:'Reprovado'}],'2026-11-14')];
}
function seed(){
  const P={A:{sem:'07:00-11:30-13:00-16:54',dom:'07:00-11:00-12:30-17:54'},I:{sem:'09:00-13:00-14:30-18:54',dom:'08:15-12:30-14:00-18:09'},F:{sem:'11:15-14:30-16:00-21:09',dom:'08:15-14:00-15:30-18:09'}};
  const C={A:{sem:'07:50-12:00-13:30-17:44',dom:'07:50-12:00-13:30-17:44'},I:{sem:'09:00-13:00-14:30-18:54',dom:'09:00-13:00-14:30-18:54'},F:{sem:'11:15-14:30-16:00-21:09',dom:'11:15-14:30-16:00-21:09'}};
  const R={A:{sem:'07:50-12:00-13:30-17:44',dom:'07:50-12:00-13:30-17:44'},I:{sem:'',dom:''},F:{sem:'',dom:''}};
  const tpl=[
    {n:'PADARIA',q:6,h:P,min:{sem:{A:2,I:0,F:2},dom:{A:1,I:0,F:2}},prio:'F'},
    {n:'AÇOUGUE',q:4,h:P,min:{sem:{A:2,I:0,F:2},dom:{A:1,I:1,F:1}},prio:'F'},
    {n:'CAIXA',q:4,h:C,min:{sem:{A:1,I:0,F:2},dom:{A:1,I:0,F:2}},prio:'A'},
    {n:'REPOSIÇÃO',q:1,h:R,min:{sem:{A:1,I:0,F:0},dom:{A:0,I:0,F:0}},prio:'A'}];
  // nome, setor, folga semanal, compensatória (1=seg..6=sáb), rodízio, turno semana, turno domingo, prioridade interm.
  const ppl=[['DENISE',0,3,5,'FA','A','A'],['VERIDIANA',0,2,4,'FB','A','A'],['ALINE',0,2,4,'FA','I','F',1],['FLAVIA',0,3,5,'FB','I','F',2],['FUN5',0,4,1,'FA','F','F'],['FUN6',0,5,1,'FB','F','F'],
    ['FABRICIO',1,2,4,'MA','A','A'],['RAMON',1,1,3,'MB','F','I'],['RENAN',1,3,5,'MC','A','F'],['RICARDO',1,4,6,'MC','F','F'],
    ['CAROLINE',2,4,1,'FA','A','A'],['GABRIELA',2,3,5,'FB','I','I',1],['FUNC3',2,2,5,'FA','I','I',2],['FUNC4',2,3,1,'FB','F','F'],['VALDIR',3,1,3,'MA','A','A']];
  const nomes={l1:['ROSANGELA','PATRICIA','CAMILA','JESSICA','LUCIANA','TATIANE','ANDERSON','MARCELO','DIEGO','EDSON','SIMONE','BRUNA','KARINA','DANIELA','CLAUDIO'],
    l7:['ELAINE','SANDRA','MICHELE','FERNANDA','PRISCILA','ADRIANA','LEANDRO','RODRIGO','THIAGO','WAGNER','LETICIA','VANESSA','MONICA','RAQUEL','JOSE CARLOS']};
  const S={lojas:[{id:'l1',nome:'Loja 01',cidade:'Exemplo',cod:'01'},{id:'l3',nome:'Loja 03',cidade:'Dados da planilha',cod:'03'},{id:'l7',nome:'Loja 07',cidade:'Exemplo',cod:'07'}],
    setores:[],func:[],occ:{},ref:'2026-12-06',hist:[],
    fer:[{id:uid(),data:'2026-12-24',nome:'Véspera de Natal',tipo:'Data especial',lojas:'all',fechada:false,hor:{A:'',I:'09:00-13:00-14:00-17:00',F:'11:15-14:30-15:30-19:00'},obs:'Loja fecha às 19h'},
      {id:uid(),data:'2026-12-25',nome:'Natal',tipo:'Nacional',lojas:'all',fechada:true,hor:{A:'',I:'',F:''},obs:''},
      {id:uid(),data:'2026-12-31',nome:'Véspera de Ano-Novo',tipo:'Data especial',lojas:'all',fechada:false,hor:{A:'',I:'09:00-13:00-14:00-17:00',F:'11:15-14:30-15:30-19:00'},obs:'Loja fecha às 19h'},
      {id:uid(),data:'2027-01-01',nome:'Confraternização Universal',tipo:'Nacional',lojas:'all',fechada:false,hor:{A:'08:00-12:00-13:00-15:00',I:'',F:'10:00-13:00-14:00-17:00'},obs:'Abre das 8h às 17h'}]};
  for(const l of S.lojas){
    const ids=tpl.map((t,i)=>{const id=l.id+'s'+i;S.setores.push({id,lojaId:l.id,nome:t.n,quadro:t.q+(l.id==='l7'&&i===2?1:0),h:JSON.parse(JSON.stringify(t.h)),min:JSON.parse(JSON.stringify(t.min)),prio:t.prio});return id});
    ppl.forEach((p,i)=>S.func.push({id:l.id+'f'+i,lojaId:l.id,nome:l.id==='l3'?p[0]:nomes[l.id][i],mat:String(l.cod)+pad(i+11)+'0',setorId:ids[p[1]],fs:p[2],fc:p[3],rod:p[4],tSem:p[5],tDom:p[6],pri:p[7]||null,adm:'2024-0'+(1+i%9)+'-1'+(i%9),status:'ativo'}));
  }
  S.func.push({id:'d1',lojaId:'l3',nome:'MARCOS VIEIRA',mat:'031940',setorId:'l3s1',fs:2,fc:4,rod:'MB',tSem:'A',tDom:'A',pri:null,adm:'2023-03-01',status:'desligado',desl:{data:'2026-10-15',motivo:'Pedido de demissão'}});
  S.func.push({id:'d2',lojaId:'l3',nome:'JULIANA ROCHA',mat:'031950',setorId:'l3s2',fs:3,fc:5,rod:'FA',tSem:'F',tDom:'F',pri:null,adm:'2026-08-24',status:'desligado',desl:{data:'2026-11-21',motivo:'Término do contrato de experiência'}});
  S.occ['l3f0|2026-12-10']='AT';S.occ['l3f10|2026-12-17']='FA';
  S.hist=[{t:'04/12/2026 09:12',u:'Fábio',m:'Cadastrou o feriado Confraternização Universal (01/01/2027)'},{t:'03/12/2026 17:40',u:'Fábio',m:'Lançou falta de CAROLINE em 17/12/2026'},{t:'03/12/2026 16:05',u:'Fábio',m:'Lançou atestado de DENISE em 10/12/2026'},{t:'02/12/2026 11:30',u:'Fábio',m:'Importou setores e funcionários da planilha da Loja 03'}];
  S.loja='l3';seedExp(S);S.cand=seedCand();
  return S;
}
let S;const NV=await nuvem.iniciar(()=>seed());let NV_US=null;
if(NV)S=NV.S;
else{try{S=JSON.parse(localStorage.getItem('kostta-rh-v1')||localStorage.getItem('kostta-escala-v1'))}catch(e){S=null}
if(!S||!S.lojas)S=seed();}
/* permissões de cada perfil: a Gerência de RH (rh) pode tudo e é a única que altera esta tabela */
const PERMS=[
 ['Escala','painel','Ver o Painel e a Escala do mês','pc',['dir','ger']],
 ['Escala','escala_aj','Ajustar a escala: falta, atestado, férias, troca, horário especial e sugestões de cobertura','pc',[]],
 ['Escala','imprimir','Visualizar impressão e salvar a escala em PDF','pc',['dir','ger']],
 ['Escala','finalizar','Finalizar o mês e publicar a escala no celular','pc',[]],
 ['Escala','rel','Ver o relatório de remanejamento e enviar pelo WhatsApp','pc',['dir','ger']],
 ['Cadastros','cad_ver','Ver os cadastros: lojas, setores, horários, colaboradores, organograma e calendário','pc',['dir','ger']],
 ['Cadastros','cad_ed','Alterar os cadastros da loja: setores, colaboradores e organograma','pc',[]],
 ['Candidatos','cand_ver','Ver candidatos e entrevistas','pc',['dir','ger']],
 ['Candidatos','cand_ed','Cadastrar candidatos e registrar entrevistas','pc',[]],
 ['Avisos','exp','Ver e decidir os avisos de experiência (5 dias antes de cada período de 30, 60 e 90 dias)','pc',[]],
 ['Avisos','exp_rel','Ver o relatório de experiência','pc',['dir']],
 ['Horas extras','hx','Lançar horas extras, ver o salário base e gerar recibos','pc',[]],
 ['Horas extras','hx_rel','Ver o relatório de horas pagas','pc',['dir']],
 ['Advertências','adv_ver','Ver as advertências e o histórico dos colaboradores','pc',['dir','ger']],
 ['Divergências','div_ver','Ver as divergências sinalizadas','pc',['dir','ger']],
 ['Divergências','div_res','Responder e resolver divergências','pc',[]],
 ['Celular','cel_div','Sinalizar divergência na escala pelo celular','cel',['enc','col']]];
const PNIV={pc:['dir','ger'],cel:['enc','col']};
const PDEP={escala_aj:'painel',imprimir:'painel',finalizar:'painel',rel:'painel',exp:'painel',cad_ed:'cad_ver',cand_ed:'cand_ver',div_res:'div_ver'};
const permNorm=x=>{const o={};for(const n of ['dir','ger','enc','col']){const v=(x&&x[n])||{};o[n]={};for(const [,k,,tp,def] of PERMS)if(PNIV[tp].includes(n))o[n][k]=typeof v[k]==='boolean'?v[k]:def.includes(n)}return o};
const norm=()=>{S.perm=permNorm(S.perm);if(!S.cand){S.cand=seedCand();seedExp(S)}S.contatos=S.contatos||{dir:{nome:'Diretoria',zap:''}};S.contatos.rh=S.contatos.rh||{nome:'RH Kostta',zap:''};S.div=S.div||[];S.lojas.forEach(l=>{l.ger=l.ger||{nome:'Gerência '+l.nome,zap:''}});S.he=S.he||{};S.hx=S.hx||[];S.dg=S.dg||[];S.adv=S.adv||[];S.advMot=S.advMot||['Atrasos injustificados'];S.hdia=S.hdia||{};S.aj=S.aj||{};S.ajustes=S.ajustes||[];S.versoes=S.versoes||[];migrarHorarios();if(!S.org){S.org=[];S.lojas.forEach(l=>orgPadrao(l.id))}if(!S.evSeed){S.evSeed=1;if(S.lojas.some(l=>l.id==='l3'))S.fer.push({id:uid(),data:'2026-12-14',nome:'Inventário anual',tipo:'Evento da loja',lojas:'l3',fechada:false,hor:{A:'',I:'',F:''},obs:'Contagem após o fechamento; reforço no fechamento'})}S.usuarios=(S.usuarios||[]).map(u=>u.nivel==='op'?{...u,nivel:'ger'}:u);if(S.perm)delete S.perm.op;if(!S.usuarios.length)S.usuarios=[{id:'u1',nome:'Fábio',email:'rh@kostta.example',nivel:'rh',lojas:'all'},{id:'u2',nome:'Diretoria Kostta',email:'diretoria@kostta.example',nivel:'dir',lojas:'all'},...S.lojas.map((l,i)=>({id:'u'+(3+i),nome:'Gerência '+l.nome,email:'gerencia'+(l.cod||i)+'@kostta.example',nivel:'ger',lojas:l.id}))];expMigrar()};norm();
let VER=0;
const UI={ori:(()=>{try{return localStorage.getItem('kostta-rh-ori')||'auto'}catch(e){return 'auto'}})(),lay:(()=>{try{return localStorage.getItem('kostta-rh-lay')||'folha'}catch(e){return 'folha'}})(),modo:'setor',colab:'',perfil:'editor',mes:new Date(TODAY.getFullYear(),TODAY.getMonth(),1),setor:'',dia:TK,busca:'',fsetor:''};
function TUR(id){return (S.turnos||[]).find(t=>t.id===id)}
function syncTurnos(){S.turnos=S.turnos||[];for(const t of ['A','I','F']){if(!S.turnos.some(x=>x.id==='t'+t))S.turnos.unshift({id:'t'+t,nome:PAPEL[t],sigla:t,papel:t,base:true});const b=TUR('t'+t);TURNO[t]=b.nome;LBL[t]=b.nome;NA[t]=b.nome===PAPEL[t]?NA0[t]:'no turno '+b.nome}
  S.turnos.sort((a,b)=>'AIF'.indexOf(a.papel)-'AIF'.indexOf(b.papel)||(b.base?1:0)-(a.base?1:0));
  for(const h of S.horarios||[]){if(!h.turnoId||!TUR(h.turnoId))h.turnoId='t'+h.turno;h.turno=TUR(h.turnoId).papel}}
const turNome=h=>h&&TUR(h.turnoId)?TUR(h.turnoId).nome:'';
const turOpts=()=>S.turnos.map(t=>[t.id,t.nome+(t.base?'':' (conta como '+PAPEL[t.papel].toLowerCase()+')')]);
function HOR(id){return S.horarios.find(h=>h.id===id)}
function horL(){return S.horarios.slice().sort((a,b)=>S.turnos.findIndex(t=>t.id===a.turnoId)-S.turnos.findIndex(t=>t.id===b.turnoId)||(a.sem<b.sem?-1:1))}
function ini(h){return (h||'').split('-')[0]||''}
function syncH(){for(const st of S.setores){st.hor=st.hor||{A:'',I:'',F:''};st.h={};for(const t of ['A','I','F']){const H=HOR(st.hor[t]);st.h[t]=H?{sem:H.sem,dom:H.dom}:{sem:'',dom:''}}}}
function migrarHorarios(){
  S.horarios=S.horarios||[];syncTurnos();
  for(const st of S.setores){if(st.hor)continue;st.hor={A:'',I:'',F:''};
    for(const t of ['A','I','F']){const h=st.h&&st.h[t];if(!h||!(h.sem||h.dom))continue;
      let H=S.horarios.find(x=>x.turno===t&&x.sem===h.sem&&x.dom===h.dom);
      if(!H){let nome=TURNO[t]+' '+ini(h.sem||h.dom)+(h.dom&&h.sem&&ini(h.dom)!==ini(h.sem)?' · dom. '+ini(h.dom):'');const n0=nome;let k=2;while(S.horarios.some(x=>x.nome===nome))nome=n0+' ('+(k++)+')';H={id:uid(),nome,turno:t,turnoId:'t'+t,sem:h.sem,dom:h.dom};S.horarios.push(H)}
      st.hor[t]=H.id}}
  for(const f of S.func){const st=S.setores.find(x=>x.id===f.setorId);if(!st)continue;if(f.hSem===undefined)f.hSem=st.hor[f.tSem]||'';if(f.hDom===undefined)f.hDom=st.hor[f.tDom]||''}
  horRede();syncH();
}
// Um quadro só para a rede: horários iguais de lojas diferentes viram um; o nome repetido ganha o nome da loja.
function horRede(){
  const mp={},ks={},fica=[];
  for(const h of S.horarios){const k=[h.turnoId,h.sem,h.semDom?'':h.dom||'',h.semDom?1:0].join('|');if(ks[k]){mp[h.id]=ks[k].id;continue}ks[k]=h;fica.push(h)}
  for(const h of fica){if(fica.some(x=>x!==h&&x.nome===h.nome)&&h.lojaId){const L=S.lojas.find(l=>l.id===h.lojaId);if(L)h.nome+=' ('+L.nome+')'}delete h.lojaId}
  S.horarios=fica;if(!Object.keys(mp).length)return;
  const m=id=>mp[id]||id;
  for(const st of S.setores)if(st.hor)for(const t in st.hor)st.hor[t]=m(st.hor[t]);
  for(const f of S.func){f.hSem=m(f.hSem);f.hDom=m(f.hDom)}
  for(const k in S.hdia||{})if(typeof S.hdia[k]==='string')S.hdia[k]=m(S.hdia[k]);
}
const horaF=(f,s,t,d,fe)=>{const sun=d.getDay()===0,H=HOR(sun?f.hDom:f.hSem);if(fe&&fe.hor&&fe.hor[t])return fe.hor[t];if(H&&H.turno===t)return (sun?H.dom:H.sem)||H.sem;return hora(s,t,d,fe)};
const MQ=matchMedia('(max-width:760px)');
const NIVP={editor:'rh',diretoria:'dir',gerente:'ger'};
const pode=k=>UI.perfil==='editor'||(k!=='tudo'&&!!((S.perm||{})[NIVP[UI.perfil]]||{})[k]);
const isRO=()=>MQ.matches||!pode('escala_aj');
/* ação -> permissão que ela exige (o que não está aqui é só da Gerência de RH) */
const ACT_P={cell:'escala_aj',gap:'escala_aj',apsug:'escala_aj',todas:'escala_aj',desfazer:'escala_aj',desfazertudo:'escala_aj',voltar:'escala_aj',descartar:'escala_aj',salvar:'escala_aj',quadro:'escala_aj',apfix:'escala_aj',
  finalizar:'finalizar',publicar:'finalizar',verimp:'imprimir',zaprel:'rel',expdec:'exp',expdlg:'exp',divres:'div_res',hxlancar:'hx',hxdel:'hx',hxrec:'hx',recprint:'hx',dglanc:'hx',dgdel:'hx',dgrec:'hx',
  advgerar:'tudo',advanx:'tudo',advdel:'tudo',advmotdel:'tudo',
  cand:'cand_ed',addent:'cand_ed',cteste:'cand_ed',capto:'cand_ed',cnapto:'cand_ed',casoag:'cand_ed',casolib:'cand_ed',casodes:'cand_ed',admitir:'cad_ed',func:'cad_ed',desl:'cad_ed',reat:'cad_ed',setor:'cad_ed',org:'cad_ed',delorg:'cad_ed',orgpadrao:'cad_ed'};
const ROUTE_P={painel:'painel',escala:'painel',entrega:'imprimir',relatorio:'rel',divergencias:'div_ver',experiencia:'exp_rel',horasextras:'hx',horaspagas:'hx_rel',advertencias:'adv_ver',candidatos:'cand_ver',funcionarios:'cad_ver',quarentena:'cad_ver',lojas:'cad_ver',setores:'cad_ver',horarios:'cad_ver',organograma:'cad_ver',feriados:'cad_ver',perfis:'tudo',backup:'tudo'};
const rOk=r=>pode(ROUTE_P[r]||'tudo');
let DP='tudo'; // permissão do diálogo aberto (vale para o botão Salvar dele)
const permDe=el=>el.dataset.edit||el.dataset.p||ACT_P[el.dataset.act]||'tudo';
const permUI=root=>{root.querySelectorAll('[data-edit],[data-p]').forEach(el=>el.classList.toggle('np',(el.hasAttribute('data-edit')&&MQ.matches)||!pode(permDe(el))));
  if(root===dlg)dlg.querySelectorAll('[data-act="ok"]').forEach(b=>b.classList.toggle('np',MQ.matches||!pode(DP)))};
const PERF={editor:{nome:'Gerente de RH',msg:'Gerente de RH: acesso total, inclusive às permissões dos outros perfis.'},diretoria:{nome:'Diretoria',msg:'Diretoria: vê todas as lojas e faz o que a tabela de Perfis libera.'},gerente:{nome:'Gerente de loja',msg:'Gerente da Loja 03: vê só a própria loja e faz o que a tabela de Perfis libera.'}};
const persist=()=>{try{localStorage.setItem('kostta-rh-v1',JSON.stringify(S))}catch(e){}if(NV){NV_US=S.usuarios;nuvem.salvar(S)}};
const nvUsuarios=()=>{if(NV&&NV_US)S.usuarios=NV_US.slice()};
if(NV){NV_US=S.usuarios;UI.perfil=NV.perfil;nuvem.quandoMudarDiv(()=>render());
  nuvem.quandoMudarFora(x=>{const l=S.loja;S=x;S.loja=l;norm();NV_US=S.usuarios;try{localStorage.setItem('kostta-rh-v1',JSON.stringify(S))}catch(e){}VER++;render()})}
let UNDO=[],SNAP=null,DIRTY=0;
const save=()=>{VER++;if(!DIRTY)persist()};
const foto=()=>JSON.stringify({occ:S.occ,he:S.he,aj:S.aj,ajustes:S.ajustes,hist:S.hist,func:S.func,versoes:S.versoes});
const antes=()=>{const x=foto();if(!DIRTY)SNAP=x;UNDO.push(x);DIRTY++};
const restaurar=x=>{Object.assign(S,JSON.parse(x));VER++};
const QUEM=()=>(NV&&(NV.acesso.nome||NV.acesso.email))||'Fábio';
let LJH=''; // loja do registro quando a ação é de um colaborador e a tela está sem loja escolhida
const hE=m=>({t:stamp(),u:QUEM(),m,...(UI.perfil==='editor'?{}:{lojaId:LJH||S.loja||(visLojas()[0]||{}).id})});
const log=m=>{S.hist.unshift(hE(m));save()};

/* ---------- regras ---------- */
const ordLojas=a=>a.slice().sort((x,y)=>(x.nome||'').localeCompare(y.nome||'','pt-BR',{numeric:true,sensitivity:'base'}));
const visLojas=()=>{if(UI.perfil!=='gerente')return ordLojas(S.lojas);const v=NV?S.lojas.slice():S.lojas.filter(l=>l.id==='l3');return ordLojas(v.length?v:S.lojas.slice(0,1))};
const loja=()=>S.lojas.find(l=>l.id===S.loja)||S.lojas[0];
const lojaDe=f=>S.lojas.find(l=>l.id===f.lojaId)||loja();
// Nome nas escalas e listas: só o primeiro; se outra pessoa ativa da mesma loja tem o mesmo primeiro nome, primeiro e último.
// Se ainda assim ficar igual, o nome inteiro (e a matrícula, se até ele se repetir), para ninguém ser confundido.
const semAc=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
let NC={ver:-1,src:null,n:0,m:null};
function nomeC(f){
  if(NC.ver!==VER||NC.src!==S.func||NC.n!==S.func.length){
    const pt=x=>(x.nome||'').trim().split(/\s+/),pu=x=>{const p=pt(x);return p.length>1?p[0]+' '+p[p.length-1]:p[0]},m=new Map(),por={};
    S.func.forEach(x=>{if(x.status==='ativo')(por[x.lojaId]=por[x.lojaId]||[]).push(x)});
    S.func.forEach(x=>{const o=(por[x.lojaId]||[]).filter(y=>y!==x),ig=g=>o.some(y=>semAc(g(y))===semAc(g(x))),tudo=y=>pt(y).join(' ');
      m.set(x.id,!ig(y=>pt(y)[0])?pt(x)[0]:!ig(pu)?pu(x):tudo(x)+(ig(tudo)&&x.mat?' ('+x.mat+')':''))});
    NC={ver:VER,src:S.func,n:S.func.length,m}}
  return NC.m.get(f.id)||f.nome}
// Palavra comprida ganha pontos de quebra por sílaba (hífen invisível): só aparecem quando a coluna é estreita
const sil=(x,n=10)=>String(x??'').replace(/\S+/g,w=>w.length<n?w:w.replace(/([aeiouáéíóúâêôãõà])(?=[bcdfgjklmnpqrstvxzç][aeiouáéíóúâêôãõà])/gi,(m,a,i)=>i>0&&i<w.length-3?a+'\u00AD':a));
const lojaNome=id=>(S.lojas.find(l=>l.id===id)||{nome:''}).nome;
// Lojas da tela: a escolhida ou, sem escolha, todas as que a pessoa vê
const naTela=id=>S.loja?id===S.loja:visLojas().some(l=>l.id===id);
const setoresL=()=>S.setores.filter(s=>s.lojaId===S.loja);
const setor=id=>S.setores.find(s=>s.id===id);
const ativos=sid=>S.func.filter(f=>f.setorId===sid&&f.status==='ativo');
const ferOf=(k,lj=S.loja)=>S.fer.find(x=>x.data===k&&x.tipo!=='Evento da loja'&&(x.lojas==='all'||x.lojas===lj));
const TS=s=>['A','I','F'].filter(t=>s.h[t]&&(s.h[t].sem||s.h[t].dom));
const semDomF=f=>{const H=HOR(f.hSem);return !!(H&&H.semDom)};
function worksSun(f,sun){
  if(f.rod==='ND'||semDomF(f))return false;
  const k=Math.round((sun-parse(S.ref))/864e5/7);
  const m2=((k%2)+2)%2,m3=((k%3)+3)%3;
  return {FA:m2===0,FB:m2===1,MA:m3!==2,MB:m3!==1,MC:m3!==0}[f.rod];
}
// Experiência em três períodos: 30, 60 e 90 dias desde a admissão. Em cada um: renovar (no de 90, efetivar) ou não renovar.
const EXP_P=[30,60,90];
const expVenc=(f,p)=>addD(parse(f.adm),p-1);
function expInfo(f){
  if(!f.exp||!f.adm||f.exp.d90==='efetivado')return null;
  const e=f.exp,V={};EXP_P.forEach(p=>V[p]=expVenc(f,p));
  for(const p of EXP_P){const v=e['d'+p];if(v==='nao')return {etapa:p,venc:V[p],dec:'nao',V,dias:Math.round((V[p]-TODAY)/864e5)};if(v!=='renovado')return {etapa:p,venc:V[p],dec:'pendente',V,dias:Math.round((V[p]-TODAY)/864e5)}}
  return null;
}
// Cópias antigas tinham só 30 e 90 dias: quem já tinha passado do de 30 fica com o de 60 renovado.
function expMigrar(){for(const f of S.func){if(!f.adm)continue;const vc=p=>addD(parse(f.adm),p-1);
    // admitido há menos de 90 dias sem dados de experiência: entra em experiência
    if(!f.exp){if(f.status==='ativo'&&TODAY<=vc(90))f.exp={d30:'pendente',d60:'pendente',d90:'pendente',hist:[]};continue}
    const e=f.exp;if(!('d60' in e))e.d60=e.d30==='renovado'&&(e.d90!=='pendente'||TODAY>vc(59))?'renovado':'pendente';if(e.d30==='nao')e.d60=e.d60==='renovado'?'pendente':e.d60;e.hist=e.hist||[];
    // Decisão que ninguém tomou (padrão do cadastro) em período que ainda está longe de vencer volta para pendente
    let ab=false;for(const p of [30,60,90]){const k='d'+p;if(ab){if(e[k]!=='pendente')e[k]='pendente';continue}
      if(e[k]!=='pendente'&&!e.hist.some(h=>h.p===p)&&vc(p)>addD(TODAY,15)){e[k]='pendente';ab=true}else if(e[k]==='pendente'||e[k]==='nao')ab=true}}}
const expAcao=p=>p===90?'Efetivar':'Renovar';
const expDecTxt=p=>p===30?'renovar até 60 dias ou encerrar':p===60?'renovar até 90 dias ou encerrar':'efetivar ou encerrar';
// Saída da experiência: efetivado, não renovado ou desligado durante o período (para o relatório).
function expSaida(f){if(!f.exp||!f.adm)return null;const e=f.exp;
  const d=f.status==='desligado'&&f.desl&&f.desl.data?parse(f.desl.data):null;
  for(const p of EXP_P){const v=e['d'+p],V=expVenc(f,p);if(d&&d<=V&&v!=='renovado'&&v!=='efetivado')return {d,tipo:'desl',txt:'Desligado: '+(f.desl.motivo||'sem motivo')};
    if(v==='nao')return {d:d&&d<V?d:V,tipo:'nao',txt:'Não renovado no período de '+p+' dias'};if(v==='efetivado')return {d:V,tipo:'efet',txt:'Efetivado'};if(v!=='renovado')return d?{d,tipo:'desl',txt:'Desligado: '+(f.desl.motivo||'sem motivo')}:null}
  return null}
function base(f,d){
  const w=d.getDay();
  if(w===0)return worksSun(f,d)?f.tDom:'FD';
  if(w===f.fs)return 'FS';
  if(w===f.fc&&worksSun(f,addD(d,7-w)))return 'FC';
  return f.tSem;
}
function hora(s,t,d,fe){const sun=d.getDay()===0;return (fe&&fe.hor&&fe.hor[t])||s.h[t][sun?'dom':'sem']||s.h[t].sem}
// Horário especial do dia: um horário do Quadro (id) ou digitado no próprio dia ({turno,h})
const hdOf=v=>{if(!v)return null;if(typeof v==='object')return {turno:v.turno,sem:v.h,dom:v.h,nome:'horário do dia',sigla:v.sigla||'ESP'};const H=HOR(v);return H&&{...H,sigla:(TUR(H.turnoId)||{}).sigla||H.turno}};
// Descanso entre jornadas (regra das 11h): fim de uma jornada até o início da seguinte, em minutos
const descanso=(h1,h2)=>{if(!h1||!h2)return Infinity;const a=h1.split('-'),b=h2.split('-');return 1440-hm(a[a.length-1])+hm(b[0])};
// Horário que a pessoa tem no dia pela regra e pelos lançamentos, antes do remanejamento automático
function plano(f,s,d){const k=key(d),fe=ferOf(k,s.lojaId),ex=expInfo(f);if(ex&&d>ex.venc&&ex.dec==='nao')return '';if(fe&&fe.fechada)return '';
  let code=S.occ[f.id+'|'+k]||base(f,d);if(!WORK.has(code))return '';const HD=hdOf((S.hdia||{})[f.id+'|'+k]);if(HD)code=HD.turno;let h=HD?((d.getDay()===0?HD.dom:HD.sem)||HD.sem):horaF(f,s,code,d,fe);const he=S.he[f.id+'|'+k];
  if(he&&h&&he.t!==code){const p=h.split('-');if(he.ini)p[0]=he.ini;if(he.fim)p[p.length-1]=he.fim;h=p.join('-')}return h}
function day(s,d,nivel=0){
  const k=key(d),sun=d.getDay()===0,fe=ferOf(k,s.lojaId),fs=ativos(s.id);
  const mins=fe&&fe.fechada?{A:0,I:0,F:0}:s.min[sun?'dom':'sem'];
  const cells={},cnt={A:0,I:0,F:0};
  for(const f of fs){
    const o=S.occ[f.id+'|'+k];let code,manual=false;
    const ex=expInfo(f),pos=ex&&d>ex.venc;
    if(pos&&ex.dec==='nao')code='DES';else if(fe&&fe.fechada)code='FER';else if(o){code=o;manual=true}else code=base(f,d);
    const HD=WORK.has(code)&&S.hdia&&hdOf(S.hdia[f.id+'|'+k]);if(HD){code=HD.turno;manual=true}
    cells[f.id]={code,manual,hd:HD||null};if(pos&&ex.dec==='pendente'&&WORK.has(code))cells[f.id].risk=ex;if(WORK.has(code))cnt[code]++;
    const he=S.he[f.id+'|'+k];if(he&&WORK.has(code)&&he.t!==code){cells[f.id].he=he;cnt[he.t]++}
  }
  const order=['A','F'].filter(t=>cnt[t]<(mins[t]||0)).sort((a,b)=>(b===s.prio)-(a===s.prio));
  const avail=fs.filter(f=>cells[f.id].code==='I'&&!cells[f.id].manual&&!cells[f.id].he).sort((a,b)=>(a.pri||9)-(b.pri||9));
  const moves=[],bloq=[];
  for(const t of order){
    while(cnt[t]<mins[t]){
      const pref=t==='A'?1:2,ok=avail,i=ok.findIndex(f=>f.pri===pref),f=ok[i>=0?i:0];
      if(!f)break;avail.splice(avail.indexOf(f),1);
      const c=cells[f.id];c.code=t;c.moved=true;cnt.I--;cnt[t]++;
      const ausF=fs.filter(x=>x!==f&&(sun?x.tDom:x.tSem)===t&&!WORK.has(cells[x.id].code));
      const aus=ausF.map(x=>nomeC(x)+' ('+LBL[cells[x.id].code].toLowerCase()+')');
      const cat=ausF.some(x=>['FA','AT','FE'].includes(cells[x.id].code))?'aus':ausF.length?'folga':'quadro';
      c.motivo=`${nomeC(f)} vai do Intermediário para ${TURNO[t]}`+(aus.length?`, cobrindo ${aus.join(' e ')}`:'')+(f.pri===pref?'.':`. O intermediário ${pref} não estava disponível.`);
      moves.push({f,t,txt:c.motivo,cat});
    }
  }
  for(const f of fs){const c=cells[f.id];c.hor=WORK.has(c.code)?(c.hd&&!c.moved?((sun?c.hd.dom:c.hd.sem)||c.hd.sem):horaF(f,s,c.code,d,fe)):'';if(c.he&&c.hor){const p=c.hor.split('-');if(c.he.ini)p[0]=c.he.ini;if(c.he.fim)p[p.length-1]=c.he.fim;c.hor=p.join('-')}}
  const cov={};for(const t of TS(s))cov[t]=[cnt[t],mins[t]||0,fs.filter(f=>cells[f.id].risk&&cells[f.id].code===t).length];
  return {k,d,sun,fe,cells,cov,moves,bloq};
}
const monthDays=m=>{const a=[];for(let d=new Date(m);d.getMonth()===m.getMonth();d=addD(d,1))a.push(d);return a};
function monthStats(m,ds){
  let gaps=0,moves=0;const ev=[];
  for(const s of setoresL())for(const d of (ds||monthDays(m))){
    const r=day(s,d);moves+=r.moves.length;
    r.moves.forEach(x=>ev.push({d,s,kind:'mv',txt:x.txt,cat:x.cat,f:x.f,t:x.t}));
    for(const t in r.cov){const [n,mi]=r.cov[t];if(n<mi){gaps++;const bl=[...new Map(r.bloq.filter(b=>b.t===t).map(b=>[b.f.id,b])).values()];ev.push({d,s,kind:'gap',t,n,mi,txt:`${TURNO[t]} com ${n} de ${mi}, sem quem cubra.`+(bl.length?` ${bl.map(b=>`${nomeC(b.f)}: só ${fmtMin(b.m)} de descanso`).join('; ')}.`:'')})}}
  }
  return {gaps,moves,ev};
}
function sunGroups(d){
  const k=Math.round((d-parse(S.ref))/864e5/7),m2=((k%2)+2)%2,m3=((k%3)+3)%3;
  return 'F'+(m2?'B':'A')+'·M'+['AB','AC','BC'][m3];
}


/* ---------- assistente de ajuste ---------- */
const LIM={seguidos:6,inter:11,he:90,aviso:2,exp:5};

const naDia=d=>(d.getDay()===6||d.getDay()===0?'no ':'na ')+DOWL[d.getDay()].toLowerCase();
const mkey=m=>m.getFullYear()+'-'+pad(m.getMonth()+1);
const perDays=()=>{if(!UI.per)return monthDays(UI.mes);const a=[];for(let d=UI.per.ini;d<=UI.per.fim;d=addD(d,1))a.push(d);return a};
const perTxt=()=>UI.per?`${br(key(UI.per.ini))} a ${br(key(UI.per.fim))}`:`${MES[UI.mes.getMonth()]} de ${UI.mes.getFullYear()}`;
const perDe=()=>UI.per?'de '+perTxt():'de '+MES[UI.mes.getMonth()];
const perMeses=()=>[...new Set(perDays().map(d=>mkey(d)))];
const perNav=()=>`<div class="ctl pnav"><button class="btn ghost sm" data-act="mes" data-v="-1" aria-label="Período anterior">‹</button><b class="plab">${perTxt()}</b><button class="btn ghost sm" data-act="mes" data-v="1" aria-label="Próximo período">›</button>${UI.perOpen?`<span class="pform"><label>De<input type="date" id="pini" value="${key(UI.per?UI.per.ini:perDays()[0])}"></label><label>Até<input type="date" id="pfim" value="${key(UI.per?UI.per.fim:perDays().at(-1))}"></label><button class="btn sm" data-act="peraplicar">Aplicar</button>${UI.per?'<button class="link" data-act="permes">Voltar ao mês</button>':''}</span>`:`<button class="link" data-act="perabrir">${UI.per?'Mudar período':'Escolher período'}</button>`}</div>`;
const hm=h=>{const p=h.split(':').map(Number);return p[0]*60+p[1]};
function jorn(f,d){const c=day(setor(f.setorId),d).cells[f.id];if(!c||!WORK.has(c.code)||!c.hor)return null;const p=c.hor.split('-');return [hm(p[0]),hm(p[p.length-1])]}
function violas(f,ds){
  const t=ds.map(d=>+d),hi=addD(new Date(Math.max(...t)),6);
  let run=0,prev=null,v=0;
  for(let d=addD(new Date(Math.min(...t)),-6);d<=hi;d=addD(d,1)){const j=jorn(f,d);
    if(j){run++;if(run>LIM.seguidos)v++;if(prev&&(1440-prev[1]+j[0])<LIM.inter*60)v++;prev=j}else{run=0;prev=null}}
  return v;
}
function quebras(s,days,ant){const out=[];for(const f of ativos(s.id))days.forEach((r,i)=>{const c=r.cells[f.id];if(!c||!WORK.has(c.code))return;const m=descanso(((i?days[i-1]:ant).cells[f.id]||{}).hor,c.hor);if(m<LIM.inter*60)out.push({f,d:r.d,m})});return out}
function gapsOf(s,ds){const g=[];for(const d of ds){const r=day(s,d);for(const t in r.cov){const [n,m]=r.cov[t];if(n<m)g.push({s,d,t,n,m,k:r.k})}}return g}
function simular(ch,fn){const prev=ch.map(([f,d])=>{const k=f.id+'|'+key(d);return [k,S.occ[k],S.he[k]]});ch.forEach(([f,d,c,he])=>{const k=f.id+'|'+key(d);if(c)S.occ[k]=c;if(he)S.he[k]=he});try{return fn()}finally{prev.reverse().forEach(([k,v,h])=>{if(v===undefined)delete S.occ[k];else S.occ[k]=v;if(h===undefined)delete S.he[k];else S.he[k]=h})}}
function avaliar(s,ch){
  const ds=[...new Set(ch.map(c=>key(c[1])))].map(parse),f=ch[0][0];
  const med=()=>[gapsOf(s,ds).length,violas(f,ds)];
  const a=med(),b=simular(ch,med);
  return {antes:a[0],depois:b[0],ganho:a[0]-b[0],ok:b[1]<=a[1]};
}
function sugestoes(g,primeira){
  const {s,d,t}=g,r=day(s,d),fs=ativos(s.id),out=[],T2=addD(TODAY,2);
  if(d<TODAY)return out;
  const ordem=[...fs].sort((a,b)=>(r.cells[b.id].code==='I')-(r.cells[a.id].code==='I')||(b.tSem==='I')-(a.tSem==='I'));
  const add=(ch,tipo,txt)=>{const ev=avaliar(s,ch);if(ev.ganho>0&&ev.ok){out.push({ch,tipo,txt,ev,s});return !!primeira}return false};
  for(const f of ordem){const c=r.cells[f.id];if(!WORK.has(c.code)||c.code===t||!r.cov[c.code]||c.he)continue;const [n,m]=r.cov[c.code];if(n<=m)continue;
    if(add([[f,d,t]],'turno',`${nomeC(f)}: ${TURNO[c.code].toLowerCase()} para ${TURNO[t].toLowerCase()} em ${brs(d)}.`))return out}
  if(d.getDay()!==0&&d>=T2){const mon=addD(d,1-d.getDay());
    for(const f of fs){const c=r.cells[f.id];if(!['FS','FC'].includes(c.code)||c.manual||!(f.tSem===t||f.tSem==='I'))continue;
      for(let i=0;i<6;i++){const d2=addD(mon,i);if(key(d2)===r.k||d2<T2)continue;const c2=day(s,d2).cells[f.id];if(!WORK.has(c2.code)||c2.manual)continue;
        if(add([[f,d,t],[f,d2,c.code]],'folga',`${nomeC(f)}: trabalha ${brs(d)} (${TURNO[t].toLowerCase()}) e folga ${brs(d2)}.`))return out}}}
  const pi=x=>x.tipo==='turno'&&x.ch[0][0].tSem==='I'?0:x.tipo==='turno'?1:2;
  return out.sort((a,b)=>b.ev.ganho-a.ev.ganho||pi(a)-pi(b)).slice(0,5);
}
const fmtMin=m=>Math.floor(m/60)+'h'+pad(m%60);
function ultimas(g,primeira){
  const {s,d,t}=g,r=day(s,d),fs=ativos(s.id),out=[],fe=r.fe;
  if(d<TODAY)return out;
  const add=(ch,tipo,txt)=>{const ev=avaliar(s,ch);if(ev.ganho>0&&ev.ok){out.push({ch,tipo,txt,ev,s});return !!primeira}return false};
  if(t!=='I'){const alvo=hora(s,t,d,fe).split('-');
    for(const f of [...fs].sort((a,b)=>(r.cells[b.id].code==='I')-(r.cells[a.id].code==='I'))){const c=r.cells[f.id];if(!WORK.has(c.code)||c.code===t||c.he||!c.hor)continue;const p=c.hor.split('-');
      const ex=t==='A'?hm(p[0])-hm(alvo[0]):hm(alvo[alvo.length-1])-hm(p[p.length-1]);if(ex<=0||ex>LIM.he)continue;
      const he=t==='A'?{t,ini:alvo[0],min:ex}:{t,fim:alvo[alvo.length-1],min:ex};
      if(add([[f,d,null,he]],'he',`${nomeC(f)}: ${t==='A'?`entra ${alvo[0]} (era ${p[0]})`:`sai ${alvo[alvo.length-1]} (era ${p[p.length-1]})`} em ${brs(d)}, +${fmtMin(ex)}.`))return out}}
  // Trabalho na folga (dobra) não é sugerido: regra do RH (05/12/2026).
  return out.sort((a,b)=>b.ev.ganho-a.ev.ganho||(a.tipo==='he'?-1:1)).slice(0,4);
}
function aplicar(sg){
  const changes=sg.ch.map(([f,d,c,he])=>{const k=f.id+'|'+key(d),p={k,prev:S.occ[k],prevAj:S.aj[k],prevHe:S.he[k]};if(c)S.occ[k]=c;if(he)S.he[k]=he;S.aj[k]=sg.txt;return p});
  const first=new Date(Math.min(...sg.ch.map(c=>+c[1])));
  S.ajustes.unshift({id:uid(),lojaId:S.loja,mes:mkey(sg.ch[0][1]),setor:sg.s.nome,txt:sg.txt,tipo:sg.tipo,aviso:['folga','dobra'].includes(sg.tipo)?key(addD(first,-LIM.aviso)):'',t:stamp(),changes});
  S.hist.unshift(hE('Ajuste aplicado: '+sg.txt));
}
function desfazer(a){
  a.changes.slice().reverse().forEach(c=>{if(c.prev===undefined)delete S.occ[c.k];else S.occ[c.k]=c.prev;if(c.prevAj===undefined)delete S.aj[c.k];else S.aj[c.k]=c.prevAj;if(c.prevHe===undefined)delete S.he[c.k];else S.he[c.k]=c.prevHe});
  S.ajustes=S.ajustes.filter(x=>x!==a);S.hist.unshift(hE('Desfez ajuste: '+a.txt));
}
function aplicarTodas(ss){let n=0;
  for(let pass=0;pass<4;pass++){let prog=false;
    for(const s of ss)for(const g of gapsOf(s,perDays())){const c=day(s,g.d).cov[g.t];if(c[0]>=c[1])continue;const sg=sugestoes(g,true)[0];if(sg){aplicar(sg);n++;prog=true}}
    if(!prog)break}
  return n;
}
let CK='',CV=null;
function resumoAjuste(ss){
  const ck=VER+'|'+S.loja+'|'+perTxt()+'|'+ss.map(s=>s.id).join();if(ck===CK)return CV;
  const gaps=ss.flatMap(s=>gapsOf(s,perDays())),keys=new Set();
  const ult=new Set(),past=gaps.filter(g=>g.d<TODAY).length;
  gaps.forEach(g=>{const id=g.s.id+'|'+g.k+'|'+g.t;if(sugestoes(g,true).length)keys.add(id);else if(ultimas(g,true).length)ult.add(id)});
  CK=ck;CV={gaps,keys,ult,past,com:keys.size};return CV;
}
function folgaFixa(s){
  const ds=monthDays(UI.mes),antes=gapsOf(s,ds).length,out=[];
  for(const f of ativos(s.id)){const vb=violas(f,[ds[0],ds.at(-1)]);let best=null;
    const nd=f.rod==='ND'||semDomF(f);for(const campo of nd?['fs']:['fs','fc']){const de=f[campo];
      for(let v=1;v<=6;v++){if(v===f.fs||(!nd&&v===f.fc))continue;f[campo]=v;const g=gapsOf(s,ds).length,vv=violas(f,[ds[0],ds.at(-1)]);f[campo]=de;
        if(g<antes&&vv<=vb&&(!best||g<best.depois))best={f,campo,de,para:v,antes,depois:g}}}
    if(best){best.txt=`Mudar a ${best.campo==='fs'?'folga semanal':'folga compensatória'} de ${nomeC(f)} de ${DOWL[best.de].toLowerCase()} para ${DOWL[best.para].toLowerCase()}.`;out.push(best)}}
  return out.sort((a,b)=>a.depois-b.depois).slice(0,4);
}
function reforco(s){
  const ds=monthDays(UI.mes),antes=gapsOf(s,ds).length,passos=[];let atual=antes;
  for(let i=0;i<3&&atual>0;i++){let best=null;
    for(const t of TS(s))for(const rod of Object.keys(ROD).filter(r=>r!=='ND'))for(let fs=1;fs<=6;fs++){const fc=((fs+1)%6)+1;
      const v={id:'virt'+i,lojaId:S.loja,setorId:s.id,nome:'NOVA PESSOA',fs,fc,rod,tSem:t,tDom:t,pri:null,status:'ativo'};
      S.func.push(v);const g=gapsOf(s,ds).length;S.func.pop();
      if(!best||g<best.g)best={v,g,txt:`1 pessoa ${NA[t]}, folga semanal ${DOWL[fs].toLowerCase()}, compensatória ${DOWL[fc].toLowerCase()}, rodízio ${ROD[rod]}`}}
    if(!best||best.g>=atual)break;S.func.push(best.v);passos.push(best);atual=best.g}
  S.func=S.func.filter(f=>!String(f.id).startsWith('virt'));
  return {antes,passos};
}
function impactoExp(f){
  const e=expInfo(f);if(!e)return {extra:0};const s=setor(f.setorId),ds=Array.from({length:30},(_,i)=>addD(e.venc,i+1));
  const k='d'+e.etapa,a=gapsOf(s,ds).length,old=f.exp[k];f.exp[k]='nao';const b=gapsOf(s,ds).length;f.exp[k]=old;
  return {extra:b-a};
}
const expLista=()=>S.func.filter(f=>naTela(f.lojaId)&&f.status==='ativo').map(f=>[f,expInfo(f)]).filter(([f,e])=>e).sort((a,b)=>a[1].venc-b[1].venc);
function sig(){let h=0;const str=setoresL().map(s=>monthDays(UI.mes).map(d=>Object.values(day(s,d).cells).map(c=>c.code+(c.hor||'')).join(',')).join('|')).join('#');for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return h}
function versao(){const vs=S.versoes.filter(v=>v.lojaId===S.loja&&v.mes===mkey(UI.mes)),last=vs.at(-1);
  if(!last)return {txt:'Rascunho, ainda não finalizada',st:'draft',n:1};
  return sig()===last.sig?{txt:`Versão ${last.n} finalizada em ${last.t}`,st:'ok',last,n:last.n+1}:{txt:`Alterada depois da versão ${last.n} (${last.t}): finalize de novo`,st:'mod',last,n:last.n+1}}

/* ---------- telas ---------- */
const $=s=>document.querySelector(s);
const main=$('#main');
const optSet=(sel,all)=>(all?`<option value="">${all}</option>`:'')+setoresL().map(s=>`<option value="${s.id}"${s.id===sel?' selected':''}>${esc(s.nome)}</option>`).join('');
const mesNav=()=>`<div class="ctl"><button class="btn ghost sm" data-act="mes" data-v="-1" aria-label="Mês anterior">‹</button><b style="min-width:9.5em;text-align:center">${MES[UI.mes.getMonth()]} de ${UI.mes.getFullYear()}</b><button class="btn ghost sm" data-act="mes" data-v="1" aria-label="Próximo mês">›</button></div>`;

const V={};
function testbar(){if(UI.perfil!=='editor'||MQ.matches)return '';
  return `<div class="testbar"><div><b>Testes com o time</b><span>Versão nova? Comece carregando a cópia dos seus cadastros.</span></div><div class="ctl"><label class="btn sm" style="cursor:pointer">Carregar arquivo de dados<input type="file" id="impfile2" hidden></label><button class="btn ghost sm" data-act="exportar">Baixar cópia</button><button class="btn ghost sm" data-act="dados">Zerar ou restaurar</button></div></div>`}
function avisoDiv(){
  const dab=(NUV.divs()||[]).filter(x=>x.status==='aberta'&&visLojas().some(l=>l.id===x.loja_id)),nd=dab.length;if(!nd)return '';
  const dls=visLojas().filter(l=>dab.some(x=>x.loja_id===l.id));
  return `<div class="cta"><span><b>${nd} ${nd>1?'divergências na escala aguardam':'divergência na escala aguarda'} o RH</b> (${dls.map(l=>esc(l.nome)).join(', ')}).</span>${pode('div_ver')?`<span class="ctl">${dls.map(l=>`<button class="btn sm" data-act="divloja" data-id="${l.id}">${dls.length>1?'Ver '+esc(l.nome):'Ver divergências'}</button>`).join('')}</span>`:''}</div>`}
V.painel=()=>{
  const d=parse(UI.dia),ss=setoresL(),L=loja();const tb=testbar();
  const quadro=ss.reduce((a,s)=>a+s.quadro,0),cad=ss.reduce((a,s)=>a+ativos(s.id).length,0);
  const rows=ss.map(s=>day(s,d));
  const esc_=rows.reduce((a,r)=>a+Object.values(r.cells).filter(c=>WORK.has(c.code)).length,0);
  const st=monthStats(UI.mes,perDays());const pd=perDays(),pi=key(pd[0]),pf=key(pd.at(-1));
  const fe=ferOf(UI.dia);
  const prox=S.fer.filter(x=>x.data>=pi&&x.data<=pf&&(x.lojas==='all'||x.lojas===S.loja)).sort((a,b)=>a.data<b.data?-1:1);
  const hk=h=>{const m=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(h.t);return m?m[3]+'-'+m[2]+'-'+m[1]:''};const histP=S.hist.filter(h=>{const k=hk(h);return !k||(k>=pi&&k<=pf)});
  const col=(s,r,t)=>{
    if(!r.cov[t])return `<div data-l="${TURNO[t]}"><span class="mut">Sem turno</span></div>`;
    const [n,m]=r.cov[t];const fs=ativos(s.id).filter(f=>r.cells[f.id].code===t);
    return `<div data-l="${TURNO[t]}"><div class="cov"><span class="tag ${n<m?'t-bad':'t-ok'}">${n}/${m}</span>${esc(span(hora(s,t,d,r.fe)))}</div><div class="chips">${fs.map(f=>`<span class="chip t-${t}${r.cells[f.id].moved?' mv':''}" title="${esc(r.cells[f.id].motivo||fmtH(r.cells[f.id].hor))}">${esc(nomeC(f))}${r.cells[f.id].moved?' <small>remanejado</small>':''}</span>`).join('')||'<span class="mut" style="font-size:14px">Ninguém</span>'}</div></div>`};
  return tb+avisoDiv()+`<div class="head"><div><h1>${esc(L.nome)}: quem trabalha em ${DOWL[d.getDay()].toLowerCase()}, ${br(d)}</h1><p>${fe?`<span class="tag t-bad">${esc(fe.nome)}</span> ${fe.fechada?'Loja fechada.':'Horário especial neste dia.'}`:''}</p></div>
    <div class="ctl"><label for="dia" class="mut" style="font-size:14px">Dia</label><input type="date" id="dia" value="${UI.dia}"><button class="btn ghost sm" data-act="hoje">Hoje</button></div></div>
  <div class="ptot"><span class="mut">Totais do período</span>${perNav()}</div>
  <div class="kpis"><div class="kpi"><b>${quadro}</b><span>Quadro previsto</span></div><div class="kpi${cad!==quadro?' bad':''}"><b>${cad}</b><span>Ativos cadastrados</span></div><div class="kpi${cad!==quadro?' bad':''}"><b>${cad-quadro>0?'+':''}${cad-quadro}</b><span>Diferença do quadro</span></div><div class="kpi"><b>${esc_}</b><span>Escalados no dia</span></div><div class="kpi"><b>${st.moves}</b><span>Remanejamentos no período</span></div><a class="kpi${st.gaps?' bad':''}" href="#relatorio" style="color:inherit;text-decoration:none"><b>${st.gaps}</b><span>Turnos descobertos no período ›</span></a></div>
  <div class="board"><div class="brow hd"><div>Setor</div><div>Abertura</div><div>Intermediário</div><div>Fechamento</div><div>Folgas e ausências</div></div>
  ${rows.map((r,i)=>{const s=ss[i],off=ativos(s.id).filter(f=>!WORK.has(r.cells[f.id].code));
    return `<div class="brow"><div class="sec"><b>${esc(s.nome)}</b><span>${ativos(s.id).length} de ${s.quadro} no quadro</span></div>${['A','I','F'].map(t=>col(s,r,t)).join('')}<div data-l="Folgas e ausências"><div class="chips">${off.map(f=>`<span class="chip off">${esc(nomeC(f))} <small>${r.cells[f.id].code}</small></span>`).join('')||'<span class="mut" style="font-size:14px">Nenhuma</span>'}</div></div></div>`}).join('')||'<div class="empty">Esta loja ainda não tem setores cadastrados.</div>'}
  </div>
  ${(()=>{const xs=expLista().filter(([f,e])=>e.dec==='nao'||e.dias<=30);return xs.length&&pode('exp')?`<section style="margin-top:32px"><h2>Experiências a vencer</h2><ul class="list exp">${xs.map(([f,e])=>expItem(f,e)).join('')}</ul></section>`:''})()}
  <div class="side"><section><h2>Feriados e eventos do período</h2><ul class="list">${prox.map(x=>`<li><span>${br(x.data)} <span class="mut">${DOW[parse(x.data).getDay()]}</span></span><span><b>${esc(x.nome)}</b><br><span class="mut" style="font-size:14px">${x.fechada?'Loja fechada':x.tipo==='Evento da loja'?'Evento da loja':'Horário especial'}${x.obs?' · '+esc(x.obs):''}</span></span></li>`).join('')||'<li>Nenhum feriado ou evento neste período.</li>'}</ul><p style="margin:8px 0 0"><a href="#feriados" style="color:var(--brand-ink);font-weight:600">Abrir o calendário ›</a></p></section>
  <section><h2>Alterações no período</h2><ul class="list">${histP.slice(0,8).map(h=>`<li><span>${esc(h.t)}</span><span>${esc(h.m)} <span class="mut">· ${esc(h.u)}</span></span></li>`).join('')||'<li>Nenhuma alteração neste período.</li>'}</ul></section></div>`;
};

function grid(s,o={}){
  const keys=o.keys||new Set();
  const days=perDays().map(d=>day(s,d)),fs=ativos(s.id),ant=day(s,addD(days[0].d,-1));
  const qb=quebras(s,days,ant);
  const hrs=['sem','dom'].map(w=>`<span><b style="color:var(--ink)">${w==='sem'?'Seg. a sáb.':'Domingo'}</b></span>`+TS(s).map(t=>`<span><span class="tag t-${t}">${t}</span>${esc(fmtH(s.h[t][w]))||'sem horário'}</span>`).join('')).join('<span style="flex-basis:100%;height:0"></span>');
  const gp={};days.forEach(r=>{for(const t in r.cov)if(r.cov[t][0]<r.cov[t][1])gp[t]=(gp[t]||0)+1});
  const mvn=days.reduce((a,r)=>a+r.moves.length,0);
  const alert=!o.ro&&Object.keys(gp).length?`<div class="alert"><b>Quadro insuficiente:</b> ${Object.entries(gp).map(([t,n])=>`${TURNO[t].toLowerCase()} abaixo do mínimo em ${n} ${n>1?'dias':'dia'}`).join(', ')}. <a href="#relatorio">Ver relatório</a></div>`:'';
  const exps=fs.map(f=>[f,expInfo(f)]).filter(([f,e])=>e&&(expAvisa(e)||e.venc<=days[days.length-1].d&&e.venc>=addD(days[0].d,-1)));
  const expAlert=o.ro||!pode('exp')||!exps.length?'':`<div class="alert warn expx"><b>Experiência:</b> ${exps.map(([f,e])=>`${esc(nomeC(f))} (${e.etapa} dias em ${brs(e.venc)}${e.dec==='nao'?', não renova':''})`).join(', ')}. Clique na etiqueta laranja para decidir.</div>`;
  const restAlert=!o.ro&&qb.length?`<div class="alert"><b>Descanso menor que ${LIM.inter}h entre jornadas:</b> ${qb.slice(0,4).map(x=>`${esc(nomeC(x.f))} em ${brs(x.d)} (${fmtMin(x.m)})`).join(', ')}${qb.length>4?` e mais ${qb.length-4}`:''}. Clique no dia para ajustar.</div>`:'';
  const head=`<section class="setor"><div class="shead"><h2>${esc(s.nome)}</h2>${o.ro?'':`<small>${fs.length} de ${s.quadro} no quadro · prioridade de cobertura: ${TURNO[s.prio]}</small>`}</div>${alert}${restAlert}${expAlert}<div class="hrs">${hrs}</div>`;
  if(o.folha)return head+gridFolha(s,o,days,fs,ant)+'</section>';
  return head+`
  <div class="scroll"><table class="g"><thead><tr><th class="nm">Funcionário</th>${days.map(r=>`<th class="d${r.sun?' sun':''}${r.fe?' fer':''}${r.k===TK?' hoje':''}${!o.ro&&Object.values(r.cov).some(c=>c[0]<c[1])?' gd':''}"${r.fe?` data-act="fer" data-id="${r.fe.id}" title="${esc(r.fe.nome)}: ${r.fe.fechada?'loja fechada':'horário especial'}" tabindex="0"`:''}>${DOW[r.d.getDay()]}<b>${r.d.getDate()}</b></th>`).join('')}</tr></thead><tbody>
  ${o.ro?'':TS(s).map(t=>`<tr class="cv"><th class="nm">${TURNO[t]}</th>${days.map(r=>{const [n,m]=r.cov[t];if(n>=m){const rk=r.cov[t][2];return !o.ro&&rk&&n-rk<m?`<td class="risk" title="Em risco: experiência vence sem decisão; sem a pessoa fica ${n-rk} de ${m}">${n}/${m}</td>`:`<td>${n}/${m}</td>`}if(o.ro)return `<td class="bad">${n}/${m}!</td>`;const gid=s.id+'|'+r.k+'|'+t,sg=keys.has(gid),ul=o.ult&&o.ult.has(gid);return `<td class="bad gap${sg?'':ul?' ult':' nosug'}" data-act="gap" data-s="${s.id}" data-k="${r.k}" data-t="${t}" tabindex="0" title="${sg?'Clique para ver as sugestões de ajuste':ul?'Só com hora extra (até 1h30)':'Sem solução: falta de pessoas no quadro ou dia já passou'}">${n}/${m}</td>`}).join('')}</tr>`).join('')}
  <tr class="rod"><th class="nm" style="font-size:13px;color:var(--mut)">Rodízio no domingo</th>${days.map(r=>`<td>${r.sun?sunGroups(r.d).replace('·','<br>'):''}</td>`).join('')}</tr>
  ${fs.map(f=>`<tr><th class="nm"><b title="${esc(f.nome)}">${esc(sil(nomeC(f)))}</b><small>${semDomF(f)?'Sem domingo':ROD[f.rod]} · ${esc(turNome(HOR(f.hSem))||TURNO[f.tSem])}${f.pri?' '+f.pri:''}</small>${o.ro?'':expBt(f,days)}</th>${days.map((r,i)=>{const c=r.cells[f.id];const aj=S.aj[f.id+'|'+r.k];const dsc=WORK.has(c.code)?descanso(((i?days[i-1]:ant).cells[f.id]||{}).hor,c.hor):Infinity,rq=!o.ro&&dsc<LIM.inter*60;const tip=[rq?`Descanso de ${fmtMin(dsc)} desde a jornada anterior: menor que ${LIM.inter}h`:'',o.ro?LBLP(c.code):LBL[c.code],c.risk&&!o.ro?`Experiência de ${c.risk.etapa} dias venceu em ${br(c.risk.venc)} sem decisão`:'',c.hor?fmtH(c.hor):'',o.ro?semExp(c.motivo):c.motivo||'',c.hd?'Horário especial'+(c.hd.nome==='horário do dia'?' do dia':': '+c.hd.nome)+' ('+c.hd.sigla+')':'',aj?'Ajuste: '+aj:c.manual&&!c.hd?'Lançado manualmente':'',r.fe?r.fe.nome:''].filter(Boolean).join(' · ');return `<td class="c c-${c.code}${c.risk&&!o.ro?' rk':''}${c.moved?' mv':''}${c.manual&&!aj?' man':''}${aj?' aj':''}${rq?' rest':''}${r.fe?' fercol':''}"${o.ro?'':' data-act="cell"'} data-f="${f.id}" data-k="${r.k}" title="${esc(tip)}">${(()=>{if(c.hd&&!c.moved&&WORK.has(c.code))return esc(c.hd.sigla);if(c.code==='DES')return o.ro?'—':'<span class="expx">DES</span>';if(!WORK.has(c.code)||c.moved)return c.code;const H=HOR(r.sun?f.hDom:f.hSem);return H&&H.turno===c.code?esc(TUR(H.turnoId).sigla):c.code})()}</td>`}).join('')}</tr>`).join('')||`<tr><td colspan="${days.length+1}" class="mut" style="text-align:left;padding:14px 0">Nenhum funcionário ativo neste setor.</td></tr>`}
  </tbody></table></div></section>`;
}
const expBt=(f,days)=>{const e=expInfo(f);if(!e||!pode('exp')||!(expAvisa(e)||e.dias<0||e.dec==='nao'||(days&&days.length&&e.venc<=days[days.length-1].d&&e.venc>=addD(days[0].d,-1))))return '';const u=urg(e);return `<button class="expbt ${u.n>=3||e.dec==='nao'?'crit':''}" data-act="expdlg" data-id="${f.id}" title="Experiência: decidir e avisar RH e Diretoria">Experiência ${e.etapa}d · ${e.dec==='nao'?'sai '+brs(e.venc):u.txt.toLowerCase()}</button>`};
function gridFolha(s,o,days,fs,ant){
  const keys=o.keys||new Set(),T=TS(s);
  const hrs=h=>h.split('-').reduce((a,v,i,arr)=>i%2?a:a+`<span class="h">${v} às ${arr[i+1]||''}</span>`,'');
  const cov=(r,t)=>{const [n,m,rk]=r.cov[t];if(n>=m)return !o.ro&&rk&&n-rk<m?`<td class="cv risk" title="Em risco: experiência vence sem decisão; sem a pessoa fica ${n-rk} de ${m}">${n}/${m}</td>`:`<td class="cv">${n}/${m}</td>`;
    if(o.ro)return `<td class="cv bad">${n}/${m}!</td>`;const gid=s.id+'|'+r.k+'|'+t,sg=keys.has(gid),ul=o.ult&&o.ult.has(gid);
    return `<td class="cv bad gap${sg?'':ul?' ult':' nosug'}" data-act="gap" data-s="${s.id}" data-k="${r.k}" data-t="${t}" tabindex="0" title="${sg?'Clique para ver as sugestões de ajuste':ul?'Só com hora extra (até 1h30)':'Sem solução: falta de pessoas no quadro ou dia já passou'}">${n}/${m}</td>`};
  return `<div class="scroll fed"><table style="min-width:${128+fs.length*116+T.length*58}px"><colgroup><col class="cd"><col class="cw">${fs.map(()=>'<col>').join('')}${T.map(()=>'<col class="ccov">').join('')}</colgroup>
  <thead><tr><th class="sd">Data</th><th class="sw">Dia</th>${fs.map(f=>`<th><b title="${esc(f.nome)}">${esc(sil(nomeC(f)))}</b><small>${semDomF(f)?'Sem domingo':ROD[f.rod]} · ${esc(turNome(HOR(f.hSem))||TURNO[f.tSem])}${f.pri?' '+f.pri:''}</small>${expBt(f,days)}</th>`).join('')}${T.map((t,j)=>`<th class="cvh${j?'':' c1'}" title="${TURNO[t]}: escalados / mínimo">${{A:'Abert.',I:'Interm.',F:'Fech.'}[t]||t}</th>`).join('')}</tr></thead><tbody>
  ${days.map((r,i)=>`<tr class="${r.fe?'ferrow':r.sun?'sunrow':''}${r.d.getDay()===1&&i?' wk':''}${r.k===TK?' hoje':''}">${(()=>{const dia=DOW[r.d.getDay()]+(r.sun?`<small>${sunGroups(r.d).replace('·','<br>')}</small>`:'');return r.fe?`<td class="sd dt df" colspan="2" data-act="fer" data-id="${r.fe.id}" tabindex="0" title="${esc(r.fe.nome)}: ${r.fe.fechada?'loja fechada':'horário especial'}"><div class="dd"><b>${brs(r.d)}</b><span class="dw">${dia}</span></div><small>${esc(sil(r.fe.nome))}</small></td>`:`<td class="sd dt"><b>${brs(r.d)}</b></td><td class="sw dw">${dia}</td>`})()}${fs.map(f=>{const c=r.cells[f.id],w=WORK.has(c.code),aj=S.aj[f.id+'|'+r.k];
    const dsc=w?descanso(((i?days[i-1]:ant).cells[f.id]||{}).hor,c.hor):Infinity,rq=dsc<LIM.inter*60;
    const tip=[rq?`Descanso de ${fmtMin(dsc)} desde a jornada anterior: menor que ${LIM.inter}h`:'',o.ro?LBLP(c.code):LBL[c.code],c.risk&&!o.ro?`Experiência de ${c.risk.etapa} dias venceu em ${br(c.risk.venc)} sem decisão`:'',c.motivo||'',aj?'Ajuste: '+aj:c.manual&&!c.hd?'Lançado manualmente':'',r.fe?r.fe.nome:''].filter(Boolean).join(' · ');
    const cls=`fc ${w?'tu-'+c.code:'off'+(['FA','AT','FE'].includes(c.code)?' aus':'')}${c.risk?' rk':''}${aj?' aj':''}`;
    const tg=[c.moved?'remanejado':'',c.hd&&w?'horário especial ('+esc(c.hd.sigla)+')':'',aj?'ajustado':c.manual&&!c.hd&&!c.moved?'lançado à mão':'',c.he?'hora extra '+fmtMin(c.he.min):'',rq?`descanso ${fmtMin(dsc)} (mín. ${LIM.inter}h)`:'',c.risk?'experiência vencida':''].filter(Boolean);
    return `<td class="${cls}"${o.ro?'':' data-act="cell" tabindex="0"'} data-f="${f.id}" data-k="${r.k}" title="${esc(tip)}">${w?hrs(c.hor||''):c.code==='DES'?`<span class="expx">${LBL.DES}</span>`:LBL[c.code]}${tg.map(x=>x==='experiência vencida'&&!o.ro&&pode('exp')?`<button class="tg tgx" data-act="expdlg" data-id="${f.id}" title="Decidir e avisar RH e Diretoria">experiência vencida · decidir</button>`:`<span class="tg${x==='experiência vencida'?' expx':''}">${x}</span>`).join('')}</td>`}).join('')}${T.map((t,j)=>cov(r,t).replace('<td class="cv','<td class="cv'+(j?'':' c1'))).join('')}</tr>`).join('')}
  ${fs.length?'':`<tr><td colspan="${T.length+2}" class="mut" style="text-align:left;padding:14px">Nenhum funcionário ativo neste setor.</td></tr>`}
  </tbody></table></div>`;
}
V.escala=()=>{
  const ss=UI.setor?[setor(UI.setor)].filter(Boolean):setoresL();
  const st=monthStats(UI.mes,perDays());
  const evs=st.ev.filter(e=>!UI.setor||e.s.id===UI.setor);
  const li=e=>`<li><span>${DOW[e.d.getDay()]} ${brs(e.d)}</span><span><b>${esc(e.s.nome)}</b> · ${esc(e.txt).replaceAll(' ('+LBL.DES.toLowerCase()+')',m=>`<span class="expx">${m}</span>`)}</span></li>`;
  const RA=resumoAjuste(ss),aj=S.ajustes.filter(a=>a.lojaId===S.loja&&perMeses().includes(a.mes)),v=versao(),gn=RA.gaps.length,ul=RA.ult.size,sem=gn-RA.com-ul-RA.past;
  let riscos=0;ss.forEach(s=>perDays().forEach(d=>{const r=day(s,d);for(const t in r.cov){const [n,m,k]=r.cov[t];if(n>=m&&k&&n-k<m)riscos++}}));
  const asst=ss.length?`<div class="steps"><div class="st ${gn?'warn':'done'}"><span>1</span><div><b>Revisar</b><small>${gn?`${gn} ${gn>1?'turnos descobertos':'turno descoberto'}`:'Todos os turnos cobertos'}${riscos?`<span class="expx"> · ${riscos} em risco (experiência)</span>`:''}</small></div></div>
  <div class="st ${RA.com?'warn':'done'}"><span>2</span><div><b>Ajustar</b><small>${RA.com?`${RA.com} com sugestão de troca`:'Nenhuma troca pendente'}${ul?` · ${ul} só com hora extra`:''}${sem?` · ${sem} sem solução`:''}${RA.past?` · ${RA.past} já passaram`:''}${aj.length?` · ${aj.length} ajustes aplicados`:''}</small></div></div>
  <div class="st ${v.st==='ok'?'done':''}"><span>3</span><div><b>Finalizar e entregar</b><small>${esc(v.txt)}</small></div></div></div>
  <div class="ctl asst">${RA.com?`<button class="btn red" data-act="todas" data-edit>Aplicar as ${RA.com} sugestões</button>`:''}<button class="btn ghost" data-act="quadro" data-edit>Analisar folgas fixas e quadro</button><button class="btn" data-act="finalizar" data-edit>Finalizar escala de ${MES[UI.mes.getMonth()]}</button></div>
  ${aj.length?`<details class="aj"><summary>Ajustes aplicados neste mês (${aj.length})</summary><ul class="list">${aj.map(a=>`<li><span>${esc(a.setor)}</span><span>${esc(a.txt)}${['he','dobra'].includes(a.tipo)?' <span class="tag t-bad">custo</span>':''}${a.aviso?` <span class="tag t-mut">comunicar até ${br(a.aviso)}</span>`:''} <button class="link" data-act="desfazer" data-id="${a.id}" data-edit>Desfazer</button></span></li>`).join('')}</ul><button class="link" data-act="desfazertudo" data-edit>Desfazer todos os ajustes do mês</button></details>`:''}
  `:'';
  return `${UI.voltaDiv?`<div class="cta noprint"><span><b>Ajustando a escala por uma divergência.</b></span><button class="btn sm" data-act="divvolta">Voltar para a divergência</button></div>`:''}<div class="head"><div><h1>Escala 5×2 ${perDe()}</h1></div>
  <div class="ctl"><span class="lay" role="group" aria-label="Formato da escala">${[['folha','Folha'],['grade','Grade']].map(([m,l])=>`<button class="seg${UI.lay===m?' on':''}" data-act="lay" data-v="${m}">${l}</button>`).join('')}</span><label class="mut" for="fsetor" style="font-size:14px">Setor</label><select id="fsetor">${optSet(UI.setor,'Todos os setores')}</select>${perNav()}<button class="btn" data-act="verimp" data-p="imprimir">Visualizar impressão / Salvar em PDF</button></div></div>
  ${UI.lay==='folha'?`<p class="fst-leg fed-leg"><i class="tu-A"></i>Abertura <i class="tu-I"></i>Intermediário <i class="tu-F"></i>Fechamento · cinza: domingo · rosa: feriado · vermelho: ajuste ou alerta · últimas colunas: escalados/mínimo</p>`:`<div class="legend">${['A','I','F'].map(t=>`<span><i class="c-${t}">${t}</i>${TURNO[t]}</span>`).join('')}<span><i class="c-FS">FS</i>Folga semanal</span><span><i class="c-FC">FC</i>Compensatória</span><span><i class="c-FD">FD</i>Domingo de folga</span><span><i class="c-FA">FA</i>Falta</span><span><i class="c-AT">AT</i>Atestado</span><span><i class="c-FE">FE</i>Férias</span><span><i class="c-I mv" style="box-shadow:inset -7px 7px 0 -3px var(--red)">A</i>Remanejado</span><span><i style="background:var(--red);color:#fff">25</i>Feriado</span><span><i class="c-A" style="background-image:linear-gradient(var(--red),var(--red));background-size:100% 4px;background-position:bottom;background-repeat:no-repeat">A</i>Descanso &lt; 11h</span></div>`}
  ${asst}
  ${ss.map(x=>grid(x,{keys:RA.keys,ult:RA.ult,folha:UI.lay==='folha'})).join('')||'<div class="empty">Cadastre setores para gerar a escala.</div>'}
  <div class="events"><section><h2>Remanejamentos automáticos (${evs.filter(e=>e.kind==='mv').length})</h2><ul class="list">${evs.filter(e=>e.kind==='mv').map(li).join('')||'<li>Nenhum neste mês.</li>'}</ul></section>
  <section><h2>Turnos descobertos (${evs.filter(e=>e.kind==='gap').length})</h2><ul class="list">${evs.filter(e=>e.kind==='gap').map(li).join('')||'<li>Todos os turnos cobertos.</li>'}</ul></section></div>
  ${savebar()}`;
};
function urg(e){
  if(e.dec==='nao')return {cls:'t-bad',txt:'Não será renovado',n:0};
  if(e.dias<0)return {cls:'t-bad',txt:`Vencido há ${-e.dias} ${e.dias===-1?'dia':'dias'}, sem decisão`,n:4};
  if(e.dias===0)return {cls:'t-bad',txt:'Vence hoje',n:3};
  if(e.dias<=2)return {cls:'t-bad',txt:`Vence em ${e.dias} ${e.dias===1?'dia':'dias'}`,n:3};
  if(e.dias<=LIM.exp)return {cls:'t-urg',txt:`Vence em ${e.dias} dias`,n:2};
  return {cls:'t-mut',txt:`Vence em ${e.dias} dias`,n:0};
}
const expAvisa=e=>e&&e.dec==='pendente'&&e.dias<=LIM.exp;
function expItem(f,e){
  const s=setor(f.setorId),im=impactoExp(f),u=urg(e);
  return `<li><span>${br(e.venc)}</span><span><b>${esc(f.nome)}</b> · ${esc(s.nome)} · ${TURNO[f.tSem]} <span class="tag ${u.cls}">${u.txt}</span> <span class="mut" style="font-size:14px">período de ${e.etapa} dias</span><br>
  <span class="mut" style="font-size:14px">Decisão: ${expDecTxt(e.etapa)}. ${im.extra>0?`Se sair, ${im.extra} ${im.extra>1?'turnos ficam':'turno fica'} abaixo do mínimo no setor nos 30 dias seguintes.`:'Se sair, a cobertura do setor não muda.'}</span></span>
  <div class="ctl">${e.dec==='pendente'?`<button class="btn sm" data-act="expdec" data-id="${f.id}" data-v="ok" data-edit>${expAcao(e.etapa)}</button><button class="btn sm ghost" data-act="expdec" data-id="${f.id}" data-v="nao" data-edit>Não renovar</button>`:`<button class="btn sm ghost" data-act="expdec" data-id="${f.id}" data-v="pendente" data-edit>Voltar para pendente</button>`}<button class="btn sm ghost" data-act="expdlg" data-id="${f.id}">Notificar RH e Diretoria</button></div></li>`;
}
function pend(){const ant=new Set((SNAP?JSON.parse(SNAP).ajustes:[]).map(a=>a.id));return S.ajustes.filter(a=>!ant.has(a.id)).length}
function savebar(){const np=DIRTY?pend():0;return `<div class="savebar" data-edit="escala_aj"><span class="${DIRTY?'dirty':''}">${DIRTY?`Não salvo: ${DIRTY} ${DIRTY>1?'passos':'passo'}${np?`, ${np} ${np>1?'ajustes':'ajuste'}`:''}`:'Escala salva, sem alterações pendentes'}</span><button class="btn ghost" data-act="voltar"${UNDO.length?'':' disabled'}>Voltar um passo</button><button class="btn ghost" data-act="descartar"${DIRTY?'':' disabled'}>Desfazer tudo</button><button class="btn red" data-act="salvar"${DIRTY?'':' disabled'}>Salvar</button></div>`}
function dlgSalvar(depois){
  const antigos=new Set((SNAP?JSON.parse(SNAP).ajustes:[]).map(a=>a.id)),novos=S.ajustes.filter(a=>!antigos.has(a.id)),sn=SNAP?JSON.parse(SNAP):{occ:{},func:[]},ks=new Set(novos.flatMap(a=>a.changes.map(c=>c.k))),man=[...new Set([...Object.keys(sn.occ),...Object.keys(S.occ)])].filter(k=>sn.occ[k]!==S.occ[k]&&!ks.has(k)).length+S.func.filter(f=>{const o=sn.func.find(x=>x.id===f.id);return o&&(o.fs!==f.fs||o.fc!==f.fc)}).length;
  const avis=novos.filter(a=>a.aviso).sort((a,b)=>a.aviso<b.aviso?-1:1);
  open(`<h2>Salvar alterações na escala?</h2><p class="sub">${DIRTY} ${DIRTY>1?'passos':'passo'}, ${novos.length} ${novos.length===1?'ajuste':'ajustes'}.</p>
  ${novos.length?`<h4 style="margin:10px 0 4px">Ajustes</h4><ul class="list">${novos.map(a=>`<li><span>${esc(a.setor)}</span><span>${esc(a.txt)}${['he','dobra'].includes(a.tipo)?' <span class="tag t-bad">custo</span>':''}</span></li>`).join('')}</ul>`:''}
  ${man>0?`<p>${man} ${man>1?'outras mudanças':'outra mudança'} (lançamentos na célula, ajustes desfeitos ou folga fixa no cadastro).</p>`:''}
  ${avis.length?`<div class="alert warn"><b>Comunicar os colaboradores:</b> ${avis.map(a=>esc(a.txt.split(':')[0])+' até '+br(a.aviso)).join(', ')}.</div>`:''}${acts('','Salvar alterações')}`);
  onOk=()=>{DIRTY=0;UNDO=[];SNAP=null;S.hist.unshift(hE(`Salvou ${novos.length} ajustes na escala de ${MES[UI.mes.getMonth()]}`));persist();if(depois)setTimeout(depois,0);return true};
}
function selo(){const v=versao();return v.st==='ok'?`Versão ${v.last.n} · finalizada em ${v.last.t}`:'Rascunho, não finalizada'}
// Largura útil da folha A4 com margem de 6 mm, em pixels de tela (96 por polegada)
const PAG={portrait:{w:748,h:1077},landscape:{w:1077,h:748}};
const oriAuto=(modo,n)=>modo==='colab'||(modo==='setor'&&fstFz(PAG.portrait.w,Math.max(n,1))>=11)?'portrait':'landscape';
// Letra da folha do setor: a maior que cabe na largura da página (entre 11 e 17 px). Setor grande demais vai em partes.
const fstFz=(w,k)=>Math.min(17,(w-24-14*k)/(7.2+7.8*k));
const semExp=m=>(m||'').replaceAll(' ('+LBL.DES.toLowerCase()+')','');
function folhaSetor(s){
  const todos=ativos(s.id),days=perDays().map(d=>day(s,d)),L=loja(),last=days[days.length-1].d,N=todos.length;
  const W=PAG[UI._ori||'landscape'].w;let per=Math.max(N,1);while(per>1&&fstFz(W,per)<11)per--;
  const ng=Math.ceil(N/per)||1,sz=Math.ceil(N/ng)||1,grupos=Array.from({length:ng},(_,i)=>todos.slice(i*sz,(i+1)*sz));
  const hrs=h=>h.split('-').reduce((a,v,i,arr)=>i%2?a:a+`<span class="h">${v} às ${arr[i+1]||''}</span>`,'');
  return grupos.map((fs,gi)=>{const n=fs.length,fz=Math.floor(fstFz(W,Math.max(n,1))*2)/2;
  return `<div class="sheet pb fst" style="--fz:${fz}px;max-width:${W+42}px">
  <div class="scroll"><table><colgroup><col style="width:${Math.round(4.6*fz+12)}px"><col style="width:${Math.round(2.6*fz+12)}px">${fs.map(()=>'<col>').join('')}</colgroup><thead><tr class="cab"><th colspan="${n+2}"><h2>Escala de trabalho · ${esc(s.nome)}${ng>1?` <span class="mut" style="font-size:.7em">parte ${gi+1} de ${ng}</span>`:''}</h2><p class="mut" style="margin:2px 0 8px">Kostta ${esc(L.nome)} · ${br(days[0].d)} a ${br(last)} · ${selo()}</p><p class="fst-leg">Barra à esquerda do horário: <i class="tu-A"></i>Abertura <i class="tu-I"></i>Intermediário <i class="tu-F"></i>Fechamento · fundo cinza: domingo · fundo rosa: feriado · linha grossa: começo da semana</p></th></tr><tr><th>Data</th><th>Dia</th>${fs.map(f=>`<th>${esc(sil(nomeC(f)))}</th>`).join('')}</tr></thead><tbody>
  ${days.map((r,i)=>`<tr class="${r.fe?'ferrow':r.sun?'sunrow':''}${r.d.getDay()===1&&i?' wk':''}">${r.fe?`<td class="dt df" colspan="2"><div class="dd"><b>${brs(r.d)}</b><span>${DOW[r.d.getDay()]}</span></div><small>${esc(sil(r.fe.nome))}</small></td>`:`<td class="nw dt"><b>${brs(r.d)}</b></td><td class="dw">${DOW[r.d.getDay()]}</td>`}${fs.map(f=>{const c=r.cells[f.id];return WORK.has(c.code)?`<td class="tu-${c.code}">${hrs(c.hor)}${c.moved?'<span class="tg">remanejado</span>':''}${S.aj[f.id+'|'+r.k]?'<span class="tg">ajustado</span>':''}</td>`:`<td class="off">${sil(LBLP(c.code))}</td>`}).join('')}</tr>`).join('')}
  </tbody></table></div></div>`}).join('');
}
function folhaColab(f){
  const s=setor(f.setorId),ds=perDays(),lead=(ds[0].getDay()+6)%7,notas=[];let trab=0,fol=0,dom=0,fer=0;
  const cells=ds.map(d=>{const r=day(s,d),c=r.cells[f.id],w=WORK.has(c.code),aj=S.aj[f.id+'|'+r.k];
    if(w){trab++;if(d.getDay()===0)dom++}else if(c.code!=='DES')fol++;if(r.fe)fer++;
    if(c.moved)notas.push(`${DOW[d.getDay()]} ${brs(d)}: remanejado ${NA[c.code]}`);
    if(aj)notas.push(`${DOW[d.getDay()]} ${brs(d)}: ajuste na escala. ${aj}`);if(c.he)notas.push(`${DOW[d.getDay()]} ${brs(d)}: hora extra de ${fmtMin(c.he.min)}.`);
    const hh=w?c.hor.split('-').reduce((a,v,i,arr)=>i%2?a:a+`<span class="hh">${v}–${arr[i+1]||''}</span>`,''):'';
    return `<div class="${w?'k-'+c.code:'o'}"><b>${d.getDate()}</b><span class="lb"><span class="full">${sil(w?TURNO[c.code]:LBLP(c.code))}</span><span class="cod">${c.code==='DES'?'—':c.code}</span></span>${hh}${r.fe?`<span class="fn">${esc(sil(r.fe.nome))}</span>`:''}${c.moved||aj?'<span class="nt">alterado</span>':''}</div>`});
  return `<div class="sheet pb"><h2>${esc(f.nome)}</h2><p class="mut" style="margin:4px 0 0">Escala ${perDe().replace(/^de (\d)/,'de $1')} · ${esc(s.nome)} · Kostta ${esc(loja().nome)} · matrícula ${esc(f.mat)} · ${selo()}</p>
  <p style="margin:8px 0 0">${trab} dias de trabalho · ${fol} folgas · ${dom} ${dom===1?'domingo trabalhado':'domingos trabalhados'}${fer?` · ${fer} ${fer>1?'feriados':'feriado'}`:''}</p>
  <div class="cal">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>`<div class="wd">${x}</div>`).join('')}${'<div></div>'.repeat(lead)}${cells.join('')}</div>
  ${notas.length?`<h3 style="margin-top:18px">Mudanças no mês</h3><ul style="margin:6px 0;padding-left:20px;font-size:14px">${notas.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}
  <div class="sig"><span>Assinatura do colaborador</span><span>Data</span><span>Responsável RH</span></div></div>`;
}
V.entrega=()=>{
  const ss=setoresL();if(!ss.length)return '<div class="empty">Cadastre setores para entregar a escala.</div>';
  const s=setor(UI.setor)||ss[0],fs=ativos(s.id),v=versao(),modo=UI.modo;
  const ori=UI.ori==='retrato'?'portrait':UI.ori==='paisagem'?'landscape':oriAuto(modo,fs.length);UI._ori=ori;
  const nd=perDays().length,ljW=PAG[ori].w,ljFz=Math.max(9,Math.min(15,Math.floor((ljW-150)/nd/2.3*2)/2));
  const f=fs.find(x=>x.id===UI.colab);
  const seg=[['loja','Loja inteira'],['setor','Por setor'],['colab','Por colaborador']].map(([m,l])=>`<button class="seg${modo===m?' on':''}" data-act="modo" data-v="${m}">${l}</button>`).join('');
  const banner=v.st==='ok'?`<p class="noprint"><span class="tag t-ok">${esc(v.txt)}</span> <button class="link" data-act="publicar" data-edit>Publicar de novo no celular</button></p>`:`<div class="alert noprint"><b>${v.st==='draft'?'Esta escala ainda não foi finalizada.':'A escala mudou depois da última versão.'}</b> As folhas abaixo saem como rascunho. <button class="link" data-act="finalizar" data-edit>Finalizar agora</button></div>`;
  const body=`<style>@page{size:A4 ${ori};margin:6mm}</style>`+(modo==='loja'?`<div class="sheet lj" style="--fz:${ljFz}px;--cw:${Math.floor((ljW-150)/nd)}px;max-width:${ljW+42}px"><h2>Escala de trabalho · Kostta ${esc(loja().nome)}</h2><p class="mut" style="margin:4px 0 14px">${perTxt()} · ${selo()}</p>${ss.map(x=>grid(x,{ro:true})).join('')}</div>`
    :modo==='setor'?folhaSetor(s):`<div class="colabs" style="max-width:${PAG[ori].w+42}px">${(f?[f]:fs).map(folhaColab).join('')}</div>`);
  return `<div class="head noprint"><div><h1>Visualizar impressão</h1></div><div class="ctl"><a class="btn ghost" href="#escala">Voltar para a Escala do mês</a></div></div>
  <div class="ctl noprint" style="margin-bottom:14px"><div style="display:flex">${seg}</div>${modo!=='loja'?`<select id="fsetor" aria-label="Setor">${optSet(s.id)}</select>`:''}${modo==='colab'?`<select id="fcolab" aria-label="Colaborador"><option value="">Todos do setor, uma folha cada</option>${fs.map(x=>`<option value="${x.id}"${x.id===UI.colab?' selected':''}>${esc(x.nome)}</option>`).join('')}</select>`:''}</div>
  <div class="pimp noprint"><b>Período da impressão</b><span class="pform"><label>De<input type="date" id="pini" value="${key(perDays()[0])}"></label><label>Até<input type="date" id="pfim" value="${key(perDays().at(-1))}"></label><button class="btn ghost sm" data-act="peraplicar">Aplicar</button>${UI.per?'<button class="link" data-act="permes">Mês inteiro</button>':''}</span><span class="mut">${perTxt()}</span><span class="ori" role="group" aria-label="Posição da página"><b>Página</b>${[['auto','Automática'],['retrato','Retrato'],['paisagem','Paisagem']].map(([k,l])=>`<button class="seg${UI.ori===k?' on':''}" data-act="ori" data-v="${k}">${l}</button>`).join('')}</span><span class="mut">${UI.ori==='auto'?'Automática: ':''}${ori==='portrait'?'em pé (retrato)':'deitada (paisagem)'}${modo==='setor'&&fs.length&&(()=>{let p=fs.length;while(p>1&&fstFz(PAG[ori].w,p)<11)p--;return p<fs.length})()?' · setor grande: sai em partes, com as datas em todas':''}</span><button class="btn" data-act="print">Imprimir ou salvar em PDF</button></div>
  ${banner}${body}`;
};
function dlgGap(sid,k,t){
  const s=setor(sid),d=parse(k),r=day(s,d),[n,m]=r.cov[t];
  GAPARG=[sid,k,t];const G={s,d,t,n,m,k};SUGS=sugestoes(G);const ULT=SUGS.length?[]:ultimas(G);const base0=SUGS.length;SUGS=SUGS.concat(ULT);
  const fora=ativos(s.id).filter(f=>(d.getDay()===0?f.tDom:f.tSem)===t&&!WORK.has(r.cells[f.id].code)).map(f=>`${nomeC(f)} (${LBL[r.cells[f.id].code].toLowerCase()})`);
  open(`<h2>${esc(s.nome)}: ${TURNO[t].toLowerCase()} com ${n} de ${m}</h2><p class="sub">${DOWL[d.getDay()]}, ${br(d)}.${fora.length?' Fora do turno: '+esc(fora.join(', '))+'.':''}</p>
  ${d<TODAY?`<div class="alert">Dia já passou: lance na célula da pessoa.</div>`:''}
  ${SUGS.slice(0,base0).map((x,i)=>`<div class="sug"><p>${esc(x.txt)}</p><small>${x.tipo==='turno'?'Troca de turno':`Troca de folga · avisar até ${brs(addD(new Date(Math.min(...x.ch.map(c=>+c[1]))),-LIM.aviso))}`} · descobertos ${x.ev.antes} para ${x.ev.depois}</small><button class="btn sm" data-act="apsug" data-i="${i}" data-edit>Aplicar</button></div>`).join('')}
  ${!base0&&d>=TODAY?`<div class="alert">${ULT.length?'Nenhuma troca resolve. Última opção:':'Nenhuma troca resolve: falta gente no quadro.'}</div>`:''}
  ${ULT.map((x,i)=>`<div class="sug"><p>${esc(x.txt)}</p><small><span class="tag t-bad">custo</span> ${x.tipo==='he'?'Hora extra':`Dobra · avisar até ${brs(addD(d,-LIM.aviso))}`}</small><button class="btn sm ghost" data-act="apsug" data-i="${base0+i}" data-edit>Aplicar</button></div>`).join('')}
  ${!base0?'<button class="btn ghost" data-act="quadro" data-edit style="margin-top:12px">Ver análise de quadro</button>':''}
  <div class="acts"><button class="btn ghost" data-act="close">Fechar</button></div>`);
}
function dlgQuadro(){
  const ss=(UI.setor?[setor(UI.setor)]:setoresL()).filter(s=>s&&gapsOf(s,monthDays(UI.mes)).length);FIX=[];
  const body=ss.map(s=>{const fx=folgaFixa(s),rf=reforco(s),i0=FIX.length;FIX.push(...fx);
    return `<section class="qd"><h3>${esc(s.nome)}: ${rf.antes} turnos descobertos</h3>
    <h4>Mudar uma folga fixa no cadastro</h4>${fx.length?fx.map((x,i)=>`<div class="sug"><p>${esc(x.txt)}</p><small>Descobertos no mês: ${x.antes} para ${x.depois}</small><button class="btn sm ghost" data-act="apfix" data-i="${i0+i}" data-edit>Aplicar</button></div>`).join(''):'<p class="mut">Nenhuma mudança de folga fixa ajuda.</p>'}
    <h4>Reforço de quadro (simulação)</h4>${rf.passos.length?`<ol>${rf.passos.map((p,i)=>`<li><b>+${i+1}:</b> ${esc(p.txt)} · descobertos ${p.g}</li>`).join('')}</ol>`:'<p class="mut">Reforço de até 3 pessoas não resolve.</p>'}</section>`}).join('')||'<p>Nenhum turno descoberto neste mês.</p>';
  open(`<h2>Folgas fixas e quadro</h2><p class="sub">${MES[UI.mes.getMonth()]} de ${UI.mes.getFullYear()}</p>${body}<div class="acts"><button class="btn ghost" data-act="close">Fechar</button></div>`);
}
function dlgFinal(){
  const ss=setoresL(),gaps=ss.flatMap(s=>gapsOf(s,monthDays(UI.mes))),v=versao(),aj=S.ajustes.filter(a=>a.lojaId===S.loja&&a.mes===mkey(UI.mes)).length;
  if(v.st==='ok'){toast(v.txt+'. Nada mudou desde então.');location.hash='entrega';return}
  open(`<h2>Finalizar escala de ${MES[UI.mes.getMonth()]}</h2><p class="sub">Kostta ${esc(loja().nome)} · versão ${v.n} · ${aj} ${aj===1?'ajuste aplicado':'ajustes aplicados'}</p>
  ${gaps.length?`<div class="alert"><b>${gaps.length} turnos continuam descobertos.</b> </div>`:'<p>Todos os turnos estão cobertos.</p>'}
  <p>A versão vai para a impressão e para o celular dos colaboradores.</p>${acts('','Finalizar')}`);
  onOk=()=>{S.versoes.push({id:uid(),lojaId:S.loja,mes:mkey(UI.mes),n:v.n,t:stamp(),sig:sig(),gaps:gaps.length});publicar(v.n,true);log(`Finalizou a escala de ${MES[UI.mes.getMonth()]} de ${loja().nome} (versão ${v.n})`);setTimeout(()=>{location.hash='entrega'},0);return true};
}
let SUGS=[],FIX=[],GAPARG=null,APL=null;
// Depois de aplicar uma sugestão: barra com Desfazer e Desfazer e ver outras opções, para comparar
function aplBar(){let b=document.getElementById('aplbar');if(!APL){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='aplbar';b.className='aplbar noprint';document.body.appendChild(b)}
  b.innerHTML=`<span><b>Aplicado:</b> ${esc(APL.txt)}</span><button class="btn sm ghost" data-act="apldesf">Desfazer</button><button class="btn sm" data-act="aplout">Desfazer e ver outras opções</button>`}
/* ---------- backup: no protótipo fica no navegador (últimos 6); no app, na nuvem ---------- */
const BKL=(()=>{const K='kostta-rh-backups',ler=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return []}};
  const vista=()=>JSON.parse(JSON.stringify({S,acessos:S.usuarios,divergencias:S.div,publicadas:[]}));
  const por=x=>{const l=[x,...ler()].slice(0,6);for(;;){try{localStorage.setItem(K,JSON.stringify(l));return}catch(e){if(l.length<2)throw new Error('sem espaço neste navegador');l.pop()}}};
  const criar=(tipo,nome)=>{const d=vista(),m=new Date().toISOString();por({id:uid(),momento:m,tipo,nome:nome||'',por:QUEM(),tamanho:JSON.stringify(d).length,resumo:{lojas:S.lojas.length,colaboradores:S.func.filter(f=>f.status==='ativo').length,acessos:S.usuarios.length,divergencias:S.div.length},dados:d})};
  return {listar:async()=>({rows:ler().map(({dados,...r})=>r),agendado:false}),criar:async(t,n)=>criar(t,n),agora:async()=>vista(),
    ler:async id=>ler().find(x=>x.id===id).dados,
    arquivo:async id=>{const x=ler().find(y=>y.id===id);return {formato:'kostta-rh-backup',versao:1,momento:x.momento,nome:x.nome,dados:x.dados}},
    importar:async f=>{if(!f.dados||!f.dados.S)throw new Error('Este arquivo não é um backup do Kostta RH.');const v=f.dados;por({id:uid(),momento:f.momento,tipo:'arquivo',nome:f.nome||'',por:QUEM(),tamanho:JSON.stringify(v).length,resumo:{lojas:v.S.lojas.length,colaboradores:v.S.func.filter(x=>x.status==='ativo').length,acessos:v.acessos.length,divergencias:v.divergencias.length},dados:v})},
    restaurar:async(id,ac)=>{const x=ler().find(y=>y.id===id);criar('antes','Antes de restaurar '+momF(x.momento));const us=S.usuarios,cp=S.copia;S=JSON.parse(JSON.stringify(x.dados.S));S.copia=cp;if(!ac)S.usuarios=us;S.hist.unshift(hE('Restaurou o backup de '+momF(x.momento)));persist()}}})();
// Vias assinadas: no protótipo ficam neste navegador (IndexedDB)
const anxDb=(modo,fn)=>new Promise((ok,ko)=>{const r=indexedDB.open('kostta-rh-anexos',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onerror=()=>ko(r.error);r.onsuccess=()=>{const q=fn(r.result.transaction('a',modo).objectStore('a'));q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}});
const ANXL={guardar:(lid,aid,blob)=>{const c=lid+'/'+aid+'-'+uid();return anxDb('readwrite',o=>o.put(blob,c)).then(()=>c)},abrir:c=>anxDb('readonly',o=>o.get(c)).then(b=>{if(!b)throw new Error('O arquivo não está neste navegador.');return b})};
const NUV=NV?{anx:nuvem.anexos,bk:nuvem.backup,pub:nuvem.publicar,divs:nuvem.divergencias,divNova:nuvem.novaDivergencia,divResolver:nuvem.resolverDivergencia}:{anx:ANXL,bk:BKL,pub:(lid,mes,rows)=>Promise.resolve(rows.length),divs:()=>S.div,
  divNova:d=>{S.div.unshift({...d,id:uid(),status:'aberta',criado_em:new Date().toISOString()});save();return Promise.resolve(true)},
  divResolver:(id,resp)=>{const x=S.div.find(v=>v.id===id);if(x){x.status='resolvida';x.resposta=resp;x.resolvido_em=new Date().toISOString();save()}return Promise.resolve(true)}};
function publicacao(n){
  const L=loja(),m=UI.mes,mes=mkey(m),ds=monthDays(m),t=stamp(),rows=[];
  for(const s of setoresL()){const rs=ds.map(d=>day(s,d));
    for(const f of ativos(s.id)){const notas=[];
      const dias=rs.map(r=>{const c=r.cells[f.id];if(!c)return null;const w=WORK.has(c.code),aj=S.aj[f.id+'|'+r.k],dd=`${DOW[r.d.getDay()]} ${brs(r.d)}`;
        if(c.moved)notas.push(`${dd}: remanejado ${NA[c.code]}`);if(aj)notas.push(`${dd}: ajuste na escala. ${aj}`);if(c.he)notas.push(`${dd}: hora extra de ${fmtMin(c.he.min)}`);
        return {d:r.k,c:c.code==='DES'?'':c.code,t:w?TURNO[c.code]:LBLP(c.code),h:w?c.hor||'':'',sg:c.hd?c.hd.sigla:'',fe:r.fe?r.fe.nome:'',mv:c.moved||aj?1:0}}).filter(Boolean);
      rows.push({func_id:f.id,mes,loja_id:L.id,setor_id:s.id,dados:{nome:f.nome,mat:f.mat,setor:s.nome,loja:L.nome,versao:n,em:t,rh:{nome:S.contatos.rh.nome,zap:S.contatos.rh.zap},dias,notas}})}}
  return rows;
}
function publicar(n,aviso){const rows=publicacao(n);NUV.pub(S.loja,mkey(UI.mes),rows).then(k=>{if(aviso)toast(`Escala publicada no celular de ${rows.length} colaboradores.`)},e=>toast('Não foi possível publicar no celular: '+((e&&e.message)||'erro')+'. Tente de novo em Entrega.'))}
const dataHora=x=>{const d=new Date(x);return isNaN(d)?'':br(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const divsLoja=()=>(NUV.divs()||[]).filter(x=>x.loja_id===S.loja);
V.divergencias=()=>{
  const xs=divsLoja(),ab=xs.filter(x=>x.status==='aberta'),rs=xs.filter(x=>x.status!=='aberta');
  const tab=(ys,res)=>`<div class="scroll"><table class="stack"><thead><tr><th>Dia</th><th>Colaborador</th><th>Setor</th><th>Divergência</th><th>${res?'Resposta do RH':'Sinalizada em'}</th><th></th></tr></thead><tbody>
  ${ys.map(x=>`<tr><td data-l="Dia" class="nw"><b>${br(x.dia)}</b> <span class="mut">${DOW[parse(x.dia).getDay()]}</span></td><td data-l="Colaborador"><b>${esc(x.nome)}</b>${x.criado_por_nome&&x.criado_por_nome.toUpperCase()!==x.nome?`<br><span class="mut" style="font-size:13px">por ${esc(x.criado_por_nome)}</span>`:''}</td><td data-l="Setor">${esc((setor(x.setor_id)||{}).nome||'')}</td><td data-l="Divergência">${esc(x.texto)}</td><td data-l="${res?'Resposta do RH':'Sinalizada em'}">${res?esc(x.resposta||'')+`<br><span class="mut" style="font-size:13px">${dataHora(x.resolvido_em)}</span>`:dataHora(x.criado_em)}</td><td class="nw" data-l=""><button class="link" data-act="divver" data-id="${x.id}">Ver na escala</button>${res?'':` &nbsp; <button class="link" data-act="divres" data-id="${x.id}" data-edit>Responder e resolver</button>`}</td></tr>`).join('')||`<tr><td colspan="6" class="mut">${res?'Nenhuma divergência resolvida.':'Nenhuma divergência aberta.'}</td></tr>`}</tbody></table></div>`;
  return `<div class="head"><div><h1>Divergências na escala de ${esc(loja().nome)}</h1></div><div class="ctl"><button class="btn ghost" data-act="divnova" data-edit>Registrar divergência</button></div></div>
  <h2 style="margin:0 0 8px">Abertas (${ab.length})</h2>${tab(ab,false)}
  <h2 style="margin:28px 0 8px">Resolvidas (${rs.length})</h2>${tab(rs.slice(0,50),true)}`;
};
function dlgDivRes(id){
  const x=divsLoja().find(v=>v.id===id);if(!x)return;
  open(`<h2>Divergência de ${esc(x.nome)}</h2><p class="sub">${DOWL[parse(x.dia).getDay()]}, ${br(x.dia)} · ${esc((setor(x.setor_id)||{}).nome||'')} · sinalizada em ${dataHora(x.criado_em)}</p>
  <p style="margin:0 0 14px;padding:12px;background:var(--soft);border-left:4px solid var(--brand)">${esc(x.texto)}</p>
  <div class="fg"><label class="full">Resposta para o colaborador (aparece no celular dele)<textarea id="resp" rows="3" placeholder="Ex.: Corrigido: sua folga passou para quinta, 17/12.">${esc(x.resposta||'')}</textarea></label></div>
  ${acts('<button class="btn ghost left" data-act="divver" data-id="'+x.id+'">Ver na escala</button>','Resolver')}`);
  onOk=()=>{const t=val('resp');if(!t)return 'Escreva a resposta para o colaborador.';NUV.divResolver(id,t).then(ok=>{render();toast(ok?'Divergência resolvida.':'Não foi possível salvar a resposta. Tente de novo.')});log(`Resolveu a divergência de ${x.nome} (${br(x.dia)})`);return true};
}
function dlgDivNova(){
  const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo').sort((a,b)=>a.nome<b.nome?-1:1);
  open(`<h2>Registrar divergência</h2><p class="sub">Para uma divergência que chegou por outro caminho, como uma conversa no WhatsApp ou na loja.</p><div class="fg">
  <label class="full">Colaborador${sel('fu',fs.map(f=>[f.id,f.nome+' · '+((setor(f.setorId)||{}).nome||'')]),fs[0]&&fs[0].id)}</label><label>Dia<input type="date" id="dd" value="${UI.dia}"></label>
  <label class="full">O que não confere<textarea id="tx" rows="3"></textarea></label></div>${acts('','Registrar')}`);
  onOk=()=>{const f=S.func.find(x=>x.id===val('fu')),d=val('dd'),t=val('tx');if(!f)return 'Escolha o colaborador.';if(!d)return 'Informe o dia.';if(!t)return 'Descreva a divergência.';
    NUV.divNova({loja_id:f.lojaId,setor_id:f.setorId,func_id:f.id,nome:f.nome,mes:d.slice(0,7),dia:d,texto:t,criado_por_nome:'RH'}).then(ok=>{render();if(!ok)toast('Não foi possível registrar. Tente de novo.')});log(`Registrou divergência de ${f.nome} (${br(d)})`);return true};
}
const ETAPAS=['Triagem','Entrevista RH','Entrevista gestor','Aprovado','Em teste','Exame ASO','Admitido','Reprovado'];
const etN=e=>ETAPAS.indexOf(e);
// c.teste={ini,res:'apto'|'nao',em,obs,u}; a loja do teste é a própria loja do candidato. c.aso={ag,lib}
function candSt(c){const t=c.teste||{},x=c.aso||{},d=k=>brs(parse(k));
  if(c.etapa==='Aprovado')return ['t-warn','Aprovado · definir teste'];
  if(c.etapa==='Em teste')return ['t-br',`Início de teste na ${lojaDe(c).nome}${t.ini?' · '+d(t.ini):''}`];
  if(c.etapa==='Exame ASO')return x.lib?['t-ok','ASO liberado · '+d(x.lib)]:x.ag?[x.ag<TK?'t-urg':'t-I','ASO agendado · '+d(x.ag)]:['t-warn','Apto · agendar ASO'];
  if(c.etapa==='Reprovado'&&t.res==='nao')return ['t-bad','Não apto no teste'];
  return null}
const candTag=c=>{const x=candSt(c);return x?`<span class="tag ${x[0]}">${esc(x[1])}</span>`:''};
const setDe=lid=>S.setores.filter(s=>s.lojaId===lid);
// Ao mudar de loja, mantém o setor de mesmo nome
const setIgual=(lid,sid)=>{const n=(setor(sid)||{}).nome,xs=setDe(lid);return (xs.find(s=>s.id===sid)||xs.find(s=>n&&s.nome.trim().toLowerCase()===n.trim().toLowerCase())||xs[0]||{}).id||''};
const logC=(c,m)=>{LJH=c.lojaId;log(m);LJH=''};
const campTeste=(c,depois)=>{const ls=visLojas(),l=depois?'':ls.some(x=>x.id===c.lojaId)?c.lojaId:ls[0].id;
  return `<label>Início de teste na loja${sel('tloj',[...(depois?[['','Definir depois']]:[]),...ls.map(x=>[x.id,x.nome])],l)}</label><label>Setor do teste${sel('tset',setDe(l||c.lojaId).map(s=>[s.id,s.nome]),c.setorId)}</label><label>Data de início<input type="date" id="tini" value="${TK}"></label>`};
function iniTeste(c){const l=val('tloj'),d=val('tini');if(!l)return 'Escolha a loja do teste.';if(!d)return 'Informe a data de início do teste.';
  c.lojaId=l;c.setorId=val('tset')||setIgual(l,c.setorId);c.teste={ini:d};delete c.aso;c.etapa='Em teste';logC(c,`Início de teste de ${c.nome} na ${lojaDe(c).nome} em ${br(d)}`);return ''}
function candPasso(c){
  const t=c.teste||{},x=c.aso||{},bt=(a,l,g)=>`<button class="btn sm${g?' ghost':''}" data-act="${a}" data-id="${c.id}">${l}</button>`;
  const cx=(tit,h,bs)=>`<fieldset class="passo" data-edit="cand_ed"><legend>${tit}</legend><div class="fg">${h}</div><div class="ctl">${bs}</div></fieldset>`;
  if(c.etapa==='Aprovado')return cx('Início de teste',campTeste(c),bt('cteste','Confirmar início de teste'));
  if(c.etapa==='Em teste')return cx('Resultado do teste',`<label>Data do agendamento do ASO<input type="date" id="asod"></label><label>Observação do teste<input type="text" id="tobs"></label>`,bt('capto','Apto para o ASO')+bt('cnapto','Não apto',1));
  if(c.etapa==='Exame ASO'&&!x.lib)return cx('Exame ASO',`<label>Data do agendamento<input type="date" id="asod" value="${x.ag||''}"></label>${x.ag?`<label>Data da liberação<input type="date" id="asol" value="${TK}"></label>`:''}`,bt('casoag',x.ag?'Alterar agendamento':'Salvar agendamento',!!x.ag)+(x.ag?bt('casolib','ASO liberado'):''));
  return ''}
const candHist=c=>{const t=c.teste,x=c.aso||{};return t?[[t.ini,'Início de teste na '+lojaDe(c).nome],t.res&&[t.em,t.res==='apto'?'Apto para o ASO':'Não apto no teste',t.obs],x.ag&&[x.ag,'ASO agendado'],x.lib&&[x.lib,'ASO liberado']].filter(Boolean):[]};
V.candidatos=()=>{
  const cs=S.cand.filter(c=>naTela(c.lojaId)),rede=!S.loja;
  const vagasDe=lid=>setDe(lid).map(s=>({s,n:s.quadro-ativos(s.id).length+expLista().filter(([f,e])=>f.setorId===s.id&&e.dec==='nao').length})).filter(v=>v.n>0);
  const vTxt=vs=>vs.map(v=>`${esc(v.s.nome)} ${v.n}`).join(' · ');
  const card=c=>{const ul=c.ent.at(-1);return `<button class="cc" data-act="cand" data-id="${c.id}"><b>${esc(c.nome)}</b>${candTag(c)}<small>${rede?esc(lojaDe(c).nome)+' · ':''}${esc(setor(c.setorId)?.nome||'')} · ${TURNO[c.turno]}${c.dom?' · domingos':''}</small><small>${ul?`${ul.tipo}: ${br(ul.data)}${ul.nota?` · nota ${ul.nota}`:''} · ${esc(ul.res)}`:'Sem entrevistas ainda'}</small></button>`};
  const vg=rede?visLojas().map(l=>[l,vagasDe(l.id)]).filter(x=>x[1].length):[],vs=rede?[]:vagasDe(S.loja);
  const fim=(e,tit)=>{const xs=cs.filter(c=>c.etapa===e);return xs.length?`<details class="cfim"><summary>${tit} (${xs.length})</summary><div class="kan">${xs.map(card).join('')}</div></details>`:''};
  return `<div class="head"><div><h1>Candidatos${rede?'':' de '+esc(loja().nome)}</h1></div><div class="ctl"><button class="btn" data-act="cand" data-edit>Novo candidato</button></div></div>
  ${rede?(vg.length?`<details class="cfim vg"><summary>Vagas abertas (${vg.reduce((n,x)=>n+x[1].reduce((m,v)=>m+v.n,0),0)})</summary>${vg.map(([l,x])=>`<p><b>${esc(l.nome)}:</b> ${vTxt(x)}</p>`).join('')}</details>`:''):`<p style="margin:0 0 18px">${vs.length?'<b>Vagas abertas:</b> '+vTxt(vs):'<span class="mut">Nenhuma vaga aberta pelo quadro desta loja.</span>'}</p>`}
  <div class="kan">${ETAPAS.slice(0,6).map(e=>{const xs=cs.filter(c=>c.etapa===e);return `<div class="col"><h3><span>${e}</span><span class="mut">${xs.length}</span></h3>${xs.map(card).join('')||'<p class="mut" style="font-size:14px">Ninguém nesta etapa.</p>'}</div>`}).join('')}</div>
  ${fim('Admitido','Admitidos')}${fim('Reprovado','Reprovados')}`;
};
function dlgCand(id){
  const c=S.cand.find(x=>x.id===id)||{nome:'',tel:'',lojaId:S.loja,setorId:S.loja?setoresL()[0]?.id:'',turno:'A',etapa:'Triagem',origem:'Site de vagas',dom:true,obs:'',ent:[],criado:TK};
  const f=c.funcId&&S.func.find(x=>x.id===c.funcId);
  open(`<h2>${id?esc(c.nome):'Novo candidato'}</h2><p class="sub">${id?`${esc(lojaDe(c).nome)} · cadastrado em ${br(c.criado)} · etapa ${esc(c.etapa)}`:S.loja?esc(loja().nome):''}</p>${id&&candTag(c)?`<p class="cst">${candTag(c)}</p>`:''}${id?candPasso(c):''}<p class="err" id="errp" style="min-height:0"></p><div class="fg">
  <label class="full">Nome<input type="text" id="nome" value="${esc(c.nome)}"></label>
  ${visLojas().length>1?`<label class="full">${c.teste?'Loja do teste':'Loja da vaga'}${sel('cloj',[...(c.lojaId?[]:[['','Escolha a loja']]),...visLojas().map(l=>[l.id,l.nome])],c.lojaId)}</label>`:''}
  <label>Telefone<input type="text" id="tel" inputmode="tel" value="${esc(c.tel)}"></label><label>Origem${sel('ori',['Site de vagas','Indicação','Currículo na loja','Redes sociais','Outro'].map(x=>[x,x]),c.origem)}</label>
  <label>Vaga: setor${sel('set',setDe(c.lojaId).map(s=>[s.id,s.nome]),c.setorId)}</label><label>Turno pretendido${sel('tur',turnos,c.turno)}</label>
  <label>Etapa${sel('eta',ETAPAS.filter(e=>e===c.etapa||etN(e)<4||e==='Reprovado'||e==='Em teste'&&c.teste||e==='Exame ASO'&&c.aso).map(x=>[x,x]),c.etapa)}</label><label class="chk"><input type="checkbox" id="dom"${c.dom?' checked':''}>Disponível aos domingos</label>
  <label class="full">Observações<input type="text" id="obs" value="${esc(c.obs)}"></label></div>
  ${candHist(c).length?`<h3 style="margin-top:20px">Teste e ASO</h3><ul class="ents">${candHist(c).map(([d,n,o])=>`<li><b>${d?br(d):''} · ${esc(n)}</b>${o?`<small>${esc(o)}</small>`:''}</li>`).join('')}</ul>${(c.aso||{}).lib&&!f?`<button class="link" data-act="casodes" data-id="${c.id}" data-edit="cand_ed">Desfazer liberação do ASO</button>`:''}`:''}
  ${id?`<h3 style="margin-top:20px">Entrevistas</h3><ul class="ents">${c.ent.map(x=>`<li><b>${br(x.data)} · ${esc(x.tipo)}</b> · ${esc(x.quem)}${x.nota?` · nota ${x.nota} de 5`:''} · ${esc(x.res)}<small>${esc(x.parecer)}</small></li>`).join('')||'<li class="mut">Nenhuma entrevista registrada.</li>'}</ul>
  <fieldset style="margin-top:12px" data-edit="cand_ed"><legend>Registrar entrevista</legend><div class="fg"><label>Data<input type="date" id="ed" value="${TK}"></label><label>Tipo${sel('et',[['Entrevista RH','Entrevista RH'],['Entrevista gestor','Entrevista gestor'],['Teste prático','Teste prático']],'Entrevista RH')}</label>
  <label>Entrevistador<input type="text" id="eq" value="Fábio"></label><label>Nota${sel('en',[[0,'Sem nota'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']],0)}</label>
  <label>Resultado${sel('er',['Segue para o gestor','Aprovado','Reprovado','Agendada','Banco de talentos'].map(x=>[x,x]),'Segue para o gestor')}</label><label class="full">Parecer<input type="text" id="ep"></label>${etN(c.etapa)<3||c.etapa==='Reprovado'?`<div class="full fg" id="wteste" hidden>${campTeste(c,true)}</div>`:''}</div><button class="btn sm ghost" data-act="addent" data-id="${c.id}" style="margin-top:10px">Adicionar ao histórico</button></fieldset>`:''}
  ${f?`<p class="mut" style="margin-top:14px">Admitido como funcionário: ${esc(f.nome)}.</p>`:''}
  ${acts(id&&c.etapa==='Exame ASO'&&(c.aso||{}).lib&&!f?`<button class="btn red left" data-act="admitir" data-id="${c.id}" data-edit>Admitir</button>`:'')}`);
  onOk=()=>{const o={nome:val('nome').toUpperCase(),tel:val('tel'),origem:val('ori'),setorId:val('set'),turno:val('tur'),etapa:val('eta'),dom:dlg.querySelector('#dom').checked,obs:val('obs'),lojaId:dlg.querySelector('#cloj')?val('cloj'):c.lojaId||S.loja||visLojas()[0].id};
    if(!o.nome)return 'Informe o nome.';if(!o.lojaId)return 'Escolha a loja.';
    if(id){if(o.etapa!==c.etapa&&o.etapa!=='Reprovado'){if(etN(o.etapa)<4){delete c.teste;delete c.aso}else if(o.etapa==='Em teste'){c.teste={ini:c.teste.ini};delete c.aso}}Object.assign(c,o)}else S.cand.push({...c,...o,id:uid()});
    logC(o,`${id?'Atualizou':'Cadastrou'} o candidato ${o.nome}`);return true};
}
// Passos do candidato: teste na loja, apto ou não, agendamento e liberação do ASO
function candAcao(a,id){
  const c=S.cand.find(x=>x.id===id);if(!c)return;let er='',msg='';
  if(a==='cteste'){er=iniTeste(c);msg='Início de teste registrado.'}
  else if(a==='capto'||a==='cnapto'){const ok=a==='capto',ag=val('asod');c.teste={...c.teste,res:ok?'apto':'nao',em:TK,obs:val('tobs'),u:QUEM()};
    if(ok){c.etapa='Exame ASO';c.aso=ag?{ag}:{}}else c.etapa='Reprovado';
    logC(c,ok?`${c.nome} apto para o ASO${ag?', agendado para '+br(ag):''}`:`${c.nome} não apto no teste`);msg=ok?(ag?'ASO agendado.':'Apto. Falta agendar o ASO.'):'Registrado como não apto.'}
  else if(a==='casoag'){const d=val('asod');if(!d)er='Informe a data do agendamento do ASO.';else{c.aso={...c.aso,ag:d};logC(c,`ASO de ${c.nome} agendado para ${br(d)}`);msg='ASO agendado.'}}
  else if(a==='casolib'){const d=val('asol');if(!d)er='Informe a data da liberação do ASO.';else if(d>TK)er='A liberação não pode ter data futura.';else{c.aso={...c.aso,lib:d};logC(c,`ASO de ${c.nome} liberado em ${br(d)}`);msg='ASO liberado. Já pode admitir.'}}
  else if(a==='casodes'){delete c.aso.lib;logC(c,`Desfez a liberação do ASO de ${c.nome}`);msg='Liberação desfeita.'}
  if(er){$('#errp').textContent=er;return}
  save();dlgCand(id);render();toast(msg)}
function zapLink(txt,num){const d=String(num||'').replace(/\D/g,'');return 'https://wa.me/'+(d?(d.length<=11?'55'+d:d):'')+'?text='+encodeURIComponent(txt)}
// Atalho da experiência (Escala do mês, Painel e Colaboradores): decidir e avisar RH e Diretoria pelo WhatsApp
function expMsg(f,e,dec){const s=setor(f.setorId)||{nome:''},p=dec?dec.p:e.etapa,V=expVenc(f,p),dv=dec?dec.dec:e.dec;
  const d=dv==='efetivado'?'decisão: EFETIVAR.':dv==='renovado'?`decisão: RENOVAR até ${p+30} dias (${br(expVenc(f,p+30))}).`:dv==='nao'?`decisão: NÃO RENOVAR. Último dia: ${br(V)}.`:'ainda sem decisão.';
  return `Kostta RH · ${lojaDe(f).nome}\nPeríodo de experiência de ${p} dias de ${f.nome} (${s.nome}, admissão ${br(f.adm)}) vence em ${br(V)}: ${d}`}
// Lista única dos próximos vencimentos, de todas as lojas que a pessoa vê, por período (formato do Fábio, 28/12).
// Entram os sem decisão que vencem no prazo do aviso ou já venceram; quem abriu o aviso entra sempre, e a lista vai até a data dele.
const nomeMsg=n=>n.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (Da|Das|De|Do|Dos|E)(?= )/g,m=>m.toLowerCase());
function expMsgLista(e0){
  const ids=visLojas().map(l=>l.id),ate=Math.max(LIM.exp,e0?e0.dias:0);
  const xs=S.func.filter(f=>ids.includes(f.lojaId)&&f.status==='ativo').map(f=>[f,expInfo(f)]).filter(([,e])=>e&&e.dec==='pendente'&&e.dias<=ate).sort((a,b)=>a[1].venc-b[1].venc||a[0].nome.localeCompare(b[0].nome,'pt-BR'));
  return 'Seguem os próximos vencimentos de experiência:\n'+EXP_P.map(p=>{const g=xs.filter(([,e])=>e.etapa===p);return g.length?`${p} dias:\n`+g.map(([f,e])=>`* ${nomeMsg(nomeC(f))} ${brs(e.venc)} (${lojaDe(f).nome.replace(/^Loja/,'loja')})${e.dias<0?' - vencido':''}`).join('\n'):''}).filter(Boolean).join('\n\n')}
function dlgExp(fid,dec){
  const f=S.func.find(x=>x.id===fid);if(!f)return;const e=expInfo(f);
  if(!e&&!dec){toast('Este colaborador não está mais em experiência.');return}
  const s=setor(f.setorId)||{nome:''},im=e?impactoExp(f):{extra:0},rh=S.contatos.rh,di=S.contatos.dir,txt=!dec&&e.dec==='pendente'?expMsgLista(e):expMsg(f,e,dec);
  const linha=p=>{const v=(f.exp||{})['d'+p],V=expVenc(f,p),h=((f.exp||{}).hist||[]).filter(x=>x.p===p).at(-1);return `<tr><th>${p} dias</th><td class="nw">${br(V)}</td><td>${v==='renovado'?'<span class="tag t-ok">Renovado</span>':v==='efetivado'?'<span class="tag t-ok">Efetivado</span>':v==='nao'?'<span class="tag t-bad">Não renovar</span>':e&&e.etapa===p?`<span class="tag ${urg(e).cls}">${urg(e).txt}</span>`:'<span class="mut">Pendente</span>'}${h?` <span class="mut" style="font-size:13px">em ${br(h.t)} por ${esc(h.u)}</span>`:''}</td></tr>`};
  const bt=(nome,num,cad)=>`<a class="btn ${num?'red':'ghost'}" href="${zapLink(txt,num)}" target="_blank" rel="noopener" data-act="zapopen" data-zap="1">Enviar para ${esc(nome)}</a>${num?'':`<span class="mut" style="font-size:13px">Sem número cadastrado: no WhatsApp, escolha a conversa.${UI.perfil==='editor'?` <button class="link" data-act="${cad}">Cadastrar número</button>`:''}</span>`}`;
  open(`<h2>Experiência · ${esc(f.nome)}</h2><p class="sub">${esc(s.nome)} · ${esc(lojaDe(f).nome)} · admissão ${br(f.adm)}</p>
  <table class="explin"><tbody>${EXP_P.map(linha).join('')}</tbody></table>
  ${e&&e.dec==='pendente'&&!dec?`<p style="margin:14px 0 6px"><b>Decisão do período de ${e.etapa} dias:</b> ${expDecTxt(e.etapa)}. ${im.extra>0?`Se sair, ${im.extra} ${im.extra>1?'turnos ficam':'turno fica'} abaixo do mínimo no setor nos 30 dias seguintes.`:'Se sair, a cobertura do setor não muda.'}</p>
  <div class="ctl"><button class="btn" data-act="expdec" data-id="${f.id}" data-v="ok">${expAcao(e.etapa)}</button><button class="btn ghost" data-act="expdec" data-id="${f.id}" data-v="nao">Não renovar</button></div>`:''}
  ${dec?`<div class="alert ok" style="margin-top:14px"><b>Decisão registrada.</b> Agora avise o RH e a Diretoria.</div>`:''}
  <h4 style="margin:16px 0 4px">Aviso pelo WhatsApp</h4>
  <textarea id="ztxt" rows="${Math.max(3,Math.min(14,txt.split('\n').length+1))}" aria-label="Mensagem">${esc(txt)}</textarea>
  <div class="zaps zap2"><div>${bt(rh.nome||'RH',rh.zap,'contrh')}</div><div>${bt(di.nome||'Diretoria',di.zap,'contdir')}</div></div>
  <div class="acts">${e&&e.dec==='nao'&&!dec?`<button class="btn ghost left" data-act="expdec" data-id="${f.id}" data-v="pendente">Voltar para pendente</button>`:''}<button class="btn ghost" data-act="zapcopy">Copiar mensagem</button><button class="btn ghost" data-act="close">Fechar</button></div>`);
}
function dlgZap(titulo,txt,lojaId){
  const L=S.lojas.find(l=>l.id===lojaId)||loja(),dst=[S.contatos.dir.nome,L.ger.nome];
  open(`<h2>${esc(titulo)}</h2><p class="sub">Revise a mensagem, abra o WhatsApp, escolha o destino e envie.</p>
  <textarea id="ztxt" aria-label="Mensagem">${esc(txt)}</textarea>
  <p style="margin:12px 0 0;font-size:15px"><b>Enviar para:</b> ${dst.map(esc).join(' e ')}</p>
  <div class="zaps"><a class="btn red" id="zbtn" href="${zapLink(txt)}" target="_blank" rel="noopener" data-act="zapopen">Abrir o WhatsApp</a><button class="btn ghost" data-act="zapcopy">Copiar mensagem</button></div>
  <ol class="mut" style="font-size:14px;margin:12px 0 0;padding-left:20px"><li>Abrir o WhatsApp com a mensagem pronta.</li><li>Escolher a conversa da Diretoria ou da gerência.</li><li>Enviar. Repita para o segundo destino.</li></ol>
  <div class="acts"><button class="btn ghost" data-act="close">Fechar</button></div>`);
}
function dlgContDir(){
  open(`<h2>Destinos das notificações</h2><div class="fg"><label class="full">Diretoria<input type="text" id="nome" value="${esc(S.contatos.dir.nome)}"></label><label class="full">WhatsApp da Diretoria com DDD (opcional)<input type="text" id="zap" inputmode="tel" placeholder="(11) 91234-5678" value="${esc(S.contatos.dir.zap?fmtZap(S.contatos.dir.zap):'')}"></label></div>${acts()}`);
  onOk=()=>{const d=val('zap').replace(/\D/g,'');if(d&&!/^(55)?\d{10,11}$/.test(d))return 'Informe o número com DDD, por exemplo (11) 91234-5678.';S.contatos.dir={nome:val('nome')||'Diretoria',zap:d?(d.length<=11?'55'+d:d):''};log('Atualizou o destino da Diretoria');return true};
}

function limparLoja(lid,tudo){
  const fids=new Set(S.func.filter(f=>f.lojaId===lid).map(f=>f.id));
  S.func=S.func.filter(f=>!fids.has(f.id));
  Object.keys(S.occ).forEach(k=>{if(fids.has(k.split('|')[0]))delete S.occ[k]});
  [S.he,S.aj].forEach(o=>Object.keys(o).forEach(k=>{if(fids.has(k.split('|')[0]))delete o[k]}));
  S.ajustes=S.ajustes.filter(x=>x.lojaId!==lid);S.versoes=S.versoes.filter(x=>x.lojaId!==lid);
  S.cand=S.cand.filter(c=>c.lojaId!==lid);
  if(tudo){S.adv=S.adv.filter(x=>x.lojaId!==lid);S.org=S.org.filter(x=>x.lojaId!==lid);S.setores=S.setores.filter(x=>x.lojaId!==lid);S.lojas=S.lojas.filter(x=>x.id!==lid);S.fer=S.fer.filter(f=>f.lojas!==lid)}
}
let DL=null;try{window.claude&&window.claude.use&&window.claude.use('downloads').then(d=>{DL=d},()=>{})}catch(e){}
function baixar(nome,txt){const u=URL.createObjectURL(new Blob([txt],{type:'application/json'}));const x=document.createElement('a');x.href=u;x.download=nome;document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const salvarArq=(nome,txt)=>DL?DL.save({filename:nome,data:txt}).then(()=>true,()=>{toast('Download cancelado.');return false}):Promise.resolve(baixar(nome,txt)).then(()=>true);
function novoInicio(){S.loja='';UI.ljD='';if(UI.rx)UI.rx.loja='';if(UI.hp)UI.hp.loja='';UNDO=[];SNAP=null;DIRTY=0;UI.setor='';UI.fsetor='';UI.colab='';UI.busca=''}
function dlgDados(){
  const ls=S.lojas,nf=S.func.length;
  open(`<h2>Zerar ou restaurar dados</h2>
  <div class="dados">
  <section><h3>Cópia dos dados</h3><p>${ls.length} ${ls.length===1?'loja':'lojas'}, ${S.setores.length} setores, ${nf} funcionários.</p><div class="ctl"><button class="btn ghost sm" data-act="exportar">Baixar cópia</button><label class="btn ghost sm" style="cursor:pointer">Carregar cópia<input type="file" id="impfile" hidden></label></div></section>
  ${ls.length?`<section><h3>Limpar uma loja</h3><div class="fg"><label class="full">Loja${sel('dl',[['','Escolha a loja'],...ordLojas(ls).map(l=>[l.id,l.nome])],'')}</label></div><div class="ctl"><button class="btn ghost sm" data-act="dzfunc">Tirar os funcionários</button><button class="btn ghost sm" data-act="dzloja">Excluir a loja</button></div></section>`:''}
  <section class="perigo"><h3>Zerar tudo</h3><p>Apaga lojas, setores, funcionários, escalas, ajustes, versões, candidatos e histórico.</p><label class="chk"><input type="checkbox" id="kfer" checked> Manter os feriados cadastrados</label><div class="ctl"><button class="btn red sm" data-act="zerar">Zerar tudo</button></div></section>
  <section><h3>Dados de exemplo</h3><p>Volta para as Lojas 01, 03 e 07 com os dados da planilha.</p><div class="ctl"><button class="btn ghost sm" data-act="reset">Restaurar exemplo</button></div></section>
  </div><p class="err" id="err"></p><div class="acts"><button class="btn ghost" data-act="close">Fechar</button></div>`);
}
function confirma(b,txt){if(b.dataset.ok)return true;b.dataset.ok='1';b.dataset.lab=b.textContent;b.textContent=txt;b.classList.add('red');setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=b.dataset.lab;if(b.dataset.act!=='zerar')b.classList.remove('red')}},5000);return false}
const CAT={folga:'Folga regular',aus:'Falta, atestado ou férias',quadro:'Turno menor que o mínimo'};
let resumo='';
V.relatorio=()=>{
  const st=monthStats(UI.mes,perDays()),ss=setoresL(),mv=st.ev.filter(e=>e.kind==='mv'),gp=st.ev.filter(e=>e.kind==='gap');
  const mes=perTxt();
  const linhas=ss.map(s=>{const m=mv.filter(e=>e.s===s),g=gp.filter(e=>e.s===s);const gt={};g.forEach(e=>gt[e.t]=(gt[e.t]||0)+1);
    const leitura=g.length?`${Object.entries(gt).map(([t,n])=>`${TURNO[t]} abaixo do mínimo em ${n} ${n>1?'dias':'dia'}`).join('; ')}. Indica falta de pessoas no quadro do setor.`:m.length?'Coberto com remanejamentos.':'Sem remanejamentos.';
    return {s,m,g,leitura,folga:m.filter(e=>e.cat==='folga').length,aus:m.filter(e=>e.cat==='aus').length,quadro:m.filter(e=>e.cat==='quadro').length}});
  const pess={};mv.forEach(e=>{const p=pess[e.f.id]||(pess[e.f.id]={f:e.f,s:e.s,A:0,F:0,folga:0,aus:0});p[e.t]++;p[e.cat==='aus'?'aus':'folga']++});
  const pl=Object.values(pess).sort((a,b)=>(b.A+b.F)-(a.A+a.F));
  resumo=`Kostta ${loja().nome}: remanejamentos e cobertura, ${mes}\n\n`+linhas.map(l=>`${l.s.nome}: ${l.m.length} remanejamentos (${l.folga} por folga regular, ${l.aus} por falta/atestado/férias${l.quadro?`, ${l.quadro} por turno menor que o mínimo`:''}). ${l.leitura}`).join('\n')+`\n\nColaboradores mais remanejados: `+pl.slice(0,5).map(p=>`${nomeC(p.f)} (${p.A+p.F})`).join(', ')+'.';
  return `<div class="head"><div><h1>Remanejamentos e cobertura ${perDe()}</h1></div>
  <div class="ctl">${perNav()}<button class="btn ghost" data-act="copiar">Copiar resumo</button><button class="btn" data-act="zaprel">Enviar por WhatsApp</button></div></div>
  <div class="kpis"><div class="kpi"><b>${mv.length}</b><span>Remanejamentos</span></div><div class="kpi"><b>${mv.filter(e=>e.cat==='folga').length}</b><span>Por folga regular</span></div><div class="kpi"><b>${mv.filter(e=>e.cat==='aus').length}</b><span>Por falta, atestado ou férias</span></div><div class="kpi${gp.length?' bad':''}"><b>${gp.length}</b><span>Turnos descobertos</span></div><div class="kpi"><b>${S.ajustes.filter(a=>a.lojaId===S.loja&&perMeses().includes(a.mes)&&['he','dobra'].includes(a.tipo)).length}</b><span>Horas extras</span></div></div>
  ${(()=>{const ds=perDays(),q=ss.flatMap(s=>quebras(s,ds.map(d=>day(s,d)),day(s,addD(ds[0],-1))).map(x=>({...x,s})));return q.length?`<div class="alert"><b>Descanso menor que ${LIM.inter}h entre jornadas (${q.length}):</b> ${q.slice(0,8).map(x=>`${esc(nomeC(x.f))} (${esc(x.s.nome)}) em ${brs(x.d)}, ${fmtMin(x.m)}`).join('; ')}${q.length>8?` e mais ${q.length-8}`:''}.</div>`:''})()}
  <h2>Por setor</h2><div class="scroll" style="margin:10px 0 32px"><table class="stack"><thead><tr><th>Setor</th><th class="num">Quadro</th><th class="num">Remanejamentos</th><th class="num">Por folga</th><th class="num">Por ausência</th><th class="num">Turnos descobertos</th><th>Leitura</th></tr></thead><tbody>
  ${linhas.map(l=>`<tr><td data-l="Setor"><b>${esc(l.s.nome)}</b></td><td class="num" data-l="Quadro">${ativos(l.s.id).length}/${l.s.quadro}</td><td class="num" data-l="Remanejamentos">${l.m.length}</td><td class="num" data-l="Por folga">${l.folga}</td><td class="num" data-l="Por ausência">${l.aus}</td><td class="num" data-l="Turnos descobertos">${l.g.length?`<span class="tag t-bad">${l.g.length}</span>`:'0'}</td><td data-l="Leitura"${l.g.length?' style="color:var(--red);font-weight:600"':''}>${esc(l.leitura)}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="events"><section><h2>Colaboradores remanejados</h2><div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>Colaborador</th><th>Setor</th><th class="num">Para abertura</th><th class="num">Para fechamento</th><th class="num">Total</th></tr></thead><tbody>
  ${pl.map(p=>`<tr><td data-l="Colaborador"><b>${esc(nomeC(p.f))}</b></td><td data-l="Setor">${esc(p.s.nome)}</td><td class="num" data-l="Para abertura">${p.A}</td><td class="num" data-l="Para fechamento">${p.F}</td><td class="num" data-l="Total"><b>${p.A+p.F}</b></td></tr>`).join('')||'<tr><td colspan="5" class="mut">Ninguém remanejado neste período.</td></tr>'}</tbody></table></div></section>
  <section><h2>Dia a dia</h2><ul class="list">${st.ev.sort((a,b)=>a.d-b.d).map(e=>`<li><span>${DOW[e.d.getDay()]} ${brs(e.d)}</span><span><b>${esc(e.s.nome)}</b> · ${esc(e.txt)} <span class="tag ${e.kind==='gap'?'t-bad':'t-mut'}">${e.kind==='gap'?'Descoberto':CAT[e.cat]}</span></span></li>`).join('')||'<li>Nada neste período.</li>'}</ul></section></div>`;
};
V.experiencia=()=>{
  const m0=new Date(TODAY.getFullYear(),TODAY.getMonth(),1);
  const R=UI.rx=UI.rx||{ini:key(m0),fim:key(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0)),loja:'',f:'per',v:'res'};
  const I=parse(R.ini),F=parse(R.fim),vl=visLojas();ljRel(R);const det=R.v==='det';const todas=R.loja==='all',lids=todas?vl.map(l=>l.id):[R.loja];
  const all=S.func.filter(f=>lids.includes(f.lojaId)&&f.exp&&f.adm).map(f=>({f,a:parse(f.adm),sd:expSaida(f),e:f.status==='ativo'?expInfo(f):null})).sort((x,y)=>x.a-y.a||(x.f.nome<y.f.nome?-1:1));
  const em=(x,d0,d1)=>x.a<=d1&&(!x.sd||x.sd.d>=d0),saiu=(x,d0,d1)=>x.sd&&x.sd.d>=d0&&x.sd.d<=d1;
  const L={per:all.filter(x=>em(x,I,F)),ent:all.filter(x=>x.a>=I&&x.a<=F),sai:all.filter(x=>saiu(x,I,F)),fim:all.filter(x=>x.a<=F&&(!x.sd||x.sd.d>F))};
  const nt=t=>L.sai.filter(x=>x.sd.tipo===t).length;
  const meses=[];for(let d=new Date(I.getFullYear(),I.getMonth(),1);d<=F;d=new Date(d.getFullYear(),d.getMonth()+1,1)){const a=d<I?I:d,b0=new Date(d.getFullYear(),d.getMonth()+1,0),b=b0>F?F:b0;
    const s=all.filter(x=>saiu(x,a,b));meses.push({a,b,ini:all.filter(x=>x.a<a&&(!x.sd||x.sd.d>=a)).length,ent:all.filter(x=>x.a>=a&&x.a<=b).length,ef:s.filter(x=>x.sd.tipo==='efet').length,nao:s.filter(x=>x.sd.tipo==='nao').length,des:s.filter(x=>x.sd.tipo==='desl').length,fim:all.filter(x=>x.a<=b&&(!x.sd||x.sd.d>b)).length})}
  const st=p=>x=>{const v=x.f.exp['d'+p],V=expVenc(x.f,p);if(v==='renovado')return `<span class="tag t-ok">Renovado</span>`;if(v==='efetivado')return `<span class="tag t-ok">Efetivado</span>`;if(v==='nao')return `<span class="tag t-bad">Não renovado</span>`;if(x.sd)return '<span class="mut">—</span>';if(x.e&&x.e.etapa===p)return `<span class="tag ${urg(x.e).cls}">${br(V)}</span>`;return `<span class="mut">${br(V)}</span>`};
  const sit=x=>x.sd?`${esc(x.sd.txt)} em ${br(x.sd.d)}`:x.e?`Em experiência: período de ${x.e.etapa} dias ${x.e.dias<0?'venceu':'vence'} em ${br(x.e.venc)}${x.e.dias<0?', sem decisão':''}`:'Em experiência';
  const tabs=[['per','No período',L.per.length],['ent','Entraram',L.ent.length],['sai','Saíram',L.sai.length],['fim','Em experiência no fim',L.fim.length]];
  const rows=L[R.f]||L.per,lnome=id=>(S.lojas.find(l=>l.id===id)||{nome:''}).nome;
  const atalho=[['mes','Este mês'],['ant','Mês anterior'],['tri','Últimos 3 meses'],['ano','Este ano'],['anoant','Ano passado']];
  return `<div class="head"><div><h1>Relatório de experiência</h1></div>
  ${R.loja?'<div class="ctl"><button class="btn ghost" data-act="rxzap">Enviar resumo pelo WhatsApp</button><button class="btn" data-act="print">Imprimir ou salvar em PDF</button></div>':''}</div>
  <div class="pimp noprint"><b>Período</b>${atalho.map(([k,l])=>`<button class="btn ghost sm" data-act="rxper" data-v="${k}">${l}</button>`).join('')}<span class="pform"><label>De<input type="date" id="rxini" value="${R.ini}"></label><label>Até<input type="date" id="rxfim" value="${R.fim}"></label><button class="btn ghost sm" data-act="rxaplicar">Aplicar</button></span></div>
  ${vl.length>1?`<div class="pimp noprint ljbar"><label>Loja${selLj('rxloja',R.loja,true)}</label></div>`:''}`+(!R.loja?semLoja():`
  <p class="rxtit"><b>${todas?'Todas as lojas':esc(lojaNome(R.loja))}</b> · ${br(R.ini)} a ${br(R.fim)} · emitido em ${br(TK)}</p>
  <div class="ctl noprint" role="group" aria-label="Formato do relatório" style="margin:0 0 12px">${[['res','Resumido'],['det','Detalhado']].map(([k,l])=>`<button class="seg${(det?'det':'res')===k?' on':''}" data-act="rxv" data-v="${k}" aria-pressed="${(det?'det':'res')===k}">${l}</button>`).join('')}</div>`+(!det?rxCurto(L,todas):`
  <div class="kpis"><div class="kpi"><b>${L.per.length}</b><span>Estiveram em experiência no período</span></div><div class="kpi"><b>${L.ent.length}</b><span>Entraram (admitidos)</span></div><div class="kpi"><b>${L.sai.length}</b><span>Saíram: ${nt('efet')} efetivados, ${nt('nao')} não renovados, ${nt('desl')} desligados</span></div><div class="kpi"><b>${L.fim.length}</b><span>Em experiência em ${br(R.fim)}</span></div></div>
  <section><h2>Mês a mês</h2><div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Mês</th><th class="num">No início</th><th class="num">Entraram</th><th class="num">Efetivados</th><th class="num">Não renovados</th><th class="num">Desligados</th><th class="num">No fim</th></tr></thead><tbody>
  ${meses.map(m=>`<tr><td data-l="Mês"><b>${MES[m.a.getMonth()].replace(/^./,c=>c.toUpperCase())} ${m.a.getFullYear()}</b>${m.a.getDate()>1||m.b.getDate()!==new Date(m.b.getFullYear(),m.b.getMonth()+1,0).getDate()?` <span class="mut" style="font-size:13px">${brs(m.a)} a ${brs(m.b)}</span>`:''}</td><td class="num" data-l="No início">${m.ini}</td><td class="num" data-l="Entraram">${m.ent}</td><td class="num" data-l="Efetivados">${m.ef}</td><td class="num" data-l="Não renovados">${m.nao}</td><td class="num" data-l="Desligados">${m.des}</td><td class="num" data-l="No fim"><b>${m.fim}</b></td></tr>`).join('')}</tbody></table></div></section>
  <section style="margin-top:28px"><h2>Colaboradores</h2><div class="ctl noprint" style="margin:8px 0 10px"><div style="display:flex;flex-wrap:wrap">${tabs.map(([k,l,n])=>`<button class="seg${R.f===k?' on':''}" data-act="rxf" data-v="${k}">${l} (${n})</button>`).join('')}</div></div>
  <p class="rxtit only-print"><b>${tabs.find(t=>t[0]===R.f)[1]}</b></p>
  <div class="scroll"><table class="stack"><thead><tr><th>Nome</th>${todas?'<th>Loja</th>':''}<th>Setor</th><th>Admissão</th><th>30 dias</th><th>60 dias</th><th>90 dias</th><th>Situação</th></tr></thead><tbody>
  ${rows.map(x=>`<tr><td data-l="Nome"><b>${esc(x.f.nome)}</b>${x.f.mat?`<br><span class="mut" style="font-size:13px">mat. ${esc(x.f.mat)}</span>`:''}</td>${todas?`<td data-l="Loja">${esc(lnome(x.f.lojaId))}</td>`:''}<td data-l="Setor">${esc((setor(x.f.setorId)||{}).nome||'')}</td><td data-l="Admissão" class="nw">${br(x.a)}</td><td data-l="30 dias">${st(30)(x)}</td><td data-l="60 dias">${st(60)(x)}</td><td data-l="90 dias">${st(90)(x)}</td><td data-l="Situação">${sit(x)}${x.e&&!x.sd&&pode('exp')&&(expAvisa(x.e)||x.e.dias<0)?` <button class="link noprint" data-act="expdlg" data-id="${x.f.id}">Decidir</button>`:''}</td></tr>`).join('')||`<tr><td colspan="${todas?8:7}" class="mut">Ninguém nesta lista no período.</td></tr>`}</tbody></table></div></section>
  `));
};
// Resumo: os vencimentos do período por etapa (30, 60 e 90 dias), como na mensagem do WhatsApp.
// Período que inclui hoje traz também os sem decisão já vencidos e os que vencem no prazo do aviso.
function rxVenc(lids){const R=UI.rx,I=parse(R.ini),F=parse(R.fim),hj=TODAY>=I&&TODAY<=F,xs=[];
  for(const f of S.func){if(!lids.includes(f.lojaId)||!f.exp||!f.adm)continue;const e=f.status==='ativo'?expInfo(f):null,sd=expSaida(f);
    for(const p of EXP_P){const v=f.exp['d'+p],d=expVenc(f,p),pen=!!e&&e.dec==='pendente'&&e.etapa===p,dec=['renovado','efetivado','nao'].includes(v);
      if(!pen&&!dec||sd&&sd.tipo==='desl'&&sd.d<d&&!dec)continue;
      if(d>=I&&d<=F||pen&&hj&&e.dias<=LIM.exp)xs.push({f,p,d,e,pen,atr:pen&&e.dias<0,st:pen?'':v==='nao'?'não renovado':v})}}
  return EXP_P.map(p=>[p,xs.filter(x=>x.p===p).sort((a,b)=>a.d-b.d||a.f.nome.localeCompare(b.f.nome,'pt-BR'))]).filter(g=>g[1].length)}
const rxTot=L=>`Em experiência: ${L.fim.length} · Entraram: ${L.ent.length} · Saíram: ${L.sai.length}`;
const rxLj=f=>lojaDe(f).nome.replace(/^Loja/,'loja');
function rxCurto(L,todas){const g=rxVenc(todas?visLojas().map(l=>l.id):[UI.rx.loja]);
  return `<section class="rxc"><p class="rxn">${rxTot(L)}</p>${g.map(([p,xs])=>`<h2>${p} dias</h2><ul>${xs.map(x=>`<li><b>${esc(nomeMsg(nomeC(x.f)))}</b><span class="nw">${brs(x.d)}</span>${todas?`<span class="mut">(${esc(rxLj(x.f))})</span>`:''}${x.atr?'<span class="tag t-bad">vencido</span>':x.st?`<span class="tag ${x.st==='não renovado'?'t-bad':'t-ok'}">${x.st}</span>`:''}${x.pen&&pode('exp')&&(expAvisa(x.e)||x.atr)?`<button class="link noprint" data-act="expdlg" data-id="${x.f.id}">Decidir</button>`:''}</li>`).join('')}</ul>`).join('')||'<p class="mut">Nenhum vencimento no período.</p>'}</section>`}
function rxResumo(){const R=UI.rx,rl=R.loja,I=parse(R.ini),F=parse(R.fim),vl=visLojas(),todas=rl==='all'&&vl.length>1,lids=todas?vl.map(l=>l.id):[rl];
  const all=S.func.filter(f=>lids.includes(f.lojaId)&&f.exp&&f.adm).map(f=>({f,a:parse(f.adm),sd:expSaida(f)}));
  const ent=all.filter(x=>x.a>=I&&x.a<=F),sai=all.filter(x=>x.sd&&x.sd.d>=I&&x.sd.d<=F),fim=all.filter(x=>x.a<=F&&(!x.sd||x.sd.d>F));
  const g=rxVenc(lids);
  return `Vencimentos de experiência · ${todas?'todas as lojas':lojaNome(rl)} · ${br(R.ini)} a ${br(R.fim)}\n\n${g.map(([p,xs])=>`${p} dias:\n`+xs.map(x=>`* ${nomeMsg(nomeC(x.f))} ${brs(x.d)} (${rxLj(x.f)})${x.atr?' - vencido':x.st?' - '+x.st:''}`).join('\n')).join('\n\n')||'Nenhum vencimento no período.'}\n\n${rxTot({fim,ent,sai})}`}
const ORD_F={nome:(a,b)=>a.nome.localeCompare(b.nome,'pt-BR'),admr:(a,b)=>(b.adm||'').localeCompare(a.adm||'')||a.nome.localeCompare(b.nome,'pt-BR'),adma:(a,b)=>(a.adm||'').localeCompare(b.adm||'')||a.nome.localeCompare(b.nome,'pt-BR')};
V.funcionarios=()=>{
  const q=UI.busca.toLowerCase();
  const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo'&&(!UI.fsetor||f.setorId===UI.fsetor)&&(!q||f.nome.toLowerCase().includes(q))).sort(ORD_F[UI.ford]||ORD_F.nome);
  return `<div class="head"><div><h1>Colaboradores de ${esc(loja().nome)}</h1></div>
  <div class="ctl"><input type="text" id="busca" placeholder="Buscar por nome" value="${esc(UI.busca)}" aria-label="Buscar por nome"><select id="ffs" aria-label="Filtrar setor">${optSet(UI.fsetor,'Todos os setores')}</select><select id="ford" aria-label="Ordenar">${[['nome','Ordem: nome (A a Z)'],['admr','Ordem: admissão mais recente'],['adma','Ordem: admissão mais antiga']].map(([k,l])=>`<option value="${k}"${(UI.ford||'nome')===k?' selected':''}>${l}</option>`).join('')}</select><a class="btn ghost" href="#quarentena">Desligados</a><button class="btn" data-act="func" data-edit>Novo colaborador</button></div></div>
  <div class="scroll"><table class="stack fcol"><colgroup>${['nm','st','fo','ro','tu','tu','pr','ex','ac'].map(c=>`<col class="c-${c}x">`).join('')}</colgroup><thead><tr><th>Nome</th><th>Setor</th><th>Folgas</th><th>Rodízio</th><th>Turno semana</th><th>Turno domingo</th><th title="Prioridade">Pri.</th><th>Experiência</th><th></th></tr></thead><tbody>
  ${fs.map(f=>{const sd=f.rod==='ND'||semDomF(f),hs=HOR(f.hSem),hd=HOR(f.hDom),e=expInfo(f),et=e&&`${e.dec==='nao'?'Sai em ':e.etapa+' dias em '}${br(e.venc).replace(/\/\d\d(\d\d)$/,'/$1')}`;
    const hh=h=>h?`<small>${fmtH(h).split(' / ').map(x=>`<span class="nw">${esc(x)}</span>`).join(' / ')}</small>`:'';
    const id=[f.mat?'mat. '+esc(f.mat):'',f.adm?'adm. '+br(f.adm):''].filter(Boolean).map(x=>`<span class="nw">${x}</span>`).join(' · ');
    return `<tr><td data-l="Nome"><div>${pode('cad_ed')&&!MQ.matches?`<button class="nmbt" data-act="func" data-id="${f.id}" title="Editar o cadastro">${esc(f.nome)}</button>`:`<b>${esc(f.nome)}</b>`}${id?`<small>${id}</small>`:''}${advTag(f.id)}</div></td><td data-l="Setor">${esc(setor(f.setorId)?.nome)}</td><td data-l="Folgas"><div>${DOWL[f.fs]}<small>${sd?'sem comp.':'comp. '+DOWL[f.fc].toLowerCase()}</small></div></td><td data-l="Rodízio">${sd?'Sem domingo':ROD[f.rod].replace('Feminino','Fem.').replace('Masculino','Masc.')}</td><td data-l="Turno semana"><div><span class="tag t-${f.tSem}">${esc(turNome(hs)||TURNO[f.tSem])}</span>${hs?hh(hs.sem):''}</div></td><td data-l="Turno domingo"><div>${sd?'<span class="mut">Não trabalha</span>':`<span class="tag t-${f.tDom}">${esc(turNome(hd)||TURNO[f.tDom])}</span>${hd?hh(hd.dom||hd.sem):''}`}</div></td><td data-l="Prioridade">${f.pri?f.pri:'—'}</td><td data-l="Experiência">${e?(pode('exp')?`<button class="tag ${urg(e).cls} tagbt" data-act="expdlg" data-id="${f.id}" title="Decidir e avisar RH e Diretoria">${et}</button>`:`<span class="tag ${urg(e).cls}">${et}</span>`):'<span class="mut">Efetivado</span>'}</td><td data-l=""><div class="fac"><button class="btn sm ghost" data-act="func" data-id="${f.id}" data-edit>Editar</button><button class="link" data-act="desl" data-id="${f.id}" data-edit>Desligar</button></div></td></tr>`}).join('')||'<tr><td colspan="9" class="mut">Nenhum funcionário encontrado.</td></tr>'}
  </tbody></table></div>
  ${(()=>{const xs=expLista();return xs.length&&pode('exp')?`<section style="margin-top:32px"><h2>Período de experiência</h2><p class="mut" style="margin:4px 0 0"><a href="#experiencia">Relatório de experiência</a></p><ul class="list exp">${xs.map(([f,e])=>expItem(f,e)).join('')}</ul></section>`:''})()}`;
};
V.horarios=()=>{
  const hs=horL();
  return `<div class="head"><div><h1>Quadro de horários</h1></div></div>
  <section class="turnos"><div class="head" style="margin:0 0 8px"><h2>Turnos</h2><button class="btn ghost" data-act="tur" data-edit>Novo turno</button></div>
  <div class="tcards">${S.turnos.map(t=>{const n=S.horarios.filter(h=>h.turnoId===t.id).length;return `<div class="tcard"><span class="tag t-${t.papel}">${esc(t.sigla)}</span><div><b>${esc(t.nome)}</b><small>${t.base?'Turno principal':'Conta como '+PAPEL[t.papel].toLowerCase()} · ${n} ${n===1?'horário':'horários'}</small></div><button class="link" data-act="tur" data-id="${t.id}" data-edit>Editar</button></div>`}).join('')}</div></section>
  <div class="head" style="margin:26px 0 8px"><h2>Horários</h2><button class="btn" data-act="hor" data-edit>Novo horário</button></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Turno</th><th>Nome</th><th>Seg. a sáb.</th><th>Domingo</th><th>Setores</th><th class="num">Lojas</th><th class="num">Colaboradores</th><th></th></tr></thead><tbody>
  ${hs.map(h=>{const sa=S.setores.filter(x=>Object.values(x.hor||{}).includes(h.id)),ss=sa.filter(x=>naTela(x.lojaId)),fa=S.func.filter(f=>f.status==='ativo'&&(f.hSem===h.id||f.hDom===h.id)),nf=fa.length,nl=new Set([...sa.map(x=>x.lojaId),...fa.map(f=>f.lojaId)]).size;
    return `<tr><td data-l="Turno"><span class="tag t-${h.turno}">${esc(turNome(h))}</span></td><td data-l="Nome"><b>${esc(h.nome)}</b></td><td data-l="Seg. a sáb." class="nw">${esc(fmtH(h.sem))}</td><td data-l="Domingo" class="nw">${h.semDom?'<span class="tag">Folga</span>':h.dom?esc(fmtH(h.dom)):'<span class="mut">Igual à semana</span>'}</td><td data-l="Setores">${[...new Set(ss.map(x=>x.nome))].map(esc).join(', ')||'<span class="mut">Nenhum</span>'}</td><td data-l="Lojas" class="num">${nl}</td><td data-l="Colaboradores" class="num">${nf}</td><td data-l=""><button class="link" data-act="hor" data-id="${h.id}" data-edit>Editar</button></td></tr>`}).join('')||'<tr><td colspan="8" class="mut">Nenhum horário cadastrado.</td></tr>'}
  </tbody></table></div>`;
};
function orgPadrao(lid){
  const add=(cargo,pai,resp,setorId)=>{const o={id:uid(),lojaId:lid,cargo,pai:pai||'',pessoa:'',setorId:setorId||'',resp};S.org.push(o);return o.id};
  const g=add('Gerente da loja','',['Resultado da loja e cumprimento da escala','Aprova trocas e remanejamentos','Recebe e imprime a escala finalizada']);
  const sg=add('Subgerente',g,['Substitui o gerente nas folgas','Acompanha a cobertura dos turnos','Comunica trocas com 2 dias de antecedência']);
  for(const st of S.setores.filter(x=>x.lojaId===lid)){const nm=st.nome[0]+st.nome.slice(1).toLowerCase();
    const e=add(st.nome==='CAIXA'?'Fiscal de caixa':'Encarregado de '+nm.toLowerCase(),sg,['Organiza o setor por turno','Avisa faltas e atestados ao RH no mesmo dia','Confere o mínimo de pessoas por turno'],st.id);
    add('Equipe de '+nm.toLowerCase(),e,['Cumprir a escala e os horários','Registrar o ponto'],st.id)}
}
V.organograma=()=>{
  const os=S.org.filter(o=>o.lojaId===S.loja),kids=id=>os.filter(o=>(o.pai||'')===id);
  const nf=o=>o.setorId&&o.cargo.startsWith('Equipe')?ativos(o.setorId).length:0;
  const node=o=>`<li><div class="onode${o.pai?'':' root'}"><b>${esc(o.cargo)}</b>${o.pessoa?`<span class="op">${esc(o.pessoa)}</span>`:'<span class="op mut">Sem titular</span>'}${o.setorId&&setor(o.setorId)?`<span class="tag t-mut">${esc(setor(o.setorId).nome)}${nf(o)?' · '+nf(o)+' pessoas':''}</span>`:''}${o.resp.length?`<ul class="oresp">${o.resp.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}<button class="link" data-act="org" data-id="${o.id}" data-edit>Editar</button></div>${kids(o.id).length?`<ul>${kids(o.id).map(node).join('')}</ul>`:''}</li>`;
  return `<div class="head"><div><h1>Organograma de ${esc(loja().nome)}</h1></div><div class="ctl"><button class="btn" data-act="org" data-edit>Nova função</button></div></div>
  ${os.length?`<div class="scroll"><ul class="otree">${kids('').map(node).join('')}</ul></div>`:`<div class="vazio"><h2>Nenhuma função cadastrada</h2><p>Comece pela estrutura padrão (gerente, subgerente, encarregado e equipe de cada setor) e ajuste depois.</p><button class="btn" data-act="orgpadrao" data-edit>Criar estrutura padrão</button></div>`}`;
};
function dlgOrg(id){
  const o=S.org.find(x=>x.id===id)||{cargo:'',pai:'',pessoa:'',setorId:'',resp:[]};
  const desc=new Set();const walk=x=>{desc.add(x);S.org.filter(y=>y.pai===x).forEach(y=>walk(y.id))};if(id)walk(id);
  const pais=S.org.filter(x=>x.lojaId===S.loja&&!desc.has(x.id));
  const pessoas=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo').map(f=>f.nome);
  open(`<h2>${id?'Editar função':'Nova função'}</h2><p class="sub">${esc(loja().nome)}</p><div class="fg">
  <label class="full">Função<input type="text" id="cargo" value="${esc(o.cargo)}" placeholder="Ex.: Encarregado de padaria"></label>
  <label>Responde a${sel('pai',[['','Ninguém (topo)'],...pais.map(x=>[x.id,x.cargo])],o.pai)}</label><label>Setor${sel('ost',[['','Nenhum'],...setoresL().map(x=>[x.id,x.nome])],o.setorId)}</label>
  <label class="full">Titular<input type="text" id="pessoa" value="${esc(o.pessoa)}" list="lpess" placeholder="Nome de quem ocupa a função"><datalist id="lpess">${pessoas.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>
  <label class="full">Responsabilidades (uma por linha)<textarea id="resp" rows="5">${esc(o.resp.join('\n'))}</textarea></label></div>${acts(id?'<button class="btn ghost left" data-act="delorg" data-edit>Excluir</button>':'')}`);
  onOk=()=>{const x={cargo:val('cargo'),pai:val('pai'),setorId:val('ost'),pessoa:val('pessoa'),resp:dlg.querySelector('#resp').value.split('\n').map(t=>t.trim()).filter(Boolean)};if(!x.cargo)return 'Informe a função.';
    if(id)Object.assign(o,x);else S.org.push({id:uid(),lojaId:S.loja,...x});log(`${id?'Editou':'Cadastrou'} a função ${x.cargo} no organograma`);return true};
  onOk.id=id;
}
V.setores=()=>{
  const ss=setoresL();
  return `<div class="head"><div><h1>Setores de ${esc(loja().nome)}</h1></div><div class="ctl"><button class="btn" data-act="setor" data-edit>Novo setor</button></div></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Setor</th><th class="num">Quadro</th><th class="num">Cadastrados</th><th>Conferência</th><th>Seg. a sáb.</th><th>Domingo</th><th>Mínimos A·I·F</th><th>Prioridade</th><th></th></tr></thead><tbody>
  ${ss.map(s=>{const n=ativos(s.id).length,df=n-s.quadro;return `<tr><td data-l="Setor"><b>${esc(s.nome)}</b></td><td class="num" data-l="Quadro">${s.quadro}</td><td class="num" data-l="Cadastrados">${n}</td><td data-l="Conferência"><span class="tag ${df?'t-bad':'t-ok'}">${df?(df>0?'+':'')+df:'OK'}</span></td>
  ${['sem','dom'].map(w=>`<td data-l="${w==='sem'?'Seg. a sáb.':'Domingo'}" style="font-size:14px">${TS(s).map(t=>s.h[t][w]?`<div class="nw"><span class="tag t-${t}">${t}</span> ${esc(fmtH(s.h[t][w]))}</div>`:'').join('')}</td>`).join('')}
  <td data-l="Mínimos A·I·F" class="nw" style="font-size:14px">Sem: ${s.min.sem.A}·${s.min.sem.I}·${s.min.sem.F}<br>Dom: ${s.min.dom.A}·${s.min.dom.I}·${s.min.dom.F}</td><td data-l="Prioridade">${TURNO[s.prio]}</td><td data-l=""><button class="link" data-act="setor" data-id="${s.id}" data-edit>Editar</button></td></tr>`}).join('')||'<tr><td colspan="9" class="mut">Nenhum setor cadastrado nesta loja.</td></tr>'}
  </tbody></table></div>`;
};
V.lojas=()=>`<div class="head"><div><h1>Lojas da rede</h1></div><div class="ctl"><button class="btn ghost" data-act="contdir" data-edit>Destino da Diretoria</button><button class="btn ghost" data-act="dados" data-edit>Zerar ou restaurar dados</button><button class="btn" data-act="loja" data-edit>Nova loja</button></div></div>
  ${S.lojas.length?'':`<div class="vazio"><h2>Nenhuma loja cadastrada</h2><p>Comece pela primeira loja. Depois cadastre os setores e horários e os colaboradores.</p><div class="ctl"><button class="btn" data-act="loja" data-edit>Cadastrar a primeira loja</button><label class="btn ghost" style="cursor:pointer" data-edit="tudo">Carregar arquivo de dados<input type="file" id="impfile2" hidden></label></div></div>`}${UI.perfil==='gerente'?'<p class="mut" style="margin-top:-6px">Você vê só a sua loja (aqui, a Loja 03). RH e Diretoria veem todas.</p>':''}<div class="cards">${visLojas().map(l=>{const ss=S.setores.filter(s=>s.lojaId===l.id);const q=ss.reduce((a,s)=>a+s.quadro,0),c=ss.reduce((a,s)=>a+ativos(s.id).length,0);
  return `<article class="card${l.id===S.loja?' cur':''}"><h2>${esc(l.nome)}</h2><p>${esc(l.cidade)} · ${ss.length} setores · ${c} de ${q} no quadro<br>Notificações para: ${esc(l.ger.nome)}</p>${ss.map(s=>{const n=ativos(s.id).length;return `<div class="meter"><span>${esc(s.nome)}</span><div><i class="${n<s.quadro?'bad':''}" style="width:${s.quadro?Math.min(100,n/s.quadro*100):0}%"></i></div><span>${n}/${s.quadro}</span></div>`}).join('')||'<p>Sem setores ainda.</p>'}
  <div class="ctl" style="margin-top:12px"><button class="btn sm${l.id===S.loja?'':' ghost'}" data-act="abrir" data-id="${l.id}">Ver painel</button><button class="link" data-act="loja" data-id="${l.id}" data-edit>Editar</button></div></article>`}).join('')}</div>`;
function calMes(fs){
  const m=UI.mes,first=new Date(m.getFullYear(),m.getMonth(),1),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),off=(first.getDay()+6)%7;
  const ev={};const put=(k,h)=>{(ev[k]=ev[k]||[]).push(h)};
  fs.forEach(x=>put(x.data,`<span class="ev ${x.tipo==='Evento da loja'?'e-ev':x.fechada?'e-fc':'e-fe'}">${esc(sil(x.nome,7))}</span>`));
  if(pode('exp'))expLista().forEach(([f,e])=>{if(e.dec==='pendente')put(key(e.venc),`<span class="ev e-ex">${sil('Experiência',7)} ${esc(sil(nomeC(f),7))}</span>`)});
  let c='';for(let i=0;i<off;i++)c+='<div class="o"></div>';
  for(let d=1;d<=n;d++){const dt=new Date(m.getFullYear(),m.getMonth(),d),k=key(dt);c+=`<div class="${k===TK?'hj':''}${dt.getDay()===0?' dom':''}"><b>${d}</b>${(ev[k]||[]).join('')}</div>`}
  return `<div style="margin-top:8px">${mesNav()}</div>
  <div class="mcal">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>`<div class="wd">${x}</div>`).join('')}${c}</div>
  <p class="leg"><span class="ev e-fc">Loja fechada</span> <span class="ev e-fe">Feriado com horário especial</span> <span class="ev e-ev">Evento da loja</span>${pode('exp')?' <span class="ev e-ex">Vencimento de experiência</span>':''}</p>`;
}
const NIV=[['rh','Gerente de RH','Acesso total'],['dir','Diretoria','Todas ou as marcadas'],['ger','Gerente de loja','As lojas marcadas'],['enc','Encarregado de setor','Celular, o seu setor'],['col','Colaborador','Celular, a própria escala']];
const NIVDICA={rh:'Acesso total: escalas, cadastros, perfis e permissões de todas as lojas.',dir:'Marque Todas as lojas ou só as lojas que a pessoa acompanha. O que pode fazer segue a tabela de permissões.',ger:'Vê só as lojas marcadas (uma ou mais). O que pode fazer segue a tabela de permissões.',enc:'No celular, vê a escala publicada dos colaboradores do setor e sinaliza divergências.',col:'No celular, vê só a própria escala e sinaliza divergências ao RH.'};
const alcance=u=>{if(u.nivel==='rh'||u.lojas==='all'||!u.lojas)return 'Todas as lojas';if(Array.isArray(u.lojas))return u.lojas.map(id=>(S.lojas.find(l=>l.id===id)||{nome:'Loja excluída'}).nome).join(', ');const L=S.lojas.find(l=>l.id===u.lojas);let t=L?L.nome:'Loja excluída';
  if(u.nivel==='enc'){const st=S.setores.find(x=>x.id===u.setor);t+=' · '+(st?st.nome:'setor excluído')}
  if(u.nivel==='col'){const f=S.func.find(x=>x.id===u.func);t+=' · '+(f?f.nome:'colaborador excluído')}return t};
V.perfis=()=>{
  const us=S.usuarios,rh=S.contatos.rh;
  const ed=UI.perfil==='editor'&&!MQ.matches;let g='';
  const fixa=(t,v)=>`<tr><th scope="row">${t}</th>${v.map((x,i)=>`<td class="${i===0?'pk':'fix'}">${x}</td>`).join('')}</tr>`;
  return `<div class="head"><div><h1>Perfis e níveis de acesso</h1></div><div class="ctl"><button class="btn ghost" data-act="permpad" data-edit>Voltar ao padrão</button><button class="btn" data-act="usr" data-edit>Novo acesso</button></div></div>
  ${ed?'':''}
  <div class="scroll"><table class="perm"><thead><tr><th>Permissão</th>${NIV.map(n=>`<th>${n[1]}<br><span class="mut" style="font-weight:500">${n[2]}</span></th>`).join('')}</tr></thead><tbody>
  ${fixa('Lojas que vê',['Todas','Todas ou as marcadas','As marcadas','Só a sua','Só a sua'])}
  ${PERMS.map(([grp,k,lab,tp])=>{const h=grp!==g?`<tr class="pg"><th colspan="${NIV.length+1}">${grp}</th></tr>`:'';g=grp;
    return h+`<tr><th scope="row">${lab}</th><td class="pk">Sim</td>${NIV.slice(1).map(n=>{if(!PNIV[tp].includes(n[0]))return '<td class="fix">—</td>';const on=!!S.perm[n[0]][k];
      return `<td class="pc"><label class="pchk${on?'':' off'}"><input type="checkbox" data-perm="${n[0]}|${k}"${on?' checked':''}${ed?'':' disabled'} aria-label="${esc(n[1]+': '+lab)}"><span>${on?'Sim':'Não'}</span></label></td>`}).join('')}</tr>`}).join('')}
  <tr class="pg"><th colspan="${NIV.length+1}">Só a Gerência de RH</th></tr>
  ${fixa('Cadastrar lojas, turnos, quadro de horários e calendário da rede',['Sim','Não','Não','Não','Não'])}
  ${fixa('Perfis, acessos e permissões',['Sim','Não','Não','Não','Não'])}
  ${fixa('No celular',['Consulta','Consulta','Consulta','Escala do setor','Minha escala'])}</tbody></table></div>
  
  <div class="cta" style="margin-top:18px"><span><b>WhatsApp do RH para divergências:</b> ${esc(rh.nome)}${rh.zap?' · '+esc(fmtZap(rh.zap)):' · <span style="color:var(--red)">número não cadastrado</span>'}</span><button class="btn sm" data-act="contrh" data-edit>Alterar</button></div>
  ${NV&&nuvem.pedidos(S.usuarios).length?`<h2 style="margin:28px 0 8px">Pedidos de acesso</h2><p class="mut" style="margin:0 0 8px">Pessoas que criaram conta e aguardam liberação. Clique em Liberar para escolher o nível e o alcance (loja, setor ou colaborador).</p><div class="scroll"><table class="stack"><thead><tr><th>Nome</th><th>E-mail</th><th>Pedido em</th><th></th></tr></thead><tbody>${nuvem.pedidos(S.usuarios).map(p=>`<tr><td data-l="Nome"><b>${esc(p.nome||'')}</b></td><td data-l="E-mail">${esc(p.email)}</td><td data-l="Pedido em">${p.criado_em?new Date(p.criado_em).toLocaleDateString('pt-BR'):''}</td><td class="nw" data-l=""><button class="link" data-act="liberar" data-email="${esc(p.email)}" data-nome="${esc(p.nome||'')}" data-edit>Liberar</button> &nbsp; <button class="link" data-act="recusar" data-email="${esc(p.email)}" data-edit>Recusar</button></td></tr>`).join('')}</tbody></table></div>`:''}
  <h2 style="margin:28px 0 8px">Acessos cadastrados</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>Nome</th><th>E-mail</th><th>Nível</th><th>Alcance</th><th></th></tr></thead><tbody>
  ${us.map(u=>{const n=NIV.find(x=>x[0]===u.nivel)||NIV[0];return `<tr><td data-l="Nome"><b>${esc(u.nome)}</b></td><td data-l="E-mail">${esc(u.email)}</td><td data-l="Nível"><span class="tag ${u.nivel==='rh'?'t-br':'t-mut'}">${n[1]}</span></td><td data-l="Alcance">${esc(alcance(u))}</td><td data-l=""><button class="link" data-act="usr" data-id="${u.id}" data-edit>Editar</button></td></tr>`}).join('')||'<tr><td colspan="5" class="mut">Nenhum acesso cadastrado.</td></tr>'}
  </tbody></table></div>`;
};
const fmtZap=z=>{const d=String(z).replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');return d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length===10?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:z};
function dlgContRh(){
  const c=S.contatos.rh;
  open(`<h2>WhatsApp do RH</h2><p class="sub">Número que recebe as divergências sinalizadas pelos colaboradores no celular.</p><div class="fg"><label class="full">Nome do contato<input type="text" id="nome" value="${esc(c.nome)}"></label><label class="full">WhatsApp com DDD<input type="text" id="zap" inputmode="tel" placeholder="(11) 91234-5678" value="${esc(c.zap?fmtZap(c.zap):'')}"></label></div>${acts()}`);
  onOk=()=>{const d=val('zap').replace(/\D/g,'');if(d&&!/^(55)?\d{10,11}$/.test(d))return 'Informe o número com DDD, por exemplo (11) 91234-5678.';
    S.contatos.rh={nome:val('nome')||'RH Kostta',zap:d?(d.length<=11?'55'+d:d):''};log('Atualizou o WhatsApp do RH para divergências');return true};
}
function dlgUsr(id,pre){
  const u=S.usuarios.find(x=>x.id===id)||Object.assign({nome:'',email:'',nivel:'ger',lojas:S.loja},pre||{});
  const lj=Array.isArray(u.lojas)?u.lojas[0]:u.lojas&&u.lojas!=='all'?u.lojas:u.nivel==='dir'?'all':S.loja;
  const lm=u.lojas==='all'?'all':Array.isArray(u.lojas)?u.lojas:u.lojas?[u.lojas]:[S.loja];
  open(`<h2>${id?'Editar acesso':'Novo acesso'}</h2><p class="sub">Escolha o nível e o alcance: a loja, o setor ou o próprio colaborador.</p><div class="fg">
  <label class="full">Nome<input type="text" id="nome" value="${esc(u.nome)}"></label><label class="full">E-mail de login<input type="text" id="em" value="${esc(u.email)}" inputmode="email"></label>
  <label>Nível${sel('nv',NIV.map(n=>[n[0],n[1]]),u.nivel)}</label><label id="wlj">Loja${sel('lj',[['','Escolha a loja'],['all','Todas as lojas'],...ordLojas(S.lojas).map(l=>[l.id,l.nome])],lj)}</label>
  <fieldset id="wljs" class="full"><legend>Lojas que vê</legend><div class="ljchk"><label class="chk ljall"><input type="checkbox" id="ljall"${lm==='all'?' checked':''}> <b>Todas as lojas</b></label>${ordLojas(S.lojas).map(l=>`<label class="chk"><input type="checkbox" data-lj="${l.id}"${lm==='all'||lm.includes(l.id)?' checked':''}> ${esc(l.nome)}</label>`).join('')}</div></fieldset>
  <label id="wst">Setor</label><label id="wfu" class="full">Colaborador</label></div><p class="mut" id="nvdica" style="font-size:14px;margin:10px 0 0"></p>${acts(id?'<button class="btn ghost left" data-act="delusr" data-edit>Excluir</button>':'')}`);
  usrCampos(u);
  onOk=()=>{const nome=val('nome'),nivel=val('nv');if(!nome)return 'Informe o nome.';if(NV&&!/^\S+@\S+\.\S+$/.test(val('em')))return 'Informe um e-mail válido.';const o={nome,email:val('em'),nivel,lojas:nivel==='rh'?'all':val('lj')};
    if(nivel==='dir'||nivel==='ger'){const ms=[...dlg.querySelectorAll('[data-lj]:checked')].map(x=>x.dataset.lj);
      if(nivel==='dir'&&dlg.querySelector('#ljall').checked)o.lojas='all';else if(!ms.length)return 'Marque pelo menos uma loja.';else o.lojas=ms.length===1?ms[0]:ms}
    if(nivel==='enc'){if(!val('st'))return 'Escolha o setor.';o.setor=val('st')}
    if(nivel==='col'){const f=S.func.find(x=>x.id===val('fu'));if(!f)return 'Escolha o colaborador.';o.func=f.id;o.setor=f.setorId;o.lojas=f.lojaId}
    if(id){Object.assign(u,o);if(nivel!=='col')delete u.func;if(nivel!=='enc'&&nivel!=='col')delete u.setor}else S.usuarios.push({id:uid(),...o});log(`${id?'Editou':'Cadastrou'} o acesso de ${nome}`);return true};
  onOk.id=id;
}
function usrCampos(pre){
  const q=x=>dlg.querySelector(x);if(!q('#wfu'))return;
  const nv=q('#nv').value,ljs=q('#lj');ljs.querySelector('option[value=all]').hidden=nv!=='dir';
  if(nv==='dir'&&ljs.dataset.nv&&ljs.dataset.nv!=='dir')ljs.value='all';ljs.dataset.nv=nv;
  if(nv!=='dir'&&ljs.value==='all')ljs.value=S.loja||'';
  const lj=ljs.value,show=(w,on)=>{q(w).style.display=on?'':'none'};
  show('#wlj',nv==='enc'||nv==='col');show('#wljs',nv==='dir'||nv==='ger');{const a=q('#ljall');a.closest('label').style.display=nv==='dir'?'':'none';if(nv!=='dir'&&a.checked){a.checked=false}const t=nv==='dir'&&a.checked;q('#wljs').querySelectorAll('[data-lj]').forEach(x=>{x.disabled=t;if(t)x.checked=true})}show('#wst',nv==='enc');show('#wfu',nv==='col');
  const st=(pre&&pre.setor)||(q('#st')&&q('#st').value);
  q('#wst').innerHTML='Setor'+sel('st',S.setores.filter(x=>x.lojaId===lj).map(x=>[x.id,x.nome]),st);
  const fs=S.func.filter(f=>f.lojaId===lj&&f.status==='ativo').sort((a,b)=>a.nome<b.nome?-1:1);
  let fu=(pre&&pre.func)||(q('#fu')&&q('#fu').value);
  if(fu&&!fs.some(f=>f.id===fu))fu='';const nm=(pre&&pre.nome)||q('#nome').value;
  if(!fu&&nm.trim()){const n=nm.toUpperCase().trim(),m=fs.find(f=>f.nome===n)||fs.find(f=>f.nome.startsWith(n.split(' ')[0]+' ')&&n.split(' ').every(p=>f.nome.includes(p)));if(m)fu=m.id}
  q('#wfu').innerHTML='Colaborador'+sel('fu',[['','Escolha o colaborador'],...fs.map(f=>[f.id,f.nome+' · '+((setor(f.setorId)||{}).nome||'')])],fu||'');
  q('#nvdica').textContent=NIVDICA[nv]||'';
}
V.feriados=()=>{
  const fs=S.fer.filter(x=>x.lojas==='all'||naTela(x.lojas)).sort((a,b)=>a.data<b.data?-1:1);
  return `<div class="head"><div><h1>Calendário: feriados e eventos</h1></div><div class="ctl"><button class="btn ghost" data-act="fernac" data-edit>Feriados nacionais de 2027</button><button class="btn" data-act="fer" data-edit>Nova data</button></div></div>
  ${calMes(fs)}<h2 style="margin:28px 0 8px">Todas as datas</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>Data</th><th>Nome</th><th>Tipo</th><th>Vale para</th><th>Funcionamento</th><th>Horários especiais</th><th></th></tr></thead><tbody>
  ${fs.map(x=>`<tr><td data-l="Data" class="nw"><b>${br(x.data)}</b> <span class="mut">${DOW[parse(x.data).getDay()]}</span></td><td data-l="Nome">${esc(x.nome)}${x.obs?`<br><span class="mut" style="font-size:13px">${esc(x.obs)}</span>`:''}</td><td data-l="Tipo">${esc(x.tipo)}</td><td data-l="Vale para">${x.lojas==='all'?'Todas as lojas':esc(lojaNome(x.lojas))}</td><td data-l="Funcionamento"><span class="tag ${x.fechada?'t-bad':'t-mut'}">${x.fechada?'Loja fechada':x.tipo==='Evento da loja'?'Loja aberta':'Horário especial'}</span></td>
  <td data-l="Horários especiais" style="font-size:14px">${x.fechada?'':['A','I','F'].map(t=>x.hor[t]?`<div class="nw"><span class="tag t-${t}">${t}</span> ${esc(fmtH(x.hor[t]))}</div>`:'').join('')||'<span class="mut">Horário normal</span>'}</td><td data-l=""><button class="link" data-act="fer" data-id="${x.id}" data-edit>Editar</button></td></tr>`).join('')||'<tr><td colspan="7" class="mut">Nenhuma data cadastrada.</td></tr>'}
  </tbody></table></div>`;
};
V.quarentena=()=>{
  const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='desligado').sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  return `<div class="head"><div><h1>Desligados (quarentena)</h1></div><div class="ctl"><a class="btn ghost" href="#funcionarios">Voltar para colaboradores</a></div></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Nome</th><th>Setor</th><th>Admissão</th><th>Desligamento</th><th>Motivo</th><th>Desligado há</th><th></th></tr></thead><tbody>
  ${fs.map(f=>{const dd=Math.round((TODAY-parse(f.desl.data))/864e5);return `<tr><td data-l="Nome"><b>${esc(f.nome)}</b><br><span class="mut nw" style="font-size:13px">mat. ${esc(f.mat)}</span>${f.adm?`<br><span class="mut" style="font-size:13px">adm. ${br(f.adm)}</span>`:''}${f.desl&&advDe(f.id).length?'<br>':''}${advTag(f.id)}</td><td data-l="Setor">${esc(setor(f.setorId)?.nome)}</td><td data-l="Admissão" class="nw">${br(f.adm)}</td><td data-l="Desligamento" class="nw">${br(f.desl.data)}</td><td data-l="Motivo">${esc(f.desl.motivo)}</td><td data-l="Desligado há" class="nw">${dd} dias <span class="tag t-mut">Em quarentena</span></td><td data-l=""><button class="link" data-act="reat" data-id="${f.id}" data-edit>Reativar</button></td></tr>`}).join('')||'<tr><td colspan="7" class="mut">Nenhum desligado nesta loja.</td></tr>'}
  </tbody></table></div>`;
};

/* ---------- diálogos ---------- */
const ov=$('#ov'),dlg=$('#dlg');
const open=h=>{dlg.innerHTML=h;permUI(dlg);ov.classList.add('open');setTimeout(()=>{const x=dlg.querySelector('input,select');x&&x.focus()},30)};
const close=()=>ov.classList.remove('open');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const days6=[1,2,3,4,5,6].map(i=>[i,DOWL[i]]),turnos=Object.entries(TURNO);
const val=id=>dlg.querySelector('#'+id).value.trim();
const SOBRE={nome:'App',ver:'0.67',data:'02/01/2027',base:'Protótipo v63',onde:'Na nuvem do RH Kostta (Supabase). Cada alteração é salva em segundos, e as versões anteriores ficam guardadas.'};
// Datas do último arquivo .json baixado e do último carregado
const dhF=t=>{const d=new Date(t);return br(d)+' às '+pad(d.getHours())+':'+pad(d.getMinutes())};
function copiaInfo(){const c=S.copia||{},l=(n,x,ex)=>`<div><dt>${n}</dt><dd>${x?`<b>${dhF(x.t)}</b>${x.u?`<small>${esc(x.u)}</small>`:''}${ex||''}`:'<span class="mut">Sem registro</span>'}</dd></div>`;
  return `<dl class="cpi"><dt class="cpt">Arquivo de dados (.json)</dt>${l('Último gerado',c.ger)}${l('Último carregado',c.car,c.car&&c.car.de?`<small>Arquivo gerado em ${dhF(c.car.de)}</small>`:'')}</dl>`}
function dlgSobre(){open(`<div class="sobre"><img src="${$('.brand img').src}" alt=""><h2>Kostta RH</h2><p>Mercado Kostta</p><p class="ver">${SOBRE.nome==='App'?'Versão':'Protótipo'} ${SOBRE.ver} · ${SOBRE.data}</p></div>${pode('tudo')?copiaInfo():''}<div class="acts"><button class="btn" data-act="close">Fechar</button></div>`)}
const acts=(extra='',lab='Salvar')=>`<p class="err" id="err"></p><div class="acts">${extra}<button class="btn ghost" data-act="close">Cancelar</button><button class="btn" data-act="ok">${lab}</button></div>`;
let onOk=null;

function dlgCell(fid,k){
  const f=S.func.find(x=>x.id===fid),s=setor(f.setorId),d=parse(k),b=base(f,d),cur=S.occ[fid+'|'+k]||'auto';
  if(ferOf(k)?.fechada){toast('Loja fechada neste feriado. Edite o feriado para abrir.');return}
  const seg=addD(d,-((d.getDay()+6)%7)),sem=[0,1,2,3,4,5,6].map(i=>addD(seg,i));
  const orig=c=>sem.find(x=>key(x)!==k&&x.getDay()!==0&&(S.occ[fid+'|'+key(x)]||base(f,x))===c);
  const oFS=orig('FS'),oFC=orig('FC');
  open(`<h2>${esc(f.nome)}</h2><p class="sub">${DOWL[d.getDay()]}, ${br(d)} · ${esc(s.nome)}. Pela regra: <b>${LBL[b]}</b>${WORK.has(b)?' ('+esc(fmtH(hora(s,b,d,ferOf(k))))+')':''}.</p>
  <div class="opts">${[['auto','Seguir a regra'],['FA','Falta'],['AT','Atestado'],['FE','Férias'],['A','Trocar para Abertura'],['I','Trocar para Intermediário'],['F','Trocar para Fechamento'],['FS','Folga semanal neste dia'],['FC','Folga compensatória neste dia']].filter(([v])=>!'AIF'.includes(v)||TS(s).includes(v)).filter(([v])=>d.getDay()!==0||!['FS','FC'].includes(v)).map(([v,l])=>`<label><input type="radio" name="oc" value="${v}"${v===cur?' checked':''}>${l}</label>`).join('')}</div>
  ${d.getDay()!==0?`<label class="chk mvf" style="margin-top:12px"><input type="checkbox" id="mvf" checked> <span>Ao mover uma folga, trabalhar no dia original dela nesta semana${oFS?` (folga semanal: ${DOW[oFS.getDay()]} ${brs(oFS)})`:''}${oFC?` (compensatória: ${DOW[oFC.getDay()]} ${brs(oFC)})`:''}</span></label>`:''}
  <label style="display:block;margin-top:14px"><b>Horário especial neste dia</b>${(()=>{const hs=horL().filter(h=>TS(s).includes(h.turno)&&!(d.getDay()===0&&h.semDom));const hv0=(S.hdia||{})[fid+'|'+k]||'',cv=typeof hv0==='object'?'__dig':hv0,cell=day(s,d).cells[fid]||{},hp=(typeof hv0==='object'?hv0.h:cell.hor||'').split('-'),tu=typeof hv0==='object'?hv0.turno:(WORK.has(cell.code)?cell.code:TS(s)[0]);return `<select id="hesp" style="width:100%;max-width:100%;box-sizing:border-box"><option value="">Horário normal</option><option value="__dig"${cv==='__dig'?' selected':''}>Digitar o horário só para este dia</option>${hs.map(h=>`<option value="${h.id}"${h.id===cv?' selected':''}>${esc(turNome(h)+' · '+h.nome+' ('+fmtH(d.getDay()===0&&h.dom?h.dom:h.sem)+')')}</option>`).join('')}</select><div id="hdig" style="display:${cv==='__dig'?'grid':'none'};grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:8px;font-weight:400;font-size:13px"><label>Turno<select id="htu" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px">${TS(s).map(t=>`<option value="${t}"${t===tu?' selected':''}>${TURNO[t]}</option>`).join('')}</select></label><label>Entrada<input type="time" id="h1" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px" value="${hp[0]||''}"></label><label>Saída p/ intervalo<input type="time" id="h2" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px" value="${hp.length>2?hp[1]:''}"></label><label>Volta<input type="time" id="h3" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px" value="${hp.length>2?hp[2]:''}"></label><label>Sigla<input type="text" id="hsg" maxlength="4" value="${esc(typeof hv0==='object'&&hv0.sigla||'ESP')}" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px;text-transform:uppercase"></label><label>Saída<input type="time" id="h4" style="width:100%;box-sizing:border-box;height:48px;padding:0 8px;font:inherit;font-size:15px" value="${hp[hp.length-1]||''}"></label></div>`})()}</label>
  ${(()=>{const pv=(day(s,addD(d,-1)).cells[fid]||{}).hor,nx=(day(s,addD(d,1)).cells[fid]||{}).hor,t=[];if(pv){const m=hm(pv.split('-').pop())+LIM.inter*60-1440;if(m>0)t.push(`entrar a partir de ${pad(Math.floor(m/60))}:${pad(m%60)} (saiu às ${pv.split('-').pop()} no dia anterior)`)}if(nx){const m=hm(nx.split('-')[0])-LIM.inter*60+1440;if(m<1440)t.push(`sair até ${pad(Math.floor(m/60))}:${pad(m%60)} (entra às ${nx.split('-')[0]} no dia seguinte)`)}return t.length?`<p class="mut" style="font-size:13px;margin:6px 0 0">Para ${LIM.inter}h de descanso: ${t.join(' e ')}.</p>`:''})()}
  ${acts()}`);
  dlg.querySelector('#hesp').onchange=e=>{dlg.querySelector('#hdig').style.display=e.target.value==='__dig'?'grid':'none'};
  onOk=()=>{const v=dlg.querySelector('input[name=oc]:checked').value;
    let hv=dlg.querySelector('#hesp').value;S.hdia=S.hdia||{};
    if(hv==='__dig'){const q=i=>dlg.querySelector('#h'+i).value,t4=[q(1),q(2),q(3),q(4)];if(!t4[0]||!t4[3])return 'Informe pelo menos a entrada e a saída do horário do dia.';if(!!t4[1]!==!!t4[2])return 'Informe a saída e a volta do intervalo, ou deixe as duas em branco.';const sg=dlg.querySelector('#hsg').value.trim().toUpperCase();if(!sg)return 'Informe uma sigla para o horário do dia (ex.: ESP).';hv={turno:dlg.querySelector('#htu').value,h:t4.filter(Boolean).join('-'),sigla:sg}}
    antes();
    if(hv)S.hdia[fid+'|'+k]=hv;else delete S.hdia[fid+'|'+k];
    if(v==='auto')delete S.occ[fid+'|'+k];else S.occ[fid+'|'+k]=v;
    let extra='';const o=v==='FS'?oFS:v==='FC'?oFC:null;
    if(o&&dlg.querySelector('#mvf')?.checked){const ko=fid+'|'+key(o);S.occ[ko]=f.tSem;extra=` e passou a trabalhar em ${br(o)} (${TURNO[f.tSem].toLowerCase()})`}
    if(hv)log(`Horário especial para ${f.nome} em ${br(d)}: ${typeof hv==='object'?fmtH(hv.h):HOR(hv).nome}`);
    log(v==='auto'?`Voltou ${f.nome} à regra em ${br(d)}`:['FS','FC'].includes(v)?`Moveu a ${LBL[v].toLowerCase()} de ${f.nome} para ${br(d)}${extra}`:`Lançou ${LBL[v].toLowerCase()} para ${f.nome} em ${br(d)}`);
    {const st=setor(f.setorId),rs=[-1,0,1,2].map(i=>day(st,addD(d,i))),q=quebras(st,rs.slice(1),rs[0]).filter(x=>x.f===f);if(q.length)setTimeout(()=>toast(`Atenção: ${nomeC(f)} fica com ${fmtMin(q[0].m)} de descanso antes de ${brs(q[0].d)}, menos que ${LIM.inter}h.`),50)}
    return true};
}
const selHor=(idn,sid,v,w)=>{const st=setor(sid),ts=st?['A','I','F'].filter(t=>st.hor&&st.hor[t]):[];const hs=horL().filter(h=>ts.includes(h.turno)&&!(w==='dom'&&h.semDom));
  return `<select id="${idn}">${hs.length?'':'<option value="">Nenhum horário no setor</option>'}${hs.map(h=>`<option value="${h.id}"${h.id===v?' selected':''}>${esc((h.nome.startsWith(turNome(h))?'':turNome(h)+' · ')+h.nome+' ('+((x=>ini(x)+' às '+x.split('-').pop())(w==='dom'&&h.dom?h.dom:h.sem))+')')}</option>`).join('')}</select>`};
function dlgFunc(id,pre){
  const f=S.func.find(x=>x.id===id)||Object.assign({nome:'',mat:'',setorId:UI.fsetor||setoresL()[0]?.id,fs:1,fc:3,rod:'FA',tSem:'A',tDom:'A',pri:'',adm:TK,exp:{d30:'pendente',d60:'pendente',d90:'pendente'}},pre||{});
  const cand=S.cand.find(c=>c.id===f.cand),ex=f.exp||Object.fromEntries(EXP_P.map(p=>['d'+p,!f.adm||expVenc(f,p)<TODAY?(p===90?'efetivado':'renovado'):'pendente'])),exi=id?expInfo(f):null;
  open(`<h2>${id?'Editar colaborador':'Novo colaborador'}</h2><p class="sub">${esc(loja().nome)}</p><div class="fg">
  <label class="full">Nome<input type="text" id="nome" value="${esc(f.nome)}"></label>
  <label>Matrícula<input type="text" id="mat" value="${esc(f.mat)}"></label><label>Admissão<input type="date" id="adm" value="${f.adm}"></label>
  <label>CPF<input type="text" id="cpf" inputmode="numeric" value="${esc(f.cpf||'')}"></label>
  <label>Setor${sel('set',setoresL().map(s=>[s.id,s.nome]),f.setorId)}</label><label>Rodízio de domingo${sel('rod',Object.entries(ROD),f.rod)}</label>
  <label>Folga semanal${sel('fs',days6,f.fs)}</label><label id="lfc">Folga compensatória${sel('fc',days6,f.fc)}</label>
  <label>Horário de seg. a sáb.${selHor('hsem',f.setorId,f.hSem||(setor(f.setorId)?.hor||{})[f.tSem],'sem')}</label><label id="lhdom">Horário no domingo${selHor('hdom',f.setorId,f.hDom||(setor(f.setorId)?.hor||{})[f.tDom],'dom')}</label>
  ${pode('hx')?`<fieldset><legend>Horas extras</legend><div class="fg"><label>Salário base (R$)<input type="text" id="sal" inputmode="decimal" placeholder="Ex.: 1.850,00" value="${f.salario?f.salario.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):''}"></label><label>Jornada<select id="fjor"><option value=""${f.jornada==='6h'?'':' selected'}>Jornada cheia (÷ 210)</option><option value="6h"${f.jornada==='6h'?' selected':''}>Jornada de 6 horas (÷ 150)</option></select></label><label>CNPJ (se for outra empresa)<input type="text" id="fcnpj" value="${esc(f.cnpj||'')}" inputmode="numeric"></label><label class="full">Empresa nos recibos e advertências (deixe vazio para usar a da loja${loja().empresa?': '+esc(loja().empresa):''})<input type="text" id="femp" value="${esc(f.empresa||'')}"></label></div><p class="mut" style="font-size:13px;margin:8px 0 0">Hora normal = salário ÷ 210 (jornada de 6 horas: ÷ 150); a 70% = × 1,70; a 100% = × 2.</p></fieldset>`:''}
  <p class="full mut" id="ndnota" style="font-size:13px;margin:-4px 0 0"><span id="ndtxt">Não trabalha domingo</span>: sem rodízio, domingo sempre folga (FD), sem compensatória.</p>
  <label class="full">Prioridade entre intermediários${sel('pri',[['','Sem prioridade'],[1,'1: cobre a abertura primeiro'],[2,'2: cobre o fechamento primeiro']],f.pri||'')}</label>
  <fieldset><legend>Período de experiência</legend>${exi&&(expAvisa(exi)||exi.dias<0)&&pode('exp')?`<div class="cta crit" style="margin:0 0 10px"><span><b>${urg(exi).txt}:</b> período de ${exi.etapa} dias em ${br(exi.venc)}.</span><button class="btn sm" data-act="expdlg" data-id="${f.id}">Decidir e avisar</button></div>`:''}<div class="h3e"><label>30 dias${sel('e30',[['pendente','Pendente'],['renovado','Renovado'],['nao','Não renovar']],ex.d30)}</label><label>60 dias${sel('e60',[['pendente','Pendente'],['renovado','Renovado'],['nao','Não renovar']],ex.d60||'pendente')}</label><label>90 dias${sel('e90',[['pendente','Pendente'],['efetivado','Efetivado'],['nao','Não efetivar']],ex.d90)}</label></div><p class="mut" style="font-size:13px;margin:8px 0 0" id="expvenc">Vencimentos pela admissão: ${EXP_P.map(p=>p+' dias em '+br(addD(parse(f.adm||TK),p-1))).join(', ')}. O aviso aparece 5 dias antes de cada um.</p></fieldset>
  ${cand?`<fieldset><legend>Do processo seletivo</legend><p style="margin:0 0 6px;font-size:14px">Origem: ${esc(cand.origem)} · ${cand.ent.length} ${cand.ent.length===1?'entrevista':'entrevistas'}</p><ul class="ents">${cand.ent.map(x=>`<li>${br(x.data)} · ${esc(x.tipo)} · ${esc(x.quem)}${x.nota?` · nota ${x.nota}`:''}<small>${esc(x.parecer||x.res)}</small></li>`).join('')}</ul></fieldset>`:''}${id&&pode('adv_ver')&&advDe(id).length?`<fieldset><legend>Advertências</legend>${advLista(id)}</fieldset>`:''}</div>${acts()}`);
  onOk=()=>{const cpf=cpfF(val('cpf'));if(cpf===null)return 'CPF inválido. Confira os 11 números.';const o={nome:val('nome').toUpperCase(),mat:val('mat'),cpf,adm:val('adm')||TK,setorId:val('set'),rod:val('rod'),fs:+val('fs'),fc:+val('fc'),hSem:val('hsem'),hDom:val('hdom'),tSem:(HOR(val('hsem'))||{}).turno,tDom:(HOR(val('hdom'))||{}).turno,pri:val('pri')?+val('pri'):null,exp:{d30:val('e30'),d60:val('e60'),d90:val('e90'),hist:(f.exp&&f.exp.hist||[]).slice()}};
    if(o.rod==='ND'||(HOR(o.hSem)||{}).semDom){o.hDom=o.hSem;o.tDom=o.tSem;o.fc=f.fc&&f.fc!==o.fs?f.fc:(o.fs%6)+1}
    if(dlg.querySelector('#sal')){const sv=numBR(val('sal'));if(Number.isNaN(sv))return 'Salário base inválido. Escreva, por exemplo, 1.850,00.';o.salario=sv;o.jornada=val('fjor');o.empresa=val('femp');o.cnpj=val('fcnpj')}
    if(!o.nome)return 'Informe o nome.';if(o.fs===o.fc)return 'Escolha dois dias de folga diferentes.';if(!o.setorId)return 'Cadastre um setor antes.';if(!o.hSem||!o.hDom)return 'Escolha os horários. Se a lista estiver vazia, cadastre o horário no quadro de horários e ligue o turno ao setor.';
    if(o.exp.d90!=='pendente'&&o.exp.d60==='pendente')o.exp.d60='renovado';if(o.exp.d60!=='pendente'&&o.exp.d30==='pendente')o.exp.d30='renovado';
    if(o.exp.d30==='nao'&&o.exp.d60!=='pendente')return 'Com o período de 30 dias como Não renovar, deixe os de 60 e 90 dias como Pendente.';if(o.exp.d60==='nao'&&o.exp.d90!=='pendente')return 'Com o período de 60 dias como Não renovar, deixe o de 90 dias como Pendente.';
    for(const p of EXP_P){const v=o.exp['d'+p],V=addD(parse(o.adm),p-1);if((v==='renovado'||v==='efetivado')&&V>addD(TODAY,30)&&!(f.exp&&f.exp['d'+p]===v))return `O período de ${p} dias só vence em ${br(V)}. Deixe como Pendente: o aviso para renovar aparece 5 dias antes.`}
    const ex0=f.exp||{};EXP_P.forEach(p=>{const v=o.exp['d'+p];if(id&&v!==ex0['d'+p]&&v!=='pendente')o.exp.hist.push({p,dec:v,t:TK,u:QUEM()})});
    if(id)Object.assign(f,o);else{const nid=uid();S.func.push({id:nid,lojaId:S.loja,status:'ativo',cand:f.cand,...o});const c=S.cand.find(x=>x.id===f.cand);if(c){c.etapa='Admitido';c.funcId=nid}}
    log(`${id?'Editou':'Cadastrou'} o funcionário ${o.nome}`);return true};
  const ndSync=()=>{const hd=(HOR(val('hsem'))||{}).semDom,nd=val('rod')==='ND'||hd;document.getElementById('ndtxt').textContent=hd&&val('rod')!=='ND'?'O horário escolhido tem folga no domingo':'Não trabalha domingo';['lfc','lhdom'].forEach(x=>document.getElementById(x).style.display=nd?'none':'');document.getElementById('ndnota').style.display=nd?'':'none'};
  document.getElementById('rod').addEventListener('change',ndSync);document.getElementById('hsem').addEventListener('change',ndSync);ndSync();
}
function dlgDesl(id){
  const f=S.func.find(x=>x.id===id);
  open(`<h2>Desligar ${esc(f.nome)}</h2><p class="sub">Sai da escala a partir da data e vai para a quarentena, com o histórico preservado.</p><div class="fg"><label>Data do desligamento<input type="date" id="dd" value="${TK}"></label><label>Motivo${sel('mot',['Pedido de demissão','Dispensa sem justa causa','Dispensa por justa causa','Término do contrato de experiência','Acordo entre as partes','Outro'].map(x=>[x,x]),'')}</label></div>${acts()}`);
  onOk=()=>{f.status='desligado';f.desl={data:val('dd')||TK,motivo:val('mot')};log(`Desligou ${f.nome} em ${br(f.desl.data)}`);return true};
}
function dlgSetor(id){
  const s=setor(id)||{nome:'',quadro:1,prio:'A',hor:{A:'',I:'',F:''},min:{sem:{A:1,I:0,F:1},dom:{A:1,I:0,F:1}}};
  const hs=horL();
  open(`<h2>${id?'Editar setor':'Novo setor'}</h2><div class="fg">
  <label>Nome<input type="text" id="nome" value="${esc(s.nome)}"></label><label>Quadro total<input type="number" id="q" min="0" value="${s.quadro}"></label>
  <fieldset><legend>Turnos do setor</legend><p class="mut" style="font-size:13px;margin:0 0 8px">Um turno diferenciado (ex.: Madrugada) entra na linha em que ele conta, com o mínimo dessa linha.</p>${hs.length?`<div class="h2c">${['A','I','F'].map(t=>`<span class="tag t-${t}">${TURNO[t]}</span>${sel('hr'+t,[['','Sem este turno'],...hs.filter(h=>h.turno===t).map(h=>[h.id,(TUR(h.turnoId).base?'':TUR(h.turnoId).nome+' · ')+h.nome+' · '+fmtH(h.sem)])],s.hor[t])}`).join('')}</div>`:'<p class="mut" style="margin:0">Ainda não há horários no quadro. A Gerência de RH cadastra em Cadastros e ajustes &gt; Quadro de horários.</p>'}</fieldset>
  <fieldset><legend>Mínimo de pessoas</legend><div class="h3c"><span></span><b>Seg. a sáb.</b><b>Domingo</b>${['A','I','F'].map(t=>`<span class="tag t-${t}">${TURNO[t]}</span><input type="number" min="0" id="m${t}sem" value="${s.min.sem[t]}" aria-label="Mínimo ${TURNO[t]} seg. a sáb."><input type="number" min="0" id="m${t}dom" value="${s.min.dom[t]}" aria-label="Mínimo ${TURNO[t]} domingo">`).join('')}</div></fieldset>
  <label class="full">Prioridade quando faltam pessoas na abertura e no fechamento${sel('prio',[['A','Abertura'],['F','Fechamento']],s.prio)}</label></div>${acts()}`);
  onOk=()=>{const nome=val('nome').toUpperCase();if(!nome)return 'Informe o nome do setor.';
    const hor={},min={sem:{},dom:{}};for(const t of ['A','I','F']){hor[t]=dlg.querySelector('#hr'+t)?val('hr'+t):(s.hor[t]||'');for(const w of ['sem','dom'])min[w][t]=Math.max(0,+val('m'+t+w)||0)}
    if(!hor.A&&!hor.I&&!hor.F)return 'Escolha o horário de pelo menos um turno.';
    const o={nome,quadro:Math.max(0,+val('q')||0),prio:val('prio'),hor,min};
    if(id){const sem=['A','I','F'].filter(t=>!hor[t]&&ativos(id).some(f=>f.tSem===t||f.tDom===t));if(sem.length)return `Há colaboradores no turno de ${sem.map(t=>TURNO[t].toLowerCase()).join(' e ')}. Mude o horário deles antes de tirar o turno do setor.`;Object.assign(s,o)}
    else S.setores.push({id:uid(),lojaId:S.loja,...o});
    syncH();log(`${id?'Editou':'Cadastrou'} o setor ${nome}`);return true};
}
function dlgHor(id){
  const h=HOR(id)||{nome:'',turno:'A',turnoId:'tA',sem:'',dom:''};
  const usoS=S.setores.filter(x=>x.hor&&Object.values(x.hor).includes(id)),usoF=S.func.filter(f=>f.status==='ativo'&&(f.hSem===id||f.hDom===id));
  open(`<h2>${id?'Editar horário':'Novo horário'}</h2><p class="sub">Ex.: 07:00-11:30-13:00-16:54</p><div class="fg">
  <label class="full">Nome<input type="text" id="nome" value="${esc(h.nome)}" placeholder="Ex.: Abertura padaria"></label>
  <label>Turno${sel('tu',turOpts(),h.turnoId)}</label><p class="mut" style="font-size:13px;margin:22px 0 0">Falta um turno? Crie em <b>Turnos</b>, no topo desta tela.</p>
  <label>Seg. a sáb.<input type="text" id="hs" value="${esc(h.sem)}" placeholder="07:00-11:30-13:00-16:54"></label><label>Domingo<input type="text" id="hd" value="${esc(h.dom)}" placeholder="Igual à semana"${h.semDom?' disabled':''}></label>
  <label class="full chk"><input type="checkbox" id="hsd"${h.semDom?' checked':''}> Folga no domingo (fora do rodízio)</label></div>
  ${id?`<p class="mut" style="font-size:14px">Usado por ${usoS.length} ${usoS.length===1?'setor':'setores'} e ${usoF.length} ${usoF.length===1?'colaborador':'colaboradores'}, em ${new Set([...usoS.map(x=>x.lojaId),...usoF.map(f=>f.lojaId)]).size} ${new Set([...usoS.map(x=>x.lojaId),...usoF.map(f=>f.lojaId)]).size===1?'loja':'lojas'}. Mudar o horário atualiza a escala de todos eles.</p>`:''}
  ${acts(id&&!usoS.length&&!usoF.length?'<button class="btn ghost left" data-act="delhor" data-edit>Excluir</button>':'')}`);
  onOk=()=>{const o={nome:val('nome'),turnoId:val('tu'),turno:TUR(val('tu')).papel,sem:val('hs'),dom:val('hd'),semDom:dlg.querySelector('#hsd').checked};if(/^folga$/i.test(o.dom)){o.semDom=true}if(o.semDom)o.dom='';if(!o.sem)return 'Informe o horário de segunda a sábado.';
    for(const x of [o.sem,o.dom])if(x&&!HRE.test(x))return 'Horário inválido: use 07:00-11:30-13:00-16:54.';
    if(!o.nome)o.nome=TUR(o.turnoId).nome+' '+ini(o.sem);
    if(id&&o.turno!==h.turno&&(usoS.length||usoF.length))return 'Este horário está em uso e o turno novo conta em outra linha da cobertura. Crie um horário novo para ele.';
    if(S.horarios.some(x=>x.id!==id&&x.nome.toLowerCase()===o.nome.toLowerCase()))return 'Já existe um horário com esse nome no quadro.';
    if(id)Object.assign(h,o);else S.horarios.push({id:uid(),...o});syncH();log(`${id?'Editou':'Cadastrou'} o horário ${o.nome}`);return true};
  onOk.id=id;
  const hsd=dlg.querySelector('#hsd');hsd.addEventListener('change',()=>{const i=dlg.querySelector('#hd');i.disabled=hsd.checked;if(hsd.checked)i.value=''});
}
function dlgTurno(id){
  const t=TUR(id)||{nome:'',sigla:'',papel:'A'};
  const uso=S.horarios.filter(h=>h.turnoId===id);
  open(`<h2>${id?'Editar turno':'Novo turno'}</h2><div class="fg">
  <label>Nome<input type="text" id="nome" value="${esc(t.nome)}" placeholder="Ex.: Madrugada"></label><label>Sigla na escala<input type="text" id="sg" maxlength="3" value="${esc(t.sigla)}" placeholder="Ex.: M"></label>
  <label class="full">Conta na cobertura de${t.base?`<input type="text" value="${PAPEL[t.papel]}" disabled>`:sel('pp',[['A','Abertura'],['I','Intermediário'],['F','Fechamento']],t.papel)}</label></div>
  ${t.base?'<p class="mut" style="font-size:14px">Turno principal: só nome e sigla mudam.</p>':''}
  
  ${id?`<p class="mut" style="font-size:14px">Usado em ${uso.length} ${uso.length===1?'horário':'horários'}.</p>`:''}
  ${id&&!t.base&&uso.length?`<div class="fg"><label class="full">Ao excluir, passar ${uso.length===1?'o horário':'os '+uso.length+' horários'} para o turno${sel('tdest',S.turnos.filter(x=>x.id!==id&&x.papel===t.papel).map(x=>[x.id,x.nome]),'t'+t.papel)}</label></div>`:''}
  ${acts(id&&!t.base?'<button class="btn ghost left" data-act="deltur" data-edit>Excluir turno</button>':'')}`);
  onOk=()=>{const nome=val('nome'),sigla=(val('sg')||nome[0]||'').toUpperCase().slice(0,3);if(!nome)return 'Informe o nome do turno.';
    if(['FS','FC','FD','FA','AT','FE','FER','DES'].includes(sigla))return 'Essa sigla já é usada para folgas e ausências. Escolha outra.';
    if(S.turnos.some(x=>x.id!==id&&x.nome.toLowerCase()===nome.toLowerCase()))return 'Já existe um turno com esse nome.';
    const papel=t.base?t.papel:val('pp');if(id&&papel!==t.papel&&uso.length)return 'Este turno já tem horários: para contar em outra linha, crie um turno novo.';
    if(id)Object.assign(t,{nome,sigla,papel});else S.turnos.push({id:uid(),nome,sigla,papel,base:false});syncTurnos();syncH();log(`${id?'Editou':'Cadastrou'} o turno ${nome}`);return true};
  onOk.id=id;
}
function dlgLoja(id){
  const l=S.lojas.find(x=>x.id===id)||{nome:'',cidade:'',cod:''};
  open(`<h2>${id?'Editar loja':'Nova loja'}</h2><p class="sub">${id?'':'A loja nova pode começar com os setores de outra loja. O quadro de horários é o mesmo para todas.'}</p><div class="fg"><label>Nome<input type="text" id="nome" value="${esc(l.nome)}"></label><label>Código<input type="text" id="cod" value="${esc(l.cod)}"></label><label class="full">Cidade ou bairro<input type="text" id="cid" value="${esc(l.cidade)}"></label><label class="full">Gerência (conversa no WhatsApp)<input type="text" id="gn" value="${esc(l.ger?l.ger.nome:'')}"></label><label class="full">Empresa (razão social, sai nos recibos e advertências)<input type="text" id="emp" value="${esc(l.empresa||'')}"></label><label>CNPJ<input type="text" id="cnpj" value="${esc(l.cnpj||'')}" inputmode="numeric"></label>
  ${id||!S.lojas.length?'':`<label class="full">Copiar os setores de${sel('cp',[['','Não copiar'],...ordLojas(S.lojas).map(x=>[x.id,x.nome])],S.loja)}</label>`}</div>${acts()}`);
  onOk=()=>{const nome=val('nome');if(!nome)return 'Informe o nome da loja.';
    const ger={nome:val('gn')||'Gerência '+nome};
    const empresa=val('emp'),cnpj=val('cnpj');
    if(id)Object.assign(l,{nome,cod:val('cod'),cidade:val('cid'),ger,empresa,cnpj});
    else{const nid=uid(),cp=dlg.querySelector('#cp')?val('cp'):'';S.lojas.push({id:nid,nome,cod:val('cod'),cidade:val('cid'),ger,empresa,cnpj});
      if(cp){S.setores.filter(s=>s.lojaId===cp).forEach(s=>{S.setores.push({...JSON.parse(JSON.stringify(s)),id:uid(),lojaId:nid})});syncH()}}
    log(`${id?'Editou':'Cadastrou'} a loja ${nome}`);return true};
}
function dlgFer(id){
  const x=S.fer.find(f=>f.id===id)||{data:TK,nome:'',tipo:'Nacional',lojas:'all',fechada:false,hor:{A:'',I:'',F:''},obs:''};
  open(`<h2>${id?'Editar data':'Nova data no calendário'}</h2><p class="sub">Deixe o horário em branco para manter o horário normal do setor naquele turno.</p><div class="fg">
  <label>Data<input type="date" id="dt" value="${x.data}"></label><label>Tipo${sel('tp',['Nacional','Estadual','Municipal','Data especial','Evento da loja'].map(v=>[v,v]),x.tipo)}</label>
  <label class="full">Nome<input type="text" id="nome" value="${esc(x.nome)}"></label>
  <label>Vale para${sel('lj',[['all','Todas as lojas'],...visLojas().map(l=>[l.id,l.nome])],x.lojas)}</label><label class="chk"><input type="checkbox" id="fch"${x.fechada?' checked':''}>Loja fechada neste dia</label>
  <fieldset><legend>Horário especial por turno</legend><div class="h3c" style="grid-template-columns:auto minmax(0,1fr)">${['A','I','F'].map(t=>`<span class="tag t-${t}">${TURNO[t]}</span><input type="text" id="h${t}" value="${x.hor[t]}" placeholder="Horário normal" aria-label="Horário especial ${TURNO[t]}">`).join('')}</div></fieldset>
  <label class="full">Observação<input type="text" id="obs" value="${esc(x.obs)}"></label></div>${acts(id?'<button class="btn ghost left" data-act="delfer" data-edit>Excluir</button>':'')}`);
  onOk=()=>{const o={data:val('dt'),nome:val('nome'),tipo:val('tp'),lojas:val('lj'),fechada:dlg.querySelector('#fch').checked,hor:{},obs:val('obs')};
    if(!o.data||!o.nome)return 'Informe a data e o nome.';
    for(const t of ['A','I','F']){const h=val('h'+t);if(h&&!HRE.test(h))return `Horário inválido em ${TURNO[t]}.`;o.hor[t]=h}
    if(id)Object.assign(x,o);else S.fer.push({id:uid(),...o});
    log(`${id?'Editou':'Cadastrou'} o feriado ${o.nome} (${br(o.data)})`);return true};
  onOk.id=id;
}

/* ---------- horas extras ---------- */
// Padrões de cálculo: hora normal = salário base ÷ 210 (jornada de 6 horas: ÷ 150); a 70% = × 1,70; a 100% = × 2
const JOR={'':{nome:'Jornada cheia',div:210},'6h':{nome:'Jornada de 6 horas',div:150}};
const divDe=f=>(JOR[(f&&f.jornada)||'']||JOR['']).div;
const DG_VALOR=350; // pagamento de domingo do gerente, já preenchido e editável
const HXP={N:{nome:'Horas normais',rec:'HORAS NORMAIS',f:1,x:''},P70:{nome:'Horas a 70%',rec:'HORAS EXTRAS 70%',f:1.7,x:' × 1,70'},P100:{nome:'Horas a 100%',rec:'HORAS EXTRAS 100%',f:2,x:' × 2'}};
const c2=v=>Math.round((v+1e-9)*100)/100;           // centavos
const rInt=v=>Math.floor(c2(v)+0.5);                  // total do recibo: até 0,49 desce, de 0,50 em diante sobe
const moeda=v=>(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const moedaI=v=>'R$ '+(v||0).toLocaleString('pt-BR');
const numBR=s=>{s=String(s||'').replace(/R\$|\s/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)&&n>=0?n:NaN};
const hxMin=(i,f)=>{if(!i||!f)return 0;let m=hm(f)-hm(i);if(m<=0)m+=1440;return m};
const hDur=m=>Math.floor(m/60)+'h'+(m%60?pad(m%60):'');
const hDec=m=>(m/60).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
// valor da hora em centavos; valor a pagar = valor da hora × horas, em centavos
const hxCalc=(sal,p,min,div=210)=>{const vh=c2(sal/div*HXP[p].f);return {vh,valor:c2(vh*min/60)}};
const hxSug=k=>{if(!k)return 'N';return parse(k).getDay()===0||ferOf(k)?'P100':'N'};
const empresaDe=f=>{const l=S.lojas.find(x=>x.id===f.lojaId)||{};return {nome:f.empresa||l.empresa||'',cnpj:f.cnpj||l.cnpj||''}};
// Avisos (só sinaliza, nunca trava): limite de 1h30 por dia e trabalho na folga
function hxAvisos(f,k,min){const a=[];if(!f||!k||!min)return a;const d=parse(k);
  const ja=S.hx.filter(x=>x.funcId===f.id&&x.data===k).reduce((s,x)=>s+x.min,0);
  if(min+ja>90)a.push(`Passa de 1h30 no dia (${hDur(min+ja)}${ja?', somando o que já foi lançado':''}). A regra da rede é no máximo 1h30 por dia.`);
  const fe=ferOf(k),ck=f.id+'|'+k;let code=S.occ[ck]||base(f,d);if(S.hdia&&S.hdia[ck])code='A';
  if(fe&&fe.fechada)a.push(`${br(k)} é ${fe.nome}, com a loja fechada.`);
  else if(!WORK.has(code))a.push(`Na escala, ${br(k)} está como ${(LBL[code]||code).toLowerCase()} para ${f.nome}. A rede não usa trabalho na folga (dobra).`);
  return a}
function hxPrev(){const H=UI.hx,f=S.func.find(x=>x.id===H.f),p=H.p||hxSug(H.d),min=hxMin(H.i,H.e),s=f&&setor(f.setorId);
  const quem=f?`<div class="hxwho"><b>${esc(f.nome)}</b><small>${esc(s?s.nome:'')}${f.mat?' · matrícula '+esc(f.mat):''}</small></div>`:'';
  if(!f)return `<p class="hxlab">Valor a pagar</p><p class="hxbig hxoff">R$ 0,00</p><p class="hxhint">Escolha o colaborador, o dia e o horário para ver o valor.</p>`;
  if(!f.salario)return `${quem}<p class="hxhint">Sem salário base no cadastro. Cadastre para calcular as horas.</p><button class="btn sm hxbtn" data-act="func" data-id="${f.id}">Abrir cadastro</button>`;
  const dv=divDe(f),c=hxCalc(f.salario,p,min,dv),av=hxAvisos(f,H.d,min),fe=H.d&&ferOf(H.d),d=H.d&&parse(H.d);
  return `${quem}<p class="hxlab">Valor a pagar</p><p class="hxbig${min?'':' hxoff'}">${moeda(min?c.valor:0)}</p>
  <dl class="hxdl"><div><dt>Dia</dt><dd>${d?br(d)+' · '+DOWL[d.getDay()]+(fe?' · '+esc(fe.nome):''):'—'}</dd></div><div><dt>Horário</dt><dd>${min?H.i+' às '+H.e:'—'}</dd></div><div><dt>Total de horas</dt><dd>${min?hDur(min)+' <small>('+hDec(min)+' h)</small>':'—'}</dd></div><div><dt>${HXP[p].nome}</dt><dd>${moeda(c.vh)} por hora</dd></div><div><dt>Salário base</dt><dd>${moeda(f.salario)}</dd></div><div><dt>Jornada</dt><dd>${dv===150?'6 horas':'Cheia'} · ÷ ${dv}</dd></div></dl>${av.map(t=>`<p class="hxav">${esc(t)}</p>`).join('')}`}
const hxUpd=()=>{const b=$('#hxprev');if(b){b.innerHTML=hxPrev();permUI(b)}};
function hxIn(t){const H=UI.hx,k={hxf:'f',hxd:'d',hxi:'i',hxe:'e',hxo:'obs'}[t.id];H[k]=t.value;
  if(t.id==='hxd'){H.p=hxSug(H.d);H.pMan=false;main.querySelectorAll('[data-hxp]').forEach(x=>x.checked=x.dataset.hxp===H.p)}hxUpd()}
const hxQuando=ds=>{const a=parse(ds[0]),b=parse(ds[ds.length-1]),aa=String(a.getFullYear()).slice(2);if(ds.length===1)return 'DIA '+brs(a)+'/'+aa;
  return 'DE '+(a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()?pad(a.getDate()):brs(a))+' A '+brs(b)};
// Recibo no modelo do RH: uma linha por padrão (dia único ou período), total arredondado para real inteiro
function reciboDe(fid,ini,fim){const xs=S.hx.filter(x=>x.funcId===fid&&x.data>=ini&&x.data<=fim).sort((a,b)=>a.data<b.data?-1:1);if(!xs.length)return null;
  const f=S.func.find(x=>x.id===fid)||{nome:xs[0].nome,lojaId:xs[0].lojaId},em=empresaDe(f),g={};xs.forEach(x=>{(g[x.padrao]=g[x.padrao]||[]).push(x)});
  const linhas=['P70','P100','N'].filter(p=>g[p]).map(p=>[HXP[p].rec+' '+hxQuando([...new Set(g[p].map(x=>x.data))].sort()),c2(g[p].reduce((s,x)=>s+x.valor,0))]);
  const tot=rInt(linhas.reduce((s,l)=>s+l[1],0));
  return {html:recHtml(em,xs[0].mat,f.nome,linhas,tot),xs,tot,f,em}}
function recHtml(em,mat,nome,linhas,tot){
  return `<div class="rec"><table class="rec-cab"><tr><th>EMPRESA:</th><td colspan="2">${esc(em.nome)||'&nbsp;'}</td></tr><tr><th>CNPJ:</th><td colspan="2">${esc(em.cnpj)||'&nbsp;'}</td></tr><tr><th>NOME DO FUNCIONÁRIO:</th><td class="mat">${esc(mat||'')}</td><td>${esc(nome)}</td></tr></table>
  <table class="rec-it"><colgroup><col><col style="width:120px"><col style="width:120px"></colgroup><thead><tr><th colspan="2">DESCRIÇÃO</th><th>VALOR</th></tr></thead><tbody>${linhas.map(([d,v])=>`<tr><td colspan="2">${esc(d)}</td><td class="v">${moeda(v)}</td></tr>`).join('')}</tbody><tfoot><tr><td class="nb"></td><td class="tl">TOTAL</td><td class="v"><b>${moedaI(tot)}</b></td></tr></tfoot></table>
  <p class="rec-ass"><span>Recebi em: ___/____/_______</span><span>Assinatura do funcionário: ___________________________________</span></p></div>`}
// Domingo do gerente: valor fechado por domingo, recibo próprio no mesmo modelo
function reciboDg(fid,ini,fim){const xs=S.dg.filter(x=>x.funcId===fid&&x.data>=ini&&x.data<=fim).sort((a,b)=>a.data<b.data?-1:1);if(!xs.length)return null;
  const f=S.func.find(x=>x.id===fid)||{nome:xs[0].nome,lojaId:xs[0].lojaId},em=empresaDe(f),aa=d=>String(parse(d).getFullYear()).slice(2);
  const linhas=xs.map(x=>['DOMINGO TRABALHADO DIA '+brs(parse(x.data))+'/'+aa(x.data),c2(x.valor)]),tot=rInt(linhas.reduce((s,l)=>s+l[1],0));
  return {html:recHtml(em,xs[0].mat,f.nome,linhas,tot),xs,tot,f,em}}
function dlgReciboDg(fid,ini,fim){const r=reciboDg(fid,ini,fim);if(!r){toast('Sem pagamento de domingo no período.');return}
  const emi=r.xs.filter(x=>x.rec).length;
  open(`<h2>Recibo de domingo</h2><p class="sub">${esc(r.f.nome)} · ${br(ini)} a ${br(fim)} · ${r.xs.length} ${r.xs.length>1?'domingos':'domingo'}${emi?` · ${emi===r.xs.length?'já impresso':emi+' já impressos'} antes`:''}</p>${r.em.nome?'':'<p class="hxav">Falta a empresa e o CNPJ do recibo. Cadastre em Lojas (Editar) ou no cadastro do colaborador.</p>'}<div class="recwrap">${r.html}</div>
  <div class="acts"><button class="btn ghost" data-act="close">Fechar</button><button class="btn" data-act="recprint" data-k="dg" data-id="${fid}" data-ini="${ini}" data-fim="${fim}">Imprimir ou salvar em PDF</button></div>`)}
const domAnt=k=>{const d=parse(k);d.setDate(d.getDate()-d.getDay());return key(d)};
function dlgDg(){const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo').sort((a,b)=>a.nome<b.nome?-1:1),u=UI.dgf&&fs.some(f=>f.id===UI.dgf)?UI.dgf:'';
  open(`<h2>Pagamento de domingo</h2><p class="sub">${esc(loja().nome)}</p><div class="fg"><label class="full">Gerente<select id="dgf"><option value="">Escolha</option>${fs.map(f=>`<option value="${f.id}"${f.id===u?' selected':''}>${esc(f.nome)} · ${esc((setor(f.setorId)||{}).nome||'')}</option>`).join('')}</select></label>
  <label>Domingo<input type="date" id="dgd" value="${domAnt(TK)}"></label><label>Valor (R$)<input type="text" id="dgv" inputmode="decimal" value="${DG_VALOR.toLocaleString('pt-BR',{minimumFractionDigits:2})}"></label>
  <label class="full">Observação<input type="text" id="dgo" placeholder="Opcional"></label></div>${acts('','Lançar e gerar recibo')}`);
  onOk=()=>{const f=S.func.find(x=>x.id===val('dgf')),k=val('dgd'),v=numBR(val('dgv'));
    if(!f)return 'Escolha o gerente.';if(!k)return 'Informe o domingo.';if(v==null||Number.isNaN(v)||!v)return 'Valor inválido. Escreva, por exemplo, 350,00.';
    if(S.dg.some(x=>x.funcId===f.id&&x.data===k))return `${f.nome} já tem pagamento de domingo em ${br(k)}.`;
    const s=setor(f.setorId);UI.dgf=f.id;
    S.dg.push({id:uid(),lojaId:f.lojaId,funcId:f.id,nome:f.nome,mat:f.mat||'',setor:s?s.nome:'',data:k,valor:c2(v),obs:val('dgo'),t:stamp(),u:QUEM()});
    log(`Lançou pagamento de domingo para ${f.nome} em ${br(k)}: ${moeda(c2(v))}`);
    const m=parse(k),ini=key(new Date(m.getFullYear(),m.getMonth(),1)),fim=key(new Date(m.getFullYear(),m.getMonth()+1,0));
    if(UI.hx)UI.hx.mes=ini;setTimeout(()=>dlgReciboDg(f.id,ini,fim),60);return true}}
function dlgRecibo(fid,ini,fim){const r=reciboDe(fid,ini,fim);if(!r){toast('Sem horas lançadas no período.');return}
  const emi=r.xs.filter(x=>x.rec).length;
  open(`<h2>Recibo de horas</h2><p class="sub">${esc(r.f.nome)} · ${br(ini)} a ${br(fim)} · ${r.xs.length} ${r.xs.length>1?'lançamentos':'lançamento'}${emi?` · ${emi===r.xs.length?'já impresso':emi+' já impressos'} antes`:''}</p>${r.em.nome?'':'<p class="hxav">Falta a empresa e o CNPJ do recibo. Cadastre em Lojas (Editar) ou no cadastro do colaborador.</p>'}<div class="recwrap">${r.html}</div>
  <div class="acts"><button class="btn ghost" data-act="close">Fechar</button><button class="btn" data-act="recprint" data-id="${fid}" data-ini="${ini}" data-fim="${fim}">Imprimir ou salvar em PDF</button></div>`)}
const hxLojas=()=>visLojas().map(l=>l.id);
V.horasextras=()=>{
  const H=UI.hx=UI.hx||{mes:key(new Date(TODAY.getFullYear(),TODAY.getMonth(),1)),f:'',d:TK,i:'',e:'',obs:'',p:'',pMan:false};
  const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo').sort((a,b)=>a.nome<b.nome?-1:1);if(H.f&&!fs.some(f=>f.id===H.f))H.f='';
  const m0=parse(H.mes),k0=H.mes,k1=key(new Date(m0.getFullYear(),m0.getMonth()+1,0)),p=H.p||hxSug(H.d);
  const xs=S.hx.filter(x=>x.lojaId===S.loja&&x.data>=k0&&x.data<=k1).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.nome<b.nome?-1:1);
  const pf={};xs.forEach(x=>{(pf[x.funcId]=pf[x.funcId]||[]).push(x)});
  const rs=Object.values(pf).map(L=>({id:L[0].funcId,nome:L[0].nome,setor:L[0].setor,n:L.length,min:L.reduce((s,x)=>s+x.min,0),v:c2(L.reduce((s,x)=>s+x.valor,0)),rec:L.every(x=>x.rec)})).sort((a,b)=>a.nome<b.nome?-1:1);
  const semSal=fs.filter(f=>!f.salario).length,mt=MES[m0.getMonth()]+' de '+m0.getFullYear();
  const dgs=S.dg.filter(x=>x.lojaId===S.loja&&x.data>=k0&&x.data<=k1).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.nome<b.nome?-1:1);
  return `<div class="head"><div><h1>Horas extras</h1></div><div class="ctl"><a class="btn ghost" href="#horaspagas" data-p="hx_rel">Relatório de horas pagas</a></div></div>
  <div class="hxwrap noprint" data-edit="hx"><section class="hxf"><div class="hxtop"><h2>Novo lançamento</h2><span class="hxloja">${esc(loja().nome)}</span></div>${semSal?`<p class="hxnote">${semSal} ${semSal>1?'colaboradores ainda estão':'colaborador ainda está'} sem salário base no cadastro.</p>`:''}
  <p class="hxstep"><i>1</i>Colaborador</p><select id="hxf" class="hxin"><option value="">Escolha o colaborador</option>${fs.map(f=>`<option value="${f.id}"${f.id===H.f?' selected':''}>${esc(f.nome)} · ${esc((setor(f.setorId)||{}).nome||'')}${f.salario?'':' (sem salário base)'}</option>`).join('')}</select>
  <p class="hxstep"><i>2</i>Quando</p><div class="hxrow"><label>Dia<input type="date" id="hxd" class="hxin" value="${H.d}"></label><label>Início<input type="time" id="hxi" class="hxin" value="${H.i}"></label><label>Fim<input type="time" id="hxe" class="hxin" value="${H.e}"></label></div>
  <p class="hxstep"><i>3</i>Padrão de cálculo</p><div class="hxchips" role="group" aria-label="Padrão de cálculo">${Object.entries(HXP).map(([k,v])=>`<label class="hxchip"><input type="checkbox" data-hxp="${k}"${k===p?' checked':''}><span>${v.nome}</span></label>`).join('')}</div><p class="hxtip">Domingo e feriado mudam sozinhos para 100%.</p>
  <p class="hxstep"><i>4</i>Observação <small>opcional</small></p><input type="text" id="hxo" class="hxin" value="${esc(H.obs)}" placeholder="Ex.: cobertura do fechamento, inventário">
  <button class="btn hxgo" data-act="hxlancar">Lançar horas</button></section>
  <aside class="hxsum" id="hxprev" aria-live="polite">${hxPrev()}</aside></div>
  <section><div class="hxhead"><h2>Lançamentos de ${mt}</h2><div class="ctl"><button class="btn ghost sm" data-act="hxmes" data-v="-1" aria-label="Mês anterior">‹</button><button class="btn ghost sm" data-act="hxmes" data-v="1" aria-label="Próximo mês">›</button></div></div>
  ${xs.length?`<div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Dia</th><th>Colaborador</th><th>Setor</th><th>Horário</th><th class="num">Horas</th><th>Padrão</th><th class="num">Valor da hora</th><th class="num">Valor</th><th>Recibo</th><th></th></tr></thead><tbody>
  ${xs.map(x=>`<tr><td data-l="Dia">${br(x.data)} <span class="mut">${DOW[parse(x.data).getDay()]}</span></td><td data-l="Colaborador"><b>${esc(x.nome)}</b>${x.obs?`<br><small class="mut">${esc(x.obs)}</small>`:''}</td><td data-l="Setor">${esc(x.setor)}</td><td data-l="Horário">${x.ini} às ${x.fim}</td><td class="num" data-l="Horas">${hDur(x.min)}</td><td data-l="Padrão">${HXP[x.padrao].nome}</td><td class="num" data-l="Valor da hora">${moeda(x.vh)}${x.div===150?'<br><small class="mut">6 horas · ÷ 150</small>':''}</td><td class="num" data-l="Valor"><b>${moeda(x.valor)}</b></td><td data-l="Recibo">${x.rec?`<span class="tag t-ok">Impresso ${brs(parse(x.rec))}</span>`:'<span class="mut">—</span>'}</td><td><button class="link" data-act="hxdel" data-id="${x.id}" data-edit="hx">Excluir</button></td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">Nenhuma hora extra lançada em ${mt} nesta loja.</p>`}</section>
  ${rs.length?`<section style="margin-top:28px"><h2>Recibos de ${mt}</h2><div class="scroll"><table class="stack"><thead><tr><th>Colaborador</th><th>Setor</th><th class="num">Lançamentos</th><th class="num">Horas</th><th class="num">Valor</th><th class="num">Total do recibo</th><th></th></tr></thead><tbody>
  ${rs.map(r=>`<tr><td data-l="Colaborador"><b>${esc(r.nome)}</b></td><td data-l="Setor">${esc(r.setor)}</td><td class="num" data-l="Lançamentos">${r.n}</td><td class="num" data-l="Horas">${hDur(r.min)}</td><td class="num" data-l="Valor">${moeda(r.v)}</td><td class="num" data-l="Total do recibo"><b>${moedaI(rInt(r.v))}</b></td><td><button class="btn sm${r.rec?' ghost':''}" data-act="hxrec" data-id="${r.id}" data-ini="${k0}" data-fim="${k1}" data-edit="hx">${r.rec?'Ver recibo':'Recibo'}</button></td></tr>`).join('')}</tbody></table></div></section>`:''}
  <section style="margin-top:28px" data-edit="hx"><div class="hxhead"><h2>Domingo do gerente · ${mt}</h2><div class="ctl"><button class="btn sm" data-act="dglanc">Pagamento de domingo</button></div></div>
  ${dgs.length?`<div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Domingo</th><th>Gerente</th><th>Setor</th><th class="num">Valor</th><th>Recibo</th><th></th></tr></thead><tbody>
  ${dgs.map(x=>`<tr><td data-l="Domingo">${br(x.data)}${parse(x.data).getDay()?` <span class="mut">${DOW[parse(x.data).getDay()]}</span>`:''}</td><td data-l="Gerente"><b>${esc(x.nome)}</b>${x.obs?`<br><small class="mut">${esc(x.obs)}</small>`:''}</td><td data-l="Setor">${esc(x.setor)}</td><td class="num" data-l="Valor"><b>${moeda(x.valor)}</b></td><td data-l="Recibo">${x.rec?`<span class="tag t-ok">Impresso ${brs(parse(x.rec))}</span>`:'<span class="mut">—</span>'}</td><td><button class="btn sm${x.rec?' ghost':''}" data-act="dgrec" data-id="${x.funcId}" data-ini="${k0}" data-fim="${k1}">${x.rec?'Ver recibo':'Recibo'}</button> <button class="link" data-act="dgdel" data-id="${x.id}">Excluir</button></td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">Nenhum pagamento de domingo em ${mt} nesta loja.</p>`}</section>`;
};
V.horaspagas=()=>{
  const m0=new Date(TODAY.getFullYear(),TODAY.getMonth(),1);
  const R=UI.hp=UI.hp||{ini:key(m0),fim:key(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0)),loja:'',setor:'',colab:''};
  const vl=visLojas();ljRel(R);
  const lids=R.loja==='all'?vl.map(l=>l.id):[R.loja],todas=lids.length>1,lnome=id=>(S.lojas.find(l=>l.id===id)||{nome:''}).nome;
  const b0=S.hx.filter(x=>lids.includes(x.lojaId)&&x.data>=R.ini&&x.data<=R.fim);
  const setN=[...new Set([...S.setores.filter(s=>lids.includes(s.lojaId)).map(s=>s.nome),...b0.map(x=>x.setor)])].filter(Boolean).sort();
  if(R.setor&&!setN.includes(R.setor))R.setor='';
  const b1=R.setor?b0.filter(x=>x.setor===R.setor):b0;
  const cm=new Map();S.func.filter(f=>lids.includes(f.lojaId)&&(!R.setor||(setor(f.setorId)||{}).nome===R.setor)&&(f.status==='ativo'||b1.some(x=>x.funcId===f.id))).forEach(f=>cm.set(f.id,f.nome));b1.forEach(x=>{if(!cm.has(x.funcId))cm.set(x.funcId,x.nome)});
  const cols=[...cm].sort((a,b)=>a[1]<b[1]?-1:1);if(R.colab&&!cm.has(R.colab))R.colab='';
  const xs=(R.colab?b1.filter(x=>x.funcId===R.colab):b1).slice().sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.nome<b.nome?-1:1);
  const pf={};xs.forEach(x=>{(pf[x.funcId]=pf[x.funcId]||[]).push(x)});
  const rs=Object.values(pf).map(L=>{const o={id:L[0].funcId,nome:L[0].nome,loja:L[0].lojaId,setor:L[0].setor,m:{N:0,P70:0,P100:0},vp:{N:0,P70:0,P100:0},min:0,v:0};L.forEach(x=>{o.m[x.padrao]+=x.min;o.vp[x.padrao]+=x.valor;o.min+=x.min;o.v+=x.valor});o.v=c2(o.v);o.t=rInt(o.v);return o}).sort((a,b)=>a.nome<b.nome?-1:1);
  const tm=xs.reduce((s,x)=>s+x.min,0),tv=c2(xs.reduce((s,x)=>s+x.valor,0)),tp=rs.reduce((s,r)=>s+r.t,0);
  const pm=k=>xs.filter(x=>x.padrao===k).reduce((s,x)=>s+x.min,0);
  const atalho=[['mes','Este mês'],['ant','Mês anterior'],['tri','Últimos 3 meses'],['ano','Este ano'],['anoant','Ano passado']],podeRec=pode('hx');
  const filtro=[R.setor&&'Setor '+R.setor,R.colab&&cm.get(R.colab)].filter(Boolean).join(' · ');
  // Média por colaborador no período: total pago (como no recibo) e horas divididos pelos meses do período
  const pI=parse(R.ini),pF=parse(R.fim),nMes=(pF.getFullYear()-pI.getFullYear())*12+pF.getMonth()-pI.getMonth()+1,vis=R.vis||'tot';
  const nMc=r=>new Set(pf[r.id].map(x=>x.data.slice(0,7))).size,med=v=>c2(v/nMes);
  const mediaHtml=`<section><h2>Média por colaborador</h2><p class="mut" style="margin:4px 0 8px">${br(R.ini)} a ${br(R.fim)} · ${nMes} ${nMes===1?'mês':'meses'}</p><div class="scroll"><table class="stack"><thead><tr><th>Colaborador</th>${todas?'<th>Loja</th>':''}<th>Setor</th><th class="num">Meses com horas</th><th class="num">Total de horas</th><th class="num">Total pago</th><th class="num">Média de horas por mês</th><th class="num">Média paga por mês</th></tr></thead><tbody>
  ${rs.map(r=>`<tr><td data-l="Colaborador"><b>${esc(r.nome)}</b></td>${todas?`<td data-l="Loja">${esc(lnome(r.loja))}</td>`:''}<td data-l="Setor">${esc(r.setor)}</td><td class="num" data-l="Meses com horas">${nMc(r)} de ${nMes}</td><td class="num" data-l="Total de horas">${hDur(r.min)}</td><td class="num" data-l="Total pago">${moedaI(r.t)}</td><td class="num" data-l="Média de horas por mês">${hDur(Math.round(r.min/nMes))}</td><td class="num" data-l="Média paga por mês"><b>${moeda(med(r.t))}</b></td></tr>`).join('')}
  <tr class="hxtot"><td data-l="Média geral"><b>Média por colaborador</b></td>${todas?'<td></td>':''}<td></td><td></td><td class="num">${hDur(Math.round(tm/rs.length))}</td><td class="num">${moeda(c2(tp/rs.length))}</td><td class="num">${hDur(Math.round(tm/rs.length/nMes))}</td><td class="num"><b>${moeda(c2(tp/rs.length/nMes))}</b></td></tr></tbody></table></div></section>`;
  // Resumo para a Diretoria: um bloco por loja, colaborador e valor pago (como no recibo), total por loja e total geral
  const mesUnico=R.ini.slice(8)==='01'&&R.fim===key(new Date(pI.getFullYear(),pI.getMonth()+1,0));
  const titDir='Horas extras · '+(mesUnico?R.ini.slice(5,7)+'/'+R.ini.slice(0,4):br(R.ini)+' a '+br(R.fim));
  const porLoja=lids.map(id=>({id,rs:rs.filter(x=>x.loja===id)})).filter(g=>g.rs.length);
  const dirHtml=`<section class="hxdir"><h2 class="hxdir-t">${esc(titDir)}</h2>${filtro?`<p class="mut hxdir-f">${esc(filtro)}</p>`:''}
  ${porLoja.map(g=>{const t=g.rs.reduce((a,x)=>a+x.t,0),sm=(k,c)=>g.rs.reduce((a,x)=>a+x[c][k],0),hc=(m,v)=>m?`<td class="num h">${hDur(m)}</td><td class="num r">${moeda(c2(v))}</td>`:`<td class="num h">—</td><td class="num r">—</td>`;return `<div class="hxdir-l"><h3>${esc(lnome(g.id))}</h3><table><thead><tr><th rowspan="2">Colaborador</th><th class="num gp" colspan="2">Horas normais</th><th class="num gp" colspan="2">Horas 70%</th><th class="num gp" colspan="2">Horas 100%</th><th class="num" rowspan="2">Valor</th></tr><tr><th class="num h">Horas</th><th class="num r">R$</th><th class="num h">Horas</th><th class="num r">R$</th><th class="num h">Horas</th><th class="num r">R$</th></tr></thead><tbody>${g.rs.map(x=>`<tr><td>${esc(x.nome)}</td>${hc(x.m.N,x.vp.N)}${hc(x.m.P70,x.vp.P70)}${hc(x.m.P100,x.vp.P100)}<td class="num">${moedaI(x.t)}</td></tr>`).join('')}<tr class="tot"><td>Total</td>${hc(sm('N','m'),sm('N','vp'))}${hc(sm('P70','m'),sm('P70','vp'))}${hc(sm('P100','m'),sm('P100','vp'))}<td class="num">${moedaI(t)}</td></tr></tbody></table></div>`}).join('')}
  <div class="hxdir-g"><span>Total geral</span><span class="hxdir-gh">${['N','P70','P100'].filter(k=>pm(k)).map(k=>({N:'Normais: ',P70:'70%: ',P100:'100%: '})[k]+hDur(pm(k))+' · '+moeda(c2(xs.filter(x=>x.padrao===k).reduce((a,x)=>a+x.valor,0)))).join('&ensp;|&ensp;')}</span><b>${moedaI(tp)}</b></div></section>`;
  return `<div class="head"><div><h1>Relatório de horas pagas</h1></div>
  ${R.loja?'<div class="ctl"><button class="btn" data-act="print">Imprimir ou salvar em PDF</button></div>':''}</div>
  <div class="pimp noprint"><b>Período</b>${atalho.map(([k,l])=>`<button class="btn ghost sm" data-act="hpper" data-v="${k}">${l}</button>`).join('')}<span class="pform"><label>De<input type="date" id="hpini" value="${R.ini}"></label><label>Até<input type="date" id="hpfim" value="${R.fim}"></label><button class="btn ghost sm" data-act="hpaplicar">Aplicar</button></span></div>
  <div class="pimp noprint"><label>Loja${selLj('hploja',R.loja,true)}</label>
  <label>Setor<select id="hpsetor"><option value="">Todos os setores</option>${setN.map(s=>`<option${s===R.setor?' selected':''}>${esc(s)}</option>`).join('')}</select></label>
  <label>Colaborador<select id="hpcolab"><option value="">Todos os colaboradores</option>${cols.map(([id,n])=>`<option value="${id}"${id===R.colab?' selected':''}>${esc(n)}</option>`).join('')}</select></label></div>`+(!R.loja?semLoja():`
  <p class="rxtit"><b>${todas?'Todas as lojas':esc(lnome(lids[0]))}</b>${filtro?' · '+esc(filtro):''} · ${br(R.ini)} a ${br(R.fim)} · emitido em ${br(TK)}</p>
  ${vis==='dir'&&xs.length?'':`<div class="kpis"><div class="kpi"><b>${hDur(tm)}</b><span>Horas pagas em ${xs.length} ${xs.length===1?'lançamento':'lançamentos'}</span></div><div class="kpi"><b>${moedaI(tp)}</b><span>Total pago (recibos arredondados)</span></div><div class="kpi"><b>${hDur(pm('P70'))}</b><span>Horas a 70%</span></div><div class="kpi"><b>${hDur(pm('P100'))}</b><span>Horas a 100%</span></div>${pm('N')?`<div class="kpi"><b>${hDur(pm('N'))}</b><span>Horas normais</span></div>`:''}<div class="kpi"><b>${rs.length}</b><span>${rs.length===1?'Colaborador':'Colaboradores'}</span></div>${rs.length?`<div class="kpi"><b>${moedaI(Math.round(tp/rs.length))}</b><span>Média por colaborador</span></div>`:''}</div>`}
  ${xs.length?`<div class="ctl noprint" style="margin:0 0 12px">${[['tot','Totais por colaborador'],['med','Média por colaborador'],['dir','Resumo para a Diretoria']].map(([k,l])=>`<button class="seg${vis===k?' on':''}" data-act="hpvis" data-v="${k}">${l}</button>`).join('')}</div>
  ${vis==='dir'?dirHtml:vis==='med'?mediaHtml:`<section><h2>Por colaborador</h2><div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Colaborador</th>${todas?'<th>Loja</th>':''}<th>Setor</th><th class="num">Normais</th><th class="num">70%</th><th class="num">100%</th><th class="num">Total de horas</th><th class="num">Valor</th><th class="num">Pago</th>${podeRec?'<th class="noprint"></th>':''}</tr></thead><tbody>
  ${rs.map(r=>`<tr><td data-l="Colaborador"><b>${esc(r.nome)}</b></td>${todas?`<td data-l="Loja">${esc(lnome(r.loja))}</td>`:''}<td data-l="Setor">${esc(r.setor)}</td><td class="num" data-l="Normais">${r.m.N?hDur(r.m.N):'—'}</td><td class="num" data-l="70%">${r.m.P70?hDur(r.m.P70):'—'}</td><td class="num" data-l="100%">${r.m.P100?hDur(r.m.P100):'—'}</td><td class="num" data-l="Total de horas">${hDur(r.min)}</td><td class="num" data-l="Valor">${moeda(r.v)}</td><td class="num" data-l="Pago"><b>${moedaI(r.t)}</b></td>${podeRec?`<td class="noprint"><button class="btn ghost sm" data-act="hxrec" data-id="${r.id}" data-ini="${R.ini}" data-fim="${R.fim}" data-edit="hx">Recibo</button></td>`:''}</tr>`).join('')}
  <tr class="hxtot"><td data-l="Total"><b>Total</b></td>${todas?'<td></td>':''}<td></td><td class="num">${pm('N')?hDur(pm('N')):'—'}</td><td class="num">${pm('P70')?hDur(pm('P70')):'—'}</td><td class="num">${pm('P100')?hDur(pm('P100')):'—'}</td><td class="num"><b>${hDur(tm)}</b></td><td class="num">${moeda(tv)}</td><td class="num"><b>${moedaI(tp)}</b></td>${podeRec?'<td class="noprint"></td>':''}</tr></tbody></table></div></section>`}
  ${vis==='dir'?'':`<section style="margin-top:28px"><h2>Lançamentos</h2><div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Dia</th><th>Colaborador</th>${todas?'<th>Loja</th>':''}<th>Setor</th><th>Horário</th><th class="num">Horas</th><th>Padrão</th><th class="num">Salário base</th><th class="num">Valor da hora</th><th class="num">Valor</th><th>Lançado por</th></tr></thead><tbody>
  ${xs.map(x=>`<tr><td data-l="Dia">${br(x.data)} <span class="mut">${DOW[parse(x.data).getDay()]}</span></td><td data-l="Colaborador">${esc(x.nome)}</td>${todas?`<td data-l="Loja">${esc(lnome(x.lojaId))}</td>`:''}<td data-l="Setor">${esc(x.setor)}</td><td data-l="Horário">${x.ini} às ${x.fim}</td><td class="num" data-l="Horas">${hDur(x.min)}</td><td data-l="Padrão">${HXP[x.padrao].nome}</td><td class="num" data-l="Salário base">${moeda(x.salario)}</td><td class="num" data-l="Valor da hora">${moeda(x.vh)}${x.div===150?'<br><small class="mut">÷ 150</small>':''}</td><td class="num" data-l="Valor"><b>${moeda(x.valor)}</b></td><td data-l="Lançado por"><small>${esc(x.u)} · ${esc(x.t)}${x.rec?' · recibo '+brs(parse(x.rec)):''}</small></td></tr>`).join('')}</tbody></table></div></section>`}`:`<div class="vazio"><h2>Nenhuma hora paga no filtro</h2><p>Troque o período ou os filtros. As horas aparecem aqui assim que são lançadas em Horas extras.</p></div>`}`);
};

/* ---------- advertências ---------- */
// CPF: '' vazio, null inválido, senão 000.000.000-00
const cpfF=s=>{const d=String(s||'').replace(/\D/g,'');if(!d)return String(s||'').trim()?null:'';if(d.length!==11||/^(\d)\1+$/.test(d))return null;
  const dv=n=>{let t=0;for(let i=0;i<n;i++)t+=+d[i]*(n+1-i);return t*10%11%10};return dv(9)===+d[9]&&dv(10)===+d[10]?d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,'$1.$2.$3-$4'):null};
const ADS={pend:['Pendente','t-warn'],aplic:['Aplicada','t-ok']};
const advTagSt=x=>`<span class="tag ${ADS[x.st][1]}">${ADS[x.st][0]}</span>`;
const advOrd=(a,b)=>a.data<b.data?1:a.data>b.data?-1:0;
const advDe=fid=>S.adv.filter(x=>x.funcId===fid).sort(advOrd);
const advN=n=>n+(n===1?' advertência':' advertências');
const advTag=fid=>{const n=pode('adv_ver')?advDe(fid).length:0;return n?`<button class="tag t-warn tagbt adbt" data-act="advhist" data-id="${fid}">${advN(n)}</button>`:''};
const advLista=fid=>`<ul class="adh">${advDe(fid).map(x=>`<li><div><b>${esc(x.motivo)}</b><small>${br(x.data)} · gerada por ${esc(x.u)}${x.anexo?' · assinada anexada em '+esc(x.anexo.t):''}</small></div><div>${advTagSt(x)} <button class="link" type="button" data-act="advver" data-id="${x.id}">Ver</button></div></li>`).join('')}</ul>`;
// Documento no modelo padrão do RH
function advDoc(x){const d=parse(x.data),m=MES[d.getMonth()],e=v=>esc(v)||'&nbsp;';
  return `<div class="addoc"><h3>ADVERTÊNCIA DISCIPLINAR</h3><div class="adc"><div class="ad2"><p>Empresa:<br>${e(x.emp)}</p><p>CNPJ/CEI:<br>${e(x.cnpj)}</p></div>
  <div class="ad2"><p>Empregado: &nbsp;${e(x.nome)}</p><p>CPF: &nbsp;${e(x.cpf)}</p></div>
  <p>Pelo presente, viemos aplicar a V.Sa. a pena de advertência pela falta abaixo discriminada:</p><p class="admot">${e(x.motivo)}</p>
  <p>Esperamos que no futuro procure evitar a reincidência, para que não tenhamos de tomar medidas de maior rigor, conforme nos é facultado pela C.L.T. (Consolidação das Leis do Trabalho).</p>
  <p class="adcid">${esc(x.cid)}, ${pad(d.getDate())} de ${m[0].toUpperCase()+m.slice(1)} de ${d.getFullYear()}.</p>
  <div class="adass"><div>${e(x.emp)}<br>${e(x.cnpj)}<br>Empresa</div><div>${e(x.nome)}<br>${e(x.cpf)}<br>Empregado</div></div></div></div>`}
const advMotivo=()=>{const A=UI.adv;return (A.m==='+'?A.n:A.m).trim().replace(/\s+/g,' ')};
function advRasc(){const A=UI.adv,f=S.func.find(x=>x.id===A.f),em=f?empresaDe(f):{nome:loja().empresa||'',cnpj:loja().cnpj||''};
  return {emp:em.nome,cnpj:em.cnpj,nome:f?f.nome:'',cpf:cpfF(A.c)||A.c,motivo:advMotivo(),cid:A.cid,data:A.d||TK}}
const advUpd=()=>{const b=$('#adprev');if(b)b.innerHTML=advDoc(advRasc())};
V.advertencias=()=>{
  const A=UI.adv=UI.adv||{f:'',d:TK,m:'',n:'',c:'',cid:'',lj:''},gera=pode('tudo')&&!MQ.matches;
  if(A.lj!==S.loja)Object.assign(A,{lj:S.loja,f:'',c:'',cid:loja().advCid||'Ponta Grossa'});
  const fs=S.func.filter(f=>f.lojaId===S.loja&&f.status==='ativo').sort((a,b)=>a.nome<b.nome?-1:1),f=fs.find(x=>x.id===A.f);if(!f)A.f='';
  if(A.m!=='+'&&!S.advMot.includes(A.m))A.m='';
  const all=S.adv.filter(x=>x.lojaId===S.loja).sort(advOrd),st=UI.advSt||'',xs=st?all.filter(x=>x.st===st):all,n=k=>all.filter(x=>x.st===k).length,an=f?advDe(f.id):[];
  const mots=S.advMot.slice().sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
  const em=f?empresaDe(f):{nome:loja().empresa||'',cnpj:loja().cnpj||''};
  return `<div class="head"><div><h1>Advertências</h1></div></div>
  ${gera?`<div class="hxwrap adwrap noprint"><section class="hxf"><div class="hxtop"><h2>Nova advertência</h2><span class="hxloja">${esc(loja().nome)}</span></div>
  ${em.nome&&em.cnpj?'':`<p class="hxnote">Falta a empresa ou o CNPJ desta loja. <button class="link" data-act="loja" data-id="${S.loja}">Cadastrar</button></p>`}
  <p class="hxstep"><i>1</i>Colaborador</p><select id="adf" class="hxin" aria-label="Colaborador"><option value="">Escolha o colaborador</option>${fs.map(x=>`<option value="${x.id}"${x.id===A.f?' selected':''}>${esc(x.nome)} · ${esc((setor(x.setorId)||{}).nome||'')}</option>`).join('')}</select>
  ${an.length?`<p class="adant">Já tem ${advN(an.length)}. <button class="link" data-act="advhist" data-id="${f.id}">Ver histórico</button></p>`:''}
  <div class="adrow" style="margin-top:12px"><label>CPF<input type="text" id="adc" class="hxin" inputmode="numeric" value="${esc(A.c)}"></label><label>Data<input type="date" id="add" class="hxin" value="${A.d}"></label></div>
  <p class="hxstep"><i>2</i>Motivo</p><select id="admo" class="hxin" aria-label="Motivo"><option value="">Escolha o motivo</option>${mots.map(m=>`<option value="${esc(m)}"${m===A.m?' selected':''}>${esc(m)}</option>`).join('')}<option value="+"${A.m==='+'?' selected':''}>+ Novo motivo</option></select>
  ${A.m==='+'?`<input type="text" id="adn" class="hxin" style="margin-top:10px" maxlength="200" placeholder="Escreva o motivo" aria-label="Novo motivo" value="${esc(A.n)}">`:A.m?'<button class="link" data-act="advmotdel">Tirar este motivo da lista</button>':''}
  <p class="hxstep"><i>3</i>Cidade</p><input type="text" id="adcid" class="hxin" aria-label="Cidade" value="${esc(A.cid)}">
  <button class="btn hxgo" data-act="advgerar">Gerar advertência</button></section>
  <aside class="adprev" id="adprev" aria-label="Como vai sair">${advDoc(advRasc())}</aside></div>`:''}
  <section><div class="hxhead"><h2>Advertências geradas</h2></div>
  <div class="noprint" style="margin-top:10px">${[['','Todas',all.length],['pend','Pendentes',n('pend')],['aplic','Aplicadas',n('aplic')]].map(([k,l,q])=>`<button class="seg${st===k?' on':''}" data-act="advst" data-v="${k}">${l} (${q})</button>`).join('')}</div>
  ${xs.length?`<div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>Data</th><th>Colaborador</th><th>Setor</th><th>Motivo</th><th>Status</th><th></th></tr></thead><tbody>
  ${xs.map(x=>`<tr><td data-l="Data" class="nw">${br(x.data)}</td><td data-l="Colaborador"><b>${esc(x.nome)}</b></td><td data-l="Setor">${esc(x.setor)}</td><td data-l="Motivo" style="overflow-wrap:anywhere">${esc(x.motivo)}</td><td data-l="Status">${advTagSt(x)}</td><td data-l=""><div class="fac"><button class="btn sm ghost" data-act="advver" data-id="${x.id}">Ver</button>${x.st==='pend'?`<button class="btn sm" data-act="advanx" data-id="${x.id}" data-edit>Anexar assinada</button><button class="link" data-act="advdel" data-id="${x.id}" data-edit>Excluir</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`:`<p class="mut">${st?'Nenhuma advertência com este status.':'Nenhuma advertência nesta loja.'}</p>`}</section>`;
};
function advGerar(){const A=UI.adv,f=S.func.find(x=>x.id===A.f&&x.lojaId===S.loja);if(!f){toast('Escolha o colaborador.');return}
  const cpf=cpfF(A.c);if(!cpf){toast(cpf===null?'CPF inválido. Confira os 11 números.':'Informe o CPF do colaborador.');return}
  if(!A.d){toast('Informe a data.');return}
  let mot=advMotivo();if(!mot){toast(A.m==='+'?'Escreva o novo motivo.':'Escolha o motivo.');return}
  const em=empresaDe(f);if(!em.nome||!em.cnpj){toast('Cadastre a empresa e o CNPJ da loja antes de gerar.');return}
  const cid=A.cid.trim();if(!cid){toast('Informe a cidade.');return}
  // Motivo novo entra na lista; igual a um que já existe (sem olhar acento ou maiúscula) usa o da lista
  const ja=S.advMot.find(m=>semAc(m)===semAc(mot));if(ja)mot=ja;else{mot=mot[0].toUpperCase()+mot.slice(1);S.advMot.push(mot)}
  f.cpf=cpf;loja().advCid=cid;const s=setor(f.setorId),x={id:uid(),lojaId:f.lojaId,funcId:f.id,nome:f.nome,mat:f.mat||'',setor:s?s.nome:'',cpf,emp:em.nome,cnpj:em.cnpj,cid,data:A.d,motivo:mot,st:'pend',t:stamp(),u:QUEM()};
  S.adv.push(x);log(`Gerou advertência para ${f.nome} em ${br(x.data)}: ${mot}`);Object.assign(A,{f:'',c:'',m:'',n:'',d:TK});UI.advSt='';render();dlgAdv(x.id)}
// Foto ou digitalização grande vira JPG menor; PDF vai como está
async function advArq(fl){
  if(fl.type==='application/pdf'||/\.pdf$/i.test(fl.name)){if(fl.size>10485760)throw new Error('O PDF passa de 10 MB. Digitalize em qualidade menor.');return new Blob([await fl.arrayBuffer()],{type:'application/pdf'})}
  const u=URL.createObjectURL(fl);try{const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error('Use um arquivo PDF, JPG ou PNG.'));i.src=u});
    const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    return await new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(new Error('Não foi possível ler a imagem.')),'image/jpeg',.8))}finally{URL.revokeObjectURL(u)}}
let ADVUP='';
function advAnexar(id){if(ADVUP){toast('Aguarde o envio que está em andamento.');return}
  const i=document.createElement('input');i.type='file';i.id='advfile';i.hidden=true;document.querySelectorAll('#advfile').forEach(x=>x.remove());document.body.appendChild(i);
  i.onchange=async()=>{const fl=i.files[0],x0=S.adv.find(v=>v.id===id);i.remove();if(!fl||!x0)return;ADVUP=id;toast('Enviando o arquivo…');
    try{const bl=await advArq(fl),cam=await NUV.anx.guardar(x0.lojaId,id,bl),x=S.adv.find(v=>v.id===id);if(!x)throw new Error('A advertência não está mais na lista.');
      const troca=!!x.anexo;x.anexo={cam,nome:fl.name,tipo:bl.type,t:stamp(),u:QUEM()};x.st='aplic';
      log(troca?`Trocou a via assinada da advertência de ${x.nome} de ${br(x.data)}`:`Anexou a via assinada da advertência de ${x.nome} de ${br(x.data)}: aplicada`);
      render();if(ov.classList.contains('open')&&dlg.querySelector(`[data-adv="${id}"]`))dlgAdv(id);toast(troca?'Arquivo trocado.':'Via assinada anexada. Advertência aplicada.')}
    catch(e){toast('O arquivo não foi anexado. '+((e&&e.message)||''))}finally{ADVUP=''}};
  i.click()}
let ADVURL='';
function dlgAdv(id){const x=S.adv.find(v=>v.id===id);if(!x)return;
  open(`<div data-adv="${x.id}"><h2>Advertência</h2><p class="mut" style="margin:0 0 12px">${esc(x.nome)} · ${br(x.data)} ${advTagSt(x)}</p></div>${x.anexo?'<div id="advia"><p class="mut">Abrindo a via assinada…</p></div>':`<div class="recwrap">${advDoc(x)}</div>`}
  <div class="acts"><button class="btn ghost" data-act="close">Fechar</button>${x.anexo?`<button class="btn ghost" data-act="advanx" data-id="${id}" data-edit>Trocar arquivo</button>`:''}<button class="btn${x.anexo?'':' ghost'}" data-act="advprint" data-id="${id}">Imprimir ${x.anexo?'modelo':'ou salvar em PDF'}</button>${x.anexo?'':`<button class="btn" data-act="advanx" data-id="${id}" data-edit>Anexar assinada</button>`}</div>`);
  if(!x.anexo)return;const cam=x.anexo.cam,alvo=dlg.querySelector('#advia');
  NUV.anx.abrir(cam).then(b=>{if(!alvo.isConnected)return;if(ADVURL)URL.revokeObjectURL(ADVURL);ADVURL=URL.createObjectURL(b);
    alvo.innerHTML=(x.anexo.tipo==='application/pdf'?`<iframe class="adpdf" src="${ADVURL}" title="Via assinada"></iframe>`:`<img class="adimg" src="${ADVURL}" alt="Via assinada">`)+`<p style="margin:8px 0 0"><a href="${ADVURL}" target="_blank" rel="noopener">Abrir em outra aba</a></p>`},
   e=>{if(alvo.isConnected)alvo.innerHTML=`<p class="hxav">Não foi possível abrir a via assinada. ${esc((e&&e.message)||'')}</p>`})}
function dlgAdvHist(fid){const xs=advDe(fid);if(!xs.length)return;const f=S.func.find(x=>x.id===fid)||xs[0];
  open(`<h2>Histórico de advertências</h2><p class="mut" style="margin:0 0 6px">${esc(f.nome)} · ${advN(xs.length)}</p>${advLista(fid)}<div class="acts"><button class="btn" data-act="close">Fechar</button></div>`)}
function imprimePrx(html){const px=$('#prx');px.innerHTML=html;document.body.classList.add('prx');
  const fim=()=>{document.body.classList.remove('prx');px.innerHTML='';removeEventListener('afterprint',fim)};addEventListener('afterprint',fim);
  try{window.print()}catch(err){}setTimeout(()=>{if(!matchMedia('print').matches&&document.body.classList.contains('prx'))fim()},1500)}
function advIn(t,muda){const A=UI.adv,k={adf:'f',add:'d',admo:"m",adn:'n',adc:'c',adcid:'cid'}[t.id];if(!k||!A||!main.contains(t))return;A[k]=t.value;
  if(muda&&k==='f'){const f=S.func.find(x=>x.id===A.f);A.c=f&&f.cpf||'';render()}
  else if(muda&&k==='m'){render();const n=$('#adn');if(n)n.focus()}
  else advUpd()}
main.addEventListener('input',e=>{if(e.target.tagName!=='SELECT')advIn(e.target)});
main.addEventListener('change',e=>advIn(e.target,true));

/* ---------- backup e recuperação ---------- */
const momF=(t,seg=true)=>{const d=new Date(t);return br(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())+(seg?':'+pad(d.getSeconds()):'')};
const momL=t=>{const d=new Date(t);return d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})};
const haQ=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));if(m<1)return 'agora mesmo';if(m<60)return `há ${m} min`;const h=Math.floor(m/60);if(h<24)return `há ${h} h`;const d=Math.floor(h/24);return d===1?'há 1 dia':d<60?`há ${d} dias`:`há ${Math.floor(d/30)} meses`};
const tamF=n=>n>1048575?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
const BKT={diario:['Automático','t-mut'],manual:['Manual','t-br'],antes:['Segurança','t-I'],arquivo:['Arquivo','t-A']};
const BK={rows:null,erro:'',agendado:false,todos:false,ocup:false};
const bkErro=e=>{const m=(e&&e.message)||'erro';return /fetch|network/i.test(m)?'Sem conexão com a nuvem.':m};
const bkCarregar=()=>NUV.bk.listar().then(x=>{BK.rows=x.rows;BK.agendado=x.agendado;BK.falta=!!x.falta;BK.erro=''},e=>{BK.rows=BK.rows||[];BK.erro=bkErro(e)}).then(()=>{if(location.hash==='#backup')render()});
const bkSujo=()=>{if(!DIRTY)return false;toast('Salve ou descarte as alterações da Escala do mês antes.');return true};
// Guarda tudo antes de uma troca grande de dados (carregar cópia, zerar). Sem o backup guardado, não troca.
async function bkAntes(motivo){try{await NUV.bk.criar('antes',motivo);BK.rows=null;return true}catch(e){if(e&&e.falta)return true;toast('Nada foi alterado: não foi possível guardar o backup antes. '+bkErro(e));return false}}
V.backup=()=>{
  if(!BK.rows){bkCarregar();return '<div class="head"><h1>Backup</h1></div><p class="mut">Carregando…</p>'}
  if(BK.falta)return '<div class="head"><h1>Backup</h1></div><div class="vazio"><h2>Backup ainda não ativado</h2><p>Falta atualizar o banco de dados para o App 0.57.</p></div>';
  const rs=BK.rows,u=rs[0],fora=S.copia&&S.copia.bk,velho=!fora||Date.now()-new Date(fora.t)>7*864e5,vis=BK.todos?rs:rs.slice(0,20);
  return `<div class="head"><h1>Backup</h1><div class="ctl"><label class="btn ghost" style="cursor:pointer" data-edit>Carregar arquivo<input type="file" id="bkfile" hidden></label><button class="btn" data-act="bkcriar" data-edit>Fazer backup agora</button></div></div>
  ${BK.erro?`<p class="err">${esc(BK.erro)}</p>`:''}
  <div class="bkc"><div><span>Último backup</span><b>${u?momF(u.momento,false):'Nenhum'}</b><small>${u?haQ(u.momento):''}</small></div>
  <div><span>Próximo automático</span><b>${BK.agendado?'Às 3h':'Ao abrir o app'}</b><small>todos os dias</small></div>
  <div class="${velho?'at':''}"><span>Último baixado para o computador</span><b>${fora?momF(fora.t,false):'Nenhum'}</b><small>${fora?haQ(fora.t):''}${velho?(fora?' · ':'')+'baixe um por semana':''}</small></div></div>
  ${rs.length?`<div class="scroll"><table class="stack bkt"><thead><tr><th>Momento</th><th>Tipo</th><th>Conteúdo</th><th>Feito por</th><th class="num">Tamanho</th><th></th></tr></thead><tbody>${vis.map(r=>{const c=r.resumo||{};return `<tr><td data-l="Momento"><b class="nw">${momF(r.momento)}</b><br><small class="mut">${DOWL[new Date(r.momento).getDay()]} · ${haQ(r.momento)}</small></td><td data-l="Tipo"><span class="tag ${BKT[r.tipo][1]}">${BKT[r.tipo][0]}</span>${r.nome?`<br><small class="mut">${esc(r.nome)}</small>`:''}</td><td data-l="Conteúdo">${[['lojas','loja'],['colaboradores','colaborador'],['acessos','acesso'],['divergencias','divergência']].map(([k,n])=>{const v=c[k]||0;return v+' '+(v===1?n:n==='colaborador'?n+'es':n+'s')}).join(' · ')}</td><td data-l="Feito por">${esc(r.por||'Sistema')}</td><td class="num nw" data-l="Tamanho">${tamF(r.tamanho||0)}</td><td class="nw" data-l=""><button class="btn ghost sm" data-act="bkbaixar" data-id="${r.id}" data-edit>Baixar</button> <button class="btn sm" data-act="bkver" data-id="${r.id}">Ver momento</button></td></tr>`}).join('')}</tbody></table></div>${rs.length>vis.length?`<p><button class="link" data-act="bktodos">Mostrar todos (${rs.length})</button></p>`:''}`:'<div class="vazio"><h2>Nenhum backup ainda</h2></div>'}`};
// Compara o backup com o estado de agora e só então deixa restaurar
async function dlgBk(id){
  const r=BK.rows.find(x=>String(x.id)===String(id));if(!r)return;
  if(bkSujo())return;
  open('<h2>Abrindo o backup…</h2>');const meu=dlgBk.n=(dlgBk.n||0)+1;
  let a,b;try{[a,b]=await Promise.all([NUV.bk.ler(r.id),NUV.bk.agora()])}catch(e){if(dlgBk.n===meu){close();toast('Não foi possível abrir o backup. '+bkErro(e))}return}
  if(dlgBk.n!==meu||!ov.classList.contains('open'))return;
  const L=(o,k)=>Array.isArray(o.S[k])?o.S[k]:[],at=o=>L(o,'func').filter(f=>f.status==='ativo');
  const conta=o=>[['Lojas',L(o,'lojas').length],['Setores',L(o,'setores').length],['Colaboradores ativos',at(o).length],['Desligados',L(o,'func').length-at(o).length],['Candidatos',L(o,'cand').length],['Horas extras lançadas',L(o,'hx').length],['Advertências',L(o,'adv').length],['Ajustes na escala',L(o,'ajustes').length],['Escalas finalizadas',L(o,'versoes').length],['Escalas no celular',o.publicadas.length],['Divergências',o.divergencias.length],['Acessos',o.acessos.length]];
  const ca=conta(a),cb=conta(b);
  const dif=(x,y,k)=>{const s=new Set(y.map(k));return x.filter(i=>!s.has(k(i)))};
  const fv=dif(at(a),at(b),f=>f.id),fs=dif(at(b),at(a),f=>f.id),av=dif(a.acessos,b.acessos,x=>x.email),as=dif(b.acessos,a.acessos,x=>x.email).filter(x=>x.email!==b.eu);
  const niv=x=>x.nivel+'|'+JSON.stringify(x.lojas||x.loja_id||'')+'|'+(x.setor_id||x.setor||'')+'|'+(x.func_id||x.func||''),am=a.acessos.filter(x=>{const y=b.acessos.find(z=>z.email===x.email);return y&&niv(x)!==niv(y)&&x.email!==b.eu});
  const hk=h=>[h.t,h.u,h.m].join('|'),des=dif(L(b,'hist'),L(a,'hist'),hk),ult=L(a,'hist').slice(0,3);
  const nomes=(t,l)=>l.length?`<p><b>${t} (${l.length}):</b> ${esc(l.slice(0,12).map(x=>x.nome||x.email).join(', '))}${l.length>12?` e mais ${l.length-12}`:''}</p>`:'';
  const li=l=>`<ul class="bkh">${l.map(h=>`<li><small>${esc(h.t||'')} · ${esc(h.u||'')}</small>${esc(h.m||'')}</li>`).join('')}</ul>`;
  open(`<h2>Momento a restaurar</h2><div class="bkm"><b>${momF(r.momento)}</b><span>${esc(momL(r.momento))} · ${haQ(r.momento)}</span><span>${BKT[r.tipo][0]}${r.nome?' · '+esc(r.nome):''}${r.por?' · '+esc(r.por):''}</span></div>
  <div class="scroll"><table class="bkd"><thead><tr><th></th><th class="num">Neste momento</th><th class="num">Hoje</th></tr></thead><tbody>${ca.map(([n,v],i)=>`<tr${v!==cb[i][1]?' class="dif"':''}><td>${n}</td><td class="num"><b>${v}</b></td><td class="num">${cb[i][1]}</td></tr>`).join('')}</tbody></table></div>
  ${nomes('Colaboradores que voltam',fv)}${nomes('Colaboradores que saem',fs)}
  <h3>Últimas alterações até este momento</h3>${ult.length?li(ult):'<p class="mut">Sem registro.</p>'}
  <h3>${des.length?`${des.length} ${des.length===1?'alteração será desfeita':'alterações serão desfeitas'}`:'Nenhuma alteração registrada depois deste momento'}</h3>${des.length?li(des.slice(0,200)):''}
  <label class="chk bka" data-edit><input type="checkbox" id="bkac" checked> Restaurar também os acessos das pessoas</label><div id="bkacl">${nomes('Acessos que voltam',av)}${nomes('Acessos que saem',as)}${nomes('Acessos que mudam de nível ou alcance',am)}</div>
  <p class="mut" data-edit>O estado de agora fica guardado antes.</p>
  <p class="err" id="err"></p><div class="acts"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn" data-act="bkrest" data-id="${r.id}" data-edit>Restaurar este momento</button></div>`);
}
async function bkRestaurar(b){
  const r=BK.rows.find(x=>String(x.id)===String(b.dataset.id));if(!r||BK.ocup)return;
  if(!confirma(b,'Confirmar: voltar para '+momF(r.momento)))return;
  const ac=$('#bkac').checked;BK.ocup=true;dlg.querySelectorAll('button,input').forEach(x=>x.disabled=true);b.textContent='Restaurando… não feche';
  try{await NUV.bk.restaurar(r.id,ac)}catch(e){BK.ocup=false;dlg.querySelectorAll('button,input').forEach(x=>x.disabled=false);b.textContent='Restaurar este momento';const x=$('#err');if(x)x.textContent='Nada foi alterado. '+bkErro(e);return}
  try{sessionStorage.setItem('kostta-restaurado',momF(r.momento))}catch(e){}
  location.hash='backup';location.reload();
}
// Arquivo: baixa o backup completo, ou põe de volta na lista um que foi baixado
async function bkBaixar(id){
  try{const f=await NUV.bk.arquivo(id),d=new Date(f.momento),nome=`kostta-rh-backup-${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}-${pad(d.getHours())}h${pad(d.getMinutes())}.json`;
    if(!await salvarArq(nome,JSON.stringify(f)))return;
    const x={t:new Date().toISOString(),u:QUEM()};S.copia={...S.copia,ger:x,bk:x};save();render();toast('Backup baixado. Guarde também fora deste computador.')}catch(e){toast('Não foi possível baixar. '+bkErro(e))}}
async function bkImportar(f){try{await NUV.bk.importar(f);BK.rows=null;close();if(location.hash!=='#backup')location.hash='backup';else render();toast(`Backup de ${momF(f.momento)} na lista. Clique em Ver momento para restaurar.`);return ''}catch(e){return bkErro(e)}}

/* ---------- navegação e eventos ---------- */
const ROUTES=Object.keys(V);
// Telas que só abrem com uma loja escolhida (título enquanto não há escolha)
const LJ_T={painel:'Painel',escala:'Escala do mês',relatorio:'Remanejamentos e cobertura',entrega:'Visualizar impressão',divergencias:'Divergências na escala',horasextras:'Horas extras',advertencias:'Advertências',funcionarios:'Colaboradores',quarentena:'Desligados (quarentena)',setores:'Setores',organograma:'Organograma'};
const LJ_REDE=['horarios','feriados','candidatos']; // mostram a rede toda enquanto não há loja escolhida
function selLj(id,v,todas,vazio){return `<select id="${id}">${visLojas().length>1?`<option value="">${vazio||'Escolha a loja'}</option>${todas?`<option value="all"${v==='all'?' selected':''}>Todas as lojas</option>`:''}`:''}${visLojas().map(l=>`<option value="${l.id}"${l.id===v?' selected':''}>${esc(l.nome)}</option>`).join('')}</select>`}
function semLoja(){return '<div class="vazio esc"><p>Escolha a loja para ver os dados.</p></div>'}
// Relatórios com filtro próprio: a loja vem da tela de onde se chegou ou fica por escolher
function ljRel(R){const vl=visLojas();if(vl.length===1)R.loja=vl[0].id;else if(R.loja!=='all'&&!vl.some(l=>l.id===R.loja))R.loja=S.loja||''}
function tela(r){return LJ_T[r]&&!S.loja?(r==='painel'?testbar()+avisoDiv():r==='divergencias'?avisoDiv():'')+`<div class="head"><div><h1>${LJ_T[r]}</h1></div></div>${semLoja()}${r==='escala'&&DIRTY?savebar():''}`:V[r]()}
function ljBarra(r){if(!LJ_T[r]&&!LJ_REDE.includes(r)||visLojas().length<2)return;const d=document.createElement('div');d.className='pimp noprint ljbar';d.innerHTML=`<label>Loja${selLj('flj',S.loja,false,LJ_REDE.includes(r)?'Todas as lojas':'')}</label>`;const h=main.querySelector('.head');if(h)h.after(d);else main.prepend(d)}
function faixaExp(top){
  const n=top.length,ls=visLojas().filter(l=>top.some(([f])=>f.lojaId===l.id)),v=ls.length>1;
  return `<div class="cta ${top[0][2].n>=3?'crit':top[0][2].n===2?'urg':''}"><span><b>${n} ${n>1?'experiências pedem':'experiência pede'} decisão:</b> ${top.slice(0,6).map(([f,e,u])=>`${esc(nomeC(f))} (${S.loja?'':esc(lojaDe(f).nome)+', '}${u.txt.toLowerCase()})`).join(', ')}${n>6?` e mais ${n-6}`:''}.</span>${n===1?`<button class="btn sm" data-act="expdlg" data-id="${top[0][0].id}">Decidir agora</button>`:`<span class="ctl">${ls.map(l=>`<button class="btn sm" data-act="explj" data-id="${l.id}">${v?'Decidir '+esc(l.nome):'Decidir agora'}</button>`).join('')}</span>`}</div>`}
function render(){
  let h=location.hash.slice(1);if(h==='impressao')h='entrega';const r=ROUTES.includes(h)?h:'painel';
  if(UI.setor&&!setor(UI.setor))UI.setor='';
  {const vl=visLojas();if(vl.length===1)S.loja=vl[0].id;else if(!vl.some(l=>l.id===S.loja))S.loja=''}
  document.querySelectorAll('#tabs a').forEach(a=>{const x=a.getAttribute('href').slice(1);if(x!=='entrega')a.hidden=!rOk(x)});document.querySelectorAll('#tabs .grp').forEach(g=>{g.hidden=![...g.querySelectorAll('.sub a')].some(a=>!a.hidden)});
  if(!rOk(r)){const alt=S.lojas.length?['painel','escala','relatorio','experiencia','divergencias','horasextras','horaspagas','advertencias','candidatos','funcionarios','lojas','setores','horarios','organograma','feriados'].find(rOk):rOk('lojas')&&'lojas';
    if(alt){location.hash=alt;return}main.innerHTML='<div class="vazio"><h2>Sem telas liberadas</h2><p>O seu perfil ainda não tem nenhuma tela liberada. Fale com a Gerência de RH.</p></div>';return}
  if(!S.lojas.length&&!['lojas','perfis','backup'].includes(r)){location.hash='lojas';return}
  const rr=r==='quarentena'?'funcionarios':r;document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+rr));
  document.querySelectorAll('#tabs .grp').forEach(g=>{g.classList.toggle('on',!!g.querySelector('a.on'));g.classList.remove('open')});document.body.classList.remove('menu-open');$('#menuBtn').setAttribute('aria-expanded','false');
  {const a=document.querySelector('#tabs a.on'),g=a&&a.closest('.grp');$('#crumb').innerHTML=a?(g?esc(g.querySelector('.gbtn').textContent)+' › ':'')+'<b>'+esc(a.firstChild.textContent.trim())+'</b>'+(r==='quarentena'?' › <b>Desligados</b>':''):''}
  document.body.classList.toggle('ro',isRO());document.body.classList.toggle('mob',MQ.matches);
  document.querySelector('#tabs a[href="#escala"]').classList.toggle('dirty',DIRTY>0);document.querySelector('#tabs [data-g=esc] .gbtn').classList.toggle('dirty',DIRTY>0);
  const xs=pode('exp')?expLista().filter(([f,e])=>expAvisa(e)):[];
  const top=xs.length?xs.map(([f,e])=>[f,e,urg(e)]).sort((a,b)=>b[2].n-a[2].n||a[1].dias-b[1].dias):[];
  const keepS=[...main.querySelectorAll('.scroll')].map(e=>[e.scrollLeft,e.scrollTop]),keepR=r+'|'+UI.setor+'|'+UI.lay+'|'+UI.mes.getTime()+'|'+S.loja;
  main.innerHTML=(MQ.matches?'<p class="mobnote">No celular: só consulta.</p>':'')+(top.length&&(r!=='funcionarios'||!S.loja)?faixaExp(top):'')+tela(r);ljBarra(r);
  permUI(document.body);
  if(main.dataset.r===keepR)main.querySelectorAll('.scroll').forEach((e,k)=>{if(keepS[k]){e.scrollLeft=keepS[k][0];e.scrollTop=keepS[k][1]}});main.dataset.r=keepR;
}
$('#menuBtn').addEventListener('click',()=>{const o=document.body.classList.toggle('menu-open');$('#menuBtn').setAttribute('aria-expanded',String(o))});
document.querySelectorAll('#tabs .gbtn').forEach(b=>b.addEventListener('click',e=>{if(MQ.matches)return;const g=b.closest('.grp'),o=!g.classList.contains('open');document.querySelectorAll('#tabs .grp').forEach(x=>x.classList.remove('open'));g.classList.toggle('open',o);e.stopPropagation()}));
document.addEventListener('click',e=>{if(!e.target.closest('#tabs .grp'))document.querySelectorAll('#tabs .grp.open').forEach(x=>x.classList.remove('open'))});
MQ.addEventListener('change',()=>render());
window.addEventListener('hashchange',()=>{if(APL){APL=null;aplBar()}if(location.hash!=='#escala')UI.voltaDiv=null;render();window.scrollTo(0,0);if(DIRTY&&location.hash!=='#escala')toast('Há alterações não salvas na escala. Volte à Escala 5×2 para salvar.')});
// Pelo menu, cada tela abre sem loja escolhida; pelos atalhos de dentro da tela, a loja acompanha.
// Com ajustes não salvos, a volta para a Escala do mês reabre a loja em que se estava ajustando.
$('.top').addEventListener('click',e=>{const x=e.target.closest('a[href^="#"]');if(!x||e.ctrlKey||e.metaKey||e.shiftKey)return;const h=x.getAttribute('href'),mesma=h===location.hash;
  if(!DIRTY)UI.ljD='';else if(location.hash==='#escala'&&S.loja)UI.ljD=S.loja;
  S.loja=DIRTY&&h==='#escala'&&UI.ljD||'';UI.setor='';UI.fsetor='';UI.colab='';if(UI.rx){UI.rx.loja='';UI.rx.v='res'}if(UI.hp)Object.assign(UI.hp,{loja:'',setor:'',colab:''});
  if(mesma){UI.voltaDiv=null;render()}});
$('#selPerfil').addEventListener('change',e=>{UI.perfil=e.target.value;render();toast(PERF[UI.perfil].msg)});
if(NV){const lb=$('#selPerfil').closest('label');lb.outerHTML=`<span class="nv-user">${esc(NV.acesso.nome||NV.acesso.email)} · ${(NIV.find(n=>n[0]===NV.acesso.nivel)||[0,PERF[UI.perfil].nome])[1]}${NV.acesso.nivel!=='rh'&&visLojas().length===1?' ('+esc(visLojas()[0].nome)+')':''} <button class="link" id="nvSair">Sair</button></span>`;$('#nvSair').addEventListener('click',()=>nuvem.sair())}
main.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.perm){if(UI.perfil!=='editor'||MQ.matches){render();return}const [n,k]=t.dataset.perm.split('|'),P=PERMS.find(x=>x[1]===k),on=t.checked,pp=S.perm[n];pp[k]=on;
    if(on&&PDEP[k]&&k in pp)pp[PDEP[k]]=true;if(!on)for(const [d,v] of Object.entries(PDEP))if(v===k&&d in pp)pp[d]=false;
    log(`Permissões: ${(NIV.find(x=>x[0]===n)||[0,n])[1]} ${on?'agora pode':'não pode mais'} ${P[2].charAt(0).toLowerCase()+P[2].slice(1)}`);render();toast(on?'Permissão liberada para o perfil.':'Permissão retirada do perfil.')}
  else if(t.id==='fsetor'){UI.setor=t.value;UI.colab='';render()}
  else if(t.id==='fcolab'){UI.colab=t.value;render()}
  else if(t.id==='ffs'){UI.fsetor=t.value;render()}
  else if(t.id==='ford'){UI.ford=t.value;render()}
  else if(t.id==='flj'){S.loja=t.value;UI.setor='';UI.fsetor='';UI.colab='';render()}
  else if(t.id==='rxloja'){UI.rx.loja=t.value;S.loja=t.value==='all'?'':t.value;render()}
  else if(t.dataset.hxp){const H=UI.hx;H.p=t.dataset.hxp;H.pMan=true;main.querySelectorAll('[data-hxp]').forEach(x=>x.checked=x.dataset.hxp===H.p);hxUpd()}
  else if(['hxf','hxd','hxi','hxe','hxo'].includes(t.id))hxIn(t);
  else if(['hploja','hpsetor','hpcolab'].includes(t.id)){const R=UI.hp;R[t.id.slice(2)]=t.value;if(t.id==='hploja'){S.loja=t.value==='all'?'':t.value;R.setor='';R.colab=''}if(t.id==='hpsetor')R.colab='';render()}
  else if(t.id==='dia'&&t.value){UI.dia=t.value;render()}
});
document.addEventListener('change',e=>{if(!['impfile','impfile2','bkfile'].includes(e.target.id)||!e.target.files[0])return;const fl=e.target.files[0],bkf=e.target.id==='bkfile';e.target.value='';
  // Lê o arquivo de qualquer jeito que o navegador aceite (Chrome, Edge, Safari) e diz exatamente o que deu errado
  const erro=m=>{const x=$('#err');if(x&&ov.classList.contains('open'))x.textContent=m;else toast(m)};
  const ler=fl.text?fl.text():new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(r.error);r.readAsText(fl)});
  ler.then(async txt=>{let x;try{x=JSON.parse(String(txt).replace(/^\uFEFF/,'').trim())}catch(err){erro(`O arquivo "${fl.name}" não é uma cópia de dados. Escolha o arquivo baixado em Baixar cópia (termina em .json).`);return}
    if(x&&x.formato==='kostta-rh-backup'){if(bkSujo())return;const m=await bkImportar(x);if(m)erro(m);return}
    if(bkf){erro(`O arquivo "${fl.name}" não é um backup completo. Para uma cópia de dados, use Zerar ou restaurar dados.`);return}
    if(x&&!Array.isArray(x.lojas)&&x.dados&&Array.isArray(x.dados.lojas))x=x.dados;
    if(!x||!Array.isArray(x.lojas)||!Array.isArray(x.func)){erro(`O arquivo "${fl.name}" não tem lojas e colaboradores. Escolha o arquivo baixado em Baixar cópia.`);return}
    if(!await bkAntes('Antes de carregar cópia'))return;
    {const o=S.copia||{},n=x.copia&&x.copia.ger,de=n?n.t:fl.lastModified?new Date(fl.lastModified).toISOString():'';x.copia={...o,ger:n&&(!o.ger||n.t>o.ger.t)?n:o.ger,car:{t:new Date().toISOString(),u:QUEM(),de}};if(!x.copia.ger)delete x.copia.ger}
    S=x;norm();nvUsuarios();novoInicio();S.hist=S.hist||[];S.hist.unshift(hE('Carregou a cópia de dados '+fl.name));let gravou=true;try{localStorage.setItem('kostta-rh-v1',JSON.stringify(S))}catch(err){gravou=false}persist();VER++;close();location.hash=S.lojas.length?'painel':'lojas';render();
    toast(gravou?'Cópia carregada.':'Cópia carregada. Atenção: este navegador não deixou guardar os dados neste computador; ao fechar, carregue a cópia de novo.')},
   ()=>erro('O navegador não conseguiu ler o arquivo. Copie a cópia para uma pasta do computador (ex.: Documentos) e tente de novo.'))});
dlg.addEventListener('change',e=>{if(e.target.id==='er'&&dlg.querySelector('#wteste'))dlg.querySelector('#wteste').hidden=e.target.value!=='Aprovado';
  if(e.target.id==='tloj'||e.target.id==='cloj'){const o=dlg.querySelector(e.target.id==='tloj'?'#tset':'#set'),l=e.target.value;if(l){const v=setIgual(l,o.value);o.innerHTML=setDe(l).map(s=>`<option value="${s.id}"${s.id===v?' selected':''}>${esc(s.nome)}</option>`).join('')}}
  if(e.target.id==='bkac')$('#bkacl').hidden=!e.target.checked;if(e.target.id==='ljall'&&!e.target.checked)dlg.querySelectorAll('[data-lj]').forEach(x=>x.checked=false);if(['nv','lj','ljall'].includes(e.target.id)&&dlg.querySelector('#wfu'))usrCampos();if(e.target.id==='set'&&dlg.querySelector('#hsem')){for(const [k,w] of [['hsem','sem'],['hdom','dom']]){const o=dlg.querySelector('#'+k);o.outerHTML=selHor(k,e.target.value,'',w)}}});
dlg.addEventListener('input',e=>{if(e.target.id==='ztxt'){dlg.querySelectorAll('#zbtn').forEach(a=>{a.href=zapLink(e.target.value)});dlg.querySelectorAll('a[data-zap]').forEach(a=>{const u=new URL(a.href);a.href=zapLink(e.target.value,u.pathname.slice(1))})}if(e.target.id==='adm'&&dlg.querySelector('#expvenc')&&e.target.value)dlg.querySelector('#expvenc').textContent='Vencimentos pela admissão: '+EXP_P.map(p=>p+' dias em '+br(addD(parse(e.target.value),p-1))).join(', ')+'. O aviso aparece 5 dias antes de cada um.'});
main.addEventListener('input',e=>{if(['hxi','hxe','hxo'].includes(e.target.id))hxIn(e.target)});
main.addEventListener('input',e=>{if(e.target.id==='busca'){UI.busca=e.target.value;const p=e.target.selectionStart;render();const b=$('#busca');b.focus();b.setSelectionRange(p,p)}});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id;
  if(APL&&['cell','todas','desfazer','desfazertudo','voltar','salvar','descartar','apfix','mes','finalizar'].includes(a)){APL=null;aplBar()}
  const ro=MQ.matches||!pode(a==='ok'?DP:ACT_P[a]||'tudo');
  if(ACT_P[a]&&!a.startsWith('del'))DP=ACT_P[a];else if(['contdir','contrh','usr','loja','fer','tur','dados','divnova'].includes(a))DP='tudo';
  if(a==='mes'){const v=+b.dataset.v;if(UI.per&&b.closest('.pnav')){const n=Math.round((UI.per.fim-UI.per.ini)/864e5)+1;UI.per={ini:addD(UI.per.ini,v*n),fim:addD(UI.per.fim,v*n)};UI.mes=new Date(UI.per.ini.getFullYear(),UI.per.ini.getMonth(),1)}else{UI.per=null;UI.mes=new Date(UI.mes.getFullYear(),UI.mes.getMonth()+v,1)}render()}
  else if(a==='perabrir'){UI.perOpen=true;render();const x=$('#pini');x&&x.focus()}
  else if(a==='permes'){UI.per=null;UI.perOpen=false;render()}
  else if(a==='peraplicar'){const i=$('#pini').value,f=$('#pfim').value;if(!i||!f){toast('Escolha as duas datas.');return}let di=parse(i),df=parse(f);if(df<di)[di,df]=[df,di];const n=Math.round((df-di)/864e5)+1;if(n>93){toast('Escolha um período de até 93 dias.');return}
    UI.per={ini:di,fim:df};UI.mes=new Date(di.getFullYear(),di.getMonth(),1);UI.perOpen=false;if(n<=31&&di.getDate()===1&&df.getDate()===new Date(df.getFullYear(),df.getMonth()+1,0).getDate()&&di.getMonth()===df.getMonth())UI.per=null;render()}
  else if(a==='hoje'){UI.dia=TK;render()}
  else if(a==='explj'){S.loja=id;UI.setor='';UI.fsetor='';location.hash='funcionarios';render()}
  else if(a==='abrir'){S.loja=id;UI.setor='';location.hash='painel';render()}
  else if(a==='print'){try{window.print()}catch(err){}toast('Para salvar em PDF, escolha "Salvar como PDF" no destino da impressão. Cada folha sai numa página.')}
  else if(a==='copiar'){navigator.clipboard.writeText(resumo).then(()=>toast('Resumo copiado. Cole no e-mail ou no relatório.'),()=>toast('Não foi possível copiar neste navegador.'))}
  else if(a==='close')close();
  else if(a==='sobre')dlgSobre();
  else if(a==='liberar'&&!ro)dlgUsr(null,{nome:b.dataset.nome,email:b.dataset.email,nivel:'col'});
  else if(a==='recusar'&&!ro){if(!confirma(b,'Confirmar recusa'))return;nuvem.recusarPedido(b.dataset.email).then(()=>{render();toast('Pedido recusado.')})}
  else if(a==='bktodos'){BK.todos=true;render()}
  else if(a==='bkver'&&pode('tudo'))dlgBk(id);
  else if(a==='modo'){UI.modo=b.dataset.v;render()}
  else if(a==='rxper'){const v=b.dataset.v,y=TODAY.getFullYear(),m=TODAY.getMonth(),r={mes:[new Date(y,m,1),new Date(y,m+1,0)],ant:[new Date(y,m-1,1),new Date(y,m,0)],tri:[new Date(y,m-2,1),new Date(y,m+1,0)],ano:[new Date(y,0,1),new Date(y,11,31)],anoant:[new Date(y-1,0,1),new Date(y-1,11,31)]}[v];if(r){UI.rx.ini=key(r[0]);UI.rx.fim=key(r[1]);render()}}
  else if(a==='rxaplicar'){let i=$('#rxini').value,f=$('#rxfim').value;if(!i||!f){toast('Escolha as duas datas.');return}if(f<i)[i,f]=[f,i];UI.rx.ini=i;UI.rx.fim=f;render()}
  else if(a==='rxv'){UI.rx.v=b.dataset.v;render()}
  else if(a==='rxf'){UI.rx.f=b.dataset.v;render()}
  else if(a==='hxmes'){const d=parse(UI.hx.mes);UI.hx.mes=key(new Date(d.getFullYear(),d.getMonth()+(+b.dataset.v),1));render()}
  else if(a==='hpper'){const v=b.dataset.v,y=TODAY.getFullYear(),m=TODAY.getMonth(),r={mes:[new Date(y,m,1),new Date(y,m+1,0)],ant:[new Date(y,m-1,1),new Date(y,m,0)],tri:[new Date(y,m-2,1),new Date(y,m+1,0)],ano:[new Date(y,0,1),new Date(y,11,31)],anoant:[new Date(y-1,0,1),new Date(y-1,11,31)]}[v];if(r){UI.hp.ini=key(r[0]);UI.hp.fim=key(r[1]);render()}}
  else if(a==='hpvis'){UI.hp.vis=b.dataset.v;if(b.dataset.v==='dir'&&visLojas().length>1){UI.hp.loja='all';S.loja=''}render()}
  else if(a==='hpaplicar'){let i=$('#hpini').value,f=$('#hpfim').value;if(!i||!f){toast('Escolha as duas datas.');return}if(f<i)[i,f]=[f,i];UI.hp.ini=i;UI.hp.fim=f;render()}
  else if(a==='rxzap'){dlgZap('Relatório de experiência',rxResumo(),UI.rx.loja)}
  else if(a==='ori'){UI.ori=b.dataset.v;try{localStorage.setItem('kostta-rh-ori',UI.ori)}catch(e){}render()}
  else if(a==='verimp')location.hash='entrega';
  else if(a==='lay'){UI.lay=b.dataset.v;try{localStorage.setItem('kostta-rh-lay',UI.lay)}catch(e){}render()}
  else if(a==='gap')dlgGap(b.dataset.s,b.dataset.k,b.dataset.t);
  else if(a==='zaprel'){dlgZap('Remanejamentos e cobertura',resumo,S.loja)}
  else if(a==='zapopen'){S.hist.unshift(hE('Abriu o WhatsApp para notificar: '+dlg.querySelector('h2').textContent));save()}
  else if(a==='zapcopy'){navigator.clipboard.writeText($('#ztxt').value).then(()=>toast('Mensagem copiada.'),()=>toast('Não foi possível copiar neste navegador.'))}
  else if(a==='cand')dlgCand(id);
  else if(a==='advst'){UI.advSt=b.dataset.v;render()}
  else if(a==='advver'&&pode('adv_ver'))dlgAdv(id);
  else if(a==='advhist'&&pode('adv_ver'))dlgAdvHist(id);
  else if(a==='advprint'&&pode('adv_ver')){const x=S.adv.find(v=>v.id===id);if(x)imprimePrx(advDoc(x))}
  else if(ro){if(a==='cell')toast(MQ.matches?'No celular a escala é só para consulta. Ajuste pelo computador.':'O seu perfil não tem permissão para ajustar a escala.')}
  else if(a==='voltar'){if(UNDO.length){restaurar(UNDO.pop());DIRTY--;if(!DIRTY)SNAP=null;render();toast('Voltou um passo.')}}
  else if(a==='descartar'){if(SNAP){restaurar(SNAP);UNDO=[];DIRTY=0;SNAP=null;render();toast('Alterações não salvas foram desfeitas.')}}
  else if(a==='salvar')dlgSalvar();
  else if(a==='expdec'){const f=S.func.find(x=>x.id===id),e=expInfo(f);if(!e)return;const k='d'+e.etapa,v=b.dataset.v,nv=v==='ok'?(e.etapa===90?'efetivado':'renovado'):v;f.exp[k]=nv;f.exp.hist=f.exp.hist||[];
    if(nv==='pendente')f.exp.hist=f.exp.hist.filter(h=>h.p!==e.etapa);else f.exp.hist.push({p:e.etapa,dec:nv,t:TK,u:QUEM()});
    LJH=f.lojaId;log(`Experiência de ${f.nome} (${e.etapa} dias): ${nv==='efetivado'?'efetivado':nv==='renovado'?'renovada':nv==='nao'?'não será renovada':'voltou para pendente'}`);LJH='';save();render();
    if(nv==='pendente'){close();toast('Decisão desfeita.')}else{dlgExp(f.id,{p:e.etapa,dec:nv});toast(nv==='nao'?'Registrado. A escala já conta com a saída depois do vencimento.':'Decisão registrada. Avise o RH e a Diretoria.')}}
  else if(a==='expdlg')dlgExp(id);
  else if(a==='hxlancar'){const H=UI.hx,f=S.func.find(x=>x.id===H.f),p=H.p||hxSug(H.d),min=hxMin(H.i,H.e);
    if(!f){toast('Escolha o colaborador.');return}if(!f.salario){toast('Cadastre o salário base do colaborador antes de lançar.');return}if(!H.d||!H.i||!H.e){toast('Informe o dia, a hora inicial e a hora final.');return}if(H.i===H.e){toast('A hora final precisa ser diferente da inicial.');return}
    const dv=divDe(f),av=hxAvisos(f,H.d,min),c=hxCalc(f.salario,p,min,dv),s=setor(f.setorId);
    S.hx.push({id:uid(),lojaId:f.lojaId,funcId:f.id,nome:f.nome,mat:f.mat||'',setorId:f.setorId,setor:s?s.nome:'',salario:f.salario,div:dv,padrao:p,fator:HXP[p].f,data:H.d,ini:H.i,fim:H.e,min,vh:c.vh,valor:c.valor,obs:H.obs,t:stamp(),u:QUEM()});
    log(`Lançou ${hDur(min)} (${HXP[p].nome.toLowerCase()}) para ${f.nome} em ${br(H.d)}: ${moeda(c.valor)}`);
    const dm=H.d.slice(0,8)+'01';Object.assign(H,{i:'',e:'',obs:'',p:'',pMan:false,mes:dm});render();toast(av.length?'Lançado. Atenção: '+av[0]:'Horas lançadas: '+moeda(c.valor)+'.')}
  else if(a==='hxdel'){const x=S.hx.find(v=>v.id===id);if(!x)return;
    open(`<h2>Excluir lançamento</h2><p>${esc(x.nome)} · ${br(x.data)} · ${x.ini} às ${x.fim} · ${HXP[x.padrao].nome} · <b>${moeda(x.valor)}</b></p>${x.rec?`<p class="hxav">O recibo destas horas já foi impresso em ${br(x.rec)}.</p>`:''}<p class="mut">A exclusão fica registrada no histórico.</p>${acts('','Excluir')}`);
    onOk=()=>{S.hx=S.hx.filter(v=>v.id!==id);log(`Excluiu o lançamento de horas de ${x.nome} em ${br(x.data)} (${x.ini} às ${x.fim}, ${moeda(x.valor)})`);return true}}
  else if(a==='advgerar')advGerar();
  else if(a==='advanx')advAnexar(id);
  else if(a==='advmotdel'){const m=UI.adv.m;if(!m||m==='+'||!confirma(b,'Confirmar: tirar da lista'))return;S.advMot=S.advMot.filter(x=>x!==m);UI.adv.m='';log(`Tirou da lista o motivo de advertência "${m}"`);render()}
  else if(a==='advdel'){const x=S.adv.find(v=>v.id===id);if(!x||x.st==='aplic')return;
    open(`<h2>Excluir advertência</h2><p>${esc(x.nome)} · ${br(x.data)} · <b>${esc(x.motivo)}</b></p>${acts('','Excluir')}`);
    onOk=()=>{S.adv=S.adv.filter(v=>v.id!==id);log(`Excluiu a advertência pendente de ${x.nome} de ${br(x.data)} (${x.motivo})`);return true}}
  else if(a==='hxrec')dlgRecibo(id,b.dataset.ini,b.dataset.fim);
  else if(a==='dglanc')dlgDg();
  else if(a==='dgrec')dlgReciboDg(id,b.dataset.ini,b.dataset.fim);
  else if(a==='dgdel'){const x=S.dg.find(v=>v.id===id);if(!x)return;
    open(`<h2>Excluir pagamento de domingo</h2><p>${esc(x.nome)} · ${br(x.data)} · <b>${moeda(x.valor)}</b></p>${x.rec?`<p class="hxav">O recibo já foi impresso em ${br(x.rec)}.</p>`:''}${acts('','Excluir')}`);
    onOk=()=>{S.dg=S.dg.filter(v=>v.id!==id);log(`Excluiu o pagamento de domingo de ${x.nome} em ${br(x.data)} (${moeda(x.valor)})`);return true}}
  else if(a==='recprint'){const dg=b.dataset.k==='dg',r=(dg?reciboDg:reciboDe)(id,b.dataset.ini,b.dataset.fim);if(!r)return;const px=$('#prx');px.innerHTML=r.html;document.body.classList.add('prx');
    const nv=r.xs.filter(x=>!x.rec);nv.forEach(x=>x.rec=TK);if(nv.length)log(`Imprimiu o recibo ${dg?'de domingo':'de horas'} de ${r.f.nome} (${br(b.dataset.ini)} a ${br(b.dataset.fim)}): ${moedaI(r.tot)}`);
    const fim=()=>{document.body.classList.remove('prx');px.innerHTML='';removeEventListener('afterprint',fim)};addEventListener('afterprint',fim);
    try{window.print()}catch(err){}setTimeout(()=>{if(!matchMedia('print').matches&&document.body.classList.contains('prx'))fim()},1500);close();render()}
  else if(a==='contdir')dlgContDir();
  else if(a==='contrh'&&!ro)dlgContRh();
  else if(a==='divres'&&!ro)dlgDivRes(id);
  else if(a==='divnova'&&!ro)dlgDivNova();
  else if(a==='publicar'&&!ro){const v=versao();if(v.st==='ok')publicar(v.last.n,true)}
  else if(a==='divloja'){if(S.lojas.some(l=>l.id===id))S.loja=id;UI.setor='';UI.fsetor='';location.hash='divergencias';render()}
  else if(a==='divver'){const x=divsLoja().find(v=>v.id===id);if(x){close();const d=parse(x.dia);UI.per=null;UI.mes=new Date(d.getFullYear(),d.getMonth(),1);UI.setor=x.setor_id;UI.dia=x.dia;UI.voltaDiv=x.id;location.hash='escala';render()}}
  else if(a==='divvolta'){const vid=UI.voltaDiv;UI.voltaDiv=null;location.hash='divergencias';render();if(vid&&divsLoja().some(v=>v.id===vid&&v.status==='aberta'))dlgDivRes(vid)}
  else if(['cteste','capto','cnapto','casoag','casolib','casodes'].includes(a)&&!ro)candAcao(a,id);
  else if(a==='addent'){const c=S.cand.find(x=>x.id===id),tst=val('er')==='Aprovado'&&dlg.querySelector('#wteste')&&val('tloj');if(tst&&!val('tini')){$('#err').textContent='Informe a data de início do teste.';return}c.ent.push({data:val('ed'),tipo:val('et'),quem:val('eq'),nota:+val('en'),res:val('er'),parecer:val('ep')});if(val('er')==='Aprovado'){if(etN(c.etapa)<4||c.etapa==='Reprovado'){c.etapa='Aprovado';delete c.teste;delete c.aso;if(tst)iniTeste(c)}}else if(val('er')==='Reprovado')c.etapa='Reprovado';else if(val('et')==='Entrevista gestor'||val('er')==='Segue para o gestor')c.etapa=c.etapa==='Triagem'||c.etapa==='Entrevista RH'?'Entrevista gestor':c.etapa;logC(c,`Registrou ${val('et').toLowerCase()} de ${c.nome}`);save();dlgCand(id);render();toast('Entrevista registrada.')}
  else if(a==='admitir'){const c=S.cand.find(x=>x.id===id);close();if(S.loja!==c.lojaId){S.loja=c.lojaId;UI.fsetor='';render()}dlgFunc(null,{nome:c.nome,setorId:c.setorId,tSem:c.turno,tDom:c.turno,cand:c.id,adm:TK,exp:{d30:'pendente',d60:'pendente',d90:'pendente',hist:[]}})}
  else if(a==='apsug'){const sg=SUGS[+b.dataset.i];if(sg){antes();aplicar(sg);save();close();APL={txt:sg.txt,arg:GAPARG,n:UNDO.length};render();aplBar()}}
  else if(a==='apldesf'||a==='aplout'){const x=APL;APL=null;aplBar();if(x&&UNDO.length===x.n){restaurar(UNDO.pop());DIRTY--;if(!DIRTY)SNAP=null;save();render();if(a==='aplout'&&x.arg)dlgGap(...x.arg);else toast('Ajuste desfeito.')}}
  else if(a==='todas'){const ss=UI.setor?[setor(UI.setor)]:setoresL();antes();const n=aplicarTodas(ss);if(!n){UNDO.pop();DIRTY--;if(!DIRTY)SNAP=null}save();render();toast(n?`${n} ajustes aplicados. Confira os tracejados na escala.`:'Nenhuma sugestão aplicável.')}
  else if(a==='desfazer'){const x=S.ajustes.find(y=>y.id===id);if(x){antes();desfazer(x);save();render();toast('Ajuste desfeito.')}}
  else if(a==='desfazertudo'){antes();S.ajustes.filter(x=>x.lojaId===S.loja&&perMeses().includes(x.mes)).forEach(desfazer);save();render();toast('Ajustes do mês desfeitos.')}
  else if(a==='quadro'){close();dlgQuadro()}
  else if(a==='apfix'){const x=FIX[+b.dataset.i];if(x){antes();x.f[x.campo]=x.para;log('Folga fixa alterada: '+x.txt);save();close();render();toast('Cadastro atualizado e escala recalculada.')}}
  else if(a==='finalizar'){close();if(DIRTY){toast('Salve as alterações antes de finalizar.');dlgSalvar(dlgFinal)}else dlgFinal()}
  else if(a==='ok'&&onOk){const r=onOk();if(r===true){save();close();render();toast(DIRTY?'Alteração feita. Salve quando terminar de revisar.':'Alteração salva e registrada no histórico.')}else $('#err').textContent=r||''}
  else if(a==='delfer'){const fid=onOk&&onOk.id;const x=S.fer.find(f=>f.id===fid);S.fer=S.fer.filter(f=>f.id!==fid);x&&log(`Excluiu o feriado ${x.nome}`);save();close();render();toast('Feriado excluído.')}
  else if(a==='reset'){if(dlg.contains(b)&&!confirma(b,'Confirmar: restaurar exemplo'))return;bkAntes('Antes de restaurar exemplo').then(ok=>{if(!ok)return;const cp=S.copia;S=seed();S.copia=cp;norm();nvUsuarios();novoInicio();persist();VER++;close();location.hash='painel';render();toast('Dados de exemplo restaurados.')})}
  else if(a==='dados'&&!ro)dlgDados();
  else if(a==='bkbaixar'&&!ro)bkBaixar(id);
  else if(a==='bkrest'&&!ro)bkRestaurar(b);
  else if(a==='bkcriar'&&!ro){if(bkSujo())return;b.disabled=true;b.textContent='Guardando…';NUV.bk.criar('manual','').then(()=>{BK.rows=null;toast('Backup guardado.')},e=>toast('Não foi possível guardar o backup. '+bkErro(e))).then(()=>render())}
  else if(a==='exportar'){const d=new Date(),ger={t:d.toISOString(),u:QUEM()},nome=`kostta-rh-${br(d).split('/').reverse().join('-')}-${pad(d.getHours())}h${pad(d.getMinutes())}.json`;
    salvarArq(nome,JSON.stringify({...S,copia:{...S.copia,ger}},null,1)).then(ok=>{if(!ok)return;S.copia={...S.copia,ger};save();toast('Cópia baixada. Use "Carregar cópia" para voltar a ela.')})}
  else if(a==='zerar'&&!ro){if(!confirma(b,'Confirmar: apagar tudo'))return;const kf=$('#kfer').checked;bkAntes('Antes de zerar os dados').then(ok=>{if(!ok)return;const cp=S.copia;const fer=kf?S.fer:[];const dir=S.contatos&&S.contatos.dir;
    S={lojas:[],setores:[],horarios:[],org:[],func:[],occ:{},ref:S.ref||'2026-12-06',hist:[],fer,cand:[],loja:'',contatos:{dir:dir||{nome:'Diretoria'}}};S.copia=cp;norm();nvUsuarios();novoInicio();
    S.hist.unshift(hE('Zerou os dados'));persist();VER++;close();location.hash='lojas';render();toast('Dados zerados. Cadastre a primeira loja.')})}
  else if((a==='dzfunc'||a==='dzloja')&&!ro){const lid=$('#dl').value,l=S.lojas.find(x=>x.id===lid);if(!l){toast('Escolha a loja.');return}
    if(!confirma(b,a==='dzloja'?'Confirmar: excluir '+l.nome:'Confirmar: tirar funcionários'))return;
    bkAntes(a==='dzloja'?'Antes de excluir '+l.nome:'Antes de limpar '+l.nome).then(ok=>{if(!ok)return;
    limparLoja(lid,a==='dzloja');novoInicio();log(a==='dzloja'?`Excluiu a loja ${l.nome}`:`Tirou os funcionários da ${l.nome}`);persist();close();if(a==='dzloja')location.hash='lojas';render();
    toast(a==='dzloja'?`${l.nome} excluída.`:`Funcionários da ${l.nome} removidos. Setores e horários mantidos.`)})}
  else if(ro){if(a==='cell')toast(MQ.matches?'No celular a escala é só para consulta. Ajuste pelo computador.':'O seu perfil não tem permissão para ajustar a escala.')}
  else if(a==='cell')dlgCell(b.dataset.f,b.dataset.k);
  else if(a==='func')dlgFunc(id);
  else if(a==='desl')dlgDesl(id);
  else if(a==='reat'){const f=S.func.find(x=>x.id===id);f.status='ativo';delete f.desl;log(`Reativou ${f.nome}`);render();toast(`${f.nome} voltou para a escala.`)}
  else if(a==='setor')dlgSetor(id);
  else if(a==='loja')dlgLoja(id);
  else if(a==='fer')dlgFer(id);
  else if(a==='fernac'){const N=[['2027-01-01','Confraternização Universal','Nacional'],['2027-02-08','Carnaval (segunda)','Data especial'],['2027-02-09','Carnaval (terça)','Data especial'],['2027-02-10','Quarta-feira de Cinzas','Data especial'],['2027-03-26','Sexta-feira Santa','Nacional'],['2027-04-21','Tiradentes','Nacional'],['2027-05-01','Dia do Trabalho','Nacional'],['2027-05-27','Corpus Christi','Data especial'],['2027-09-07','Independência do Brasil','Nacional'],['2027-10-12','Nossa Senhora Aparecida','Nacional'],['2027-11-02','Finados','Nacional'],['2027-11-15','Proclamação da República','Nacional'],['2027-11-20','Dia Nacional de Zumbi e da Consciência Negra','Nacional'],['2027-12-24','Véspera de Natal','Data especial'],['2027-12-25','Natal','Nacional'],['2027-12-31','Véspera de Ano-Novo','Data especial']];
    let n=0;for(const [d,nome,tipo] of N){if(S.fer.some(x=>x.data===d&&x.lojas==='all'))continue;S.fer.push({id:uid(),data:d,nome,tipo,lojas:'all',fechada:nome==='Natal',hor:{A:'',I:'',F:''},obs:tipo==='Data especial'?'Ponto facultativo ou data comercial: confirme o horário':'Confirme se a loja abre e o horário'});n++}
    log(`Cadastrou ${n} feriados e datas de 2027`);save();render();toast(n?`${n} datas de 2027 incluídas. Confira se a loja abre e o horário de cada uma.`:'As datas de 2027 já estavam no calendário.')}
  else if(a==='org')dlgOrg(id);
  else if(a==='orgpadrao'){orgPadrao(S.loja);log('Criou o organograma padrão da '+loja().nome);save();render();toast('Estrutura padrão criada. Edite as funções e os titulares.')}
  else if(a==='delorg'){const oid=onOk&&onOk.id,x=S.org.find(o=>o.id===oid);if(x){S.org.filter(o=>o.pai===oid).forEach(o=>o.pai=x.pai);S.org=S.org.filter(o=>o.id!==oid);log(`Excluiu a função ${x.cargo} do organograma`)}save();close();render();toast('Função excluída. Quem respondia a ela passou para o nível acima.')}
  else if(a==='tur')dlgTurno(id);
  else if(a==='deltur'){const tid=onOk&&onOk.id,x=TUR(tid);if(x&&!x.base){const dsel=dlg.querySelector('#tdest'),dest=TUR(dsel?dsel.value:'t'+x.papel)||TUR('t'+x.papel),us=S.horarios.filter(h=>h.turnoId===tid);if(!confirma(b,us.length?`Confirmar? ${us.length} ${us.length===1?'horário passa':'horários passam'} para ${dest.nome}`:'Confirmar exclusão?'))return;us.forEach(h=>{h.turnoId=dest.id;h.turno=dest.papel});S.turnos=S.turnos.filter(t=>t.id!==tid);syncTurnos();syncH();log(`Excluiu o turno ${x.nome}`+(us.length?` e passou ${us.length} ${us.length===1?'horário':'horários'} para ${dest.nome}`:''))}save();close();render();toast('Turno excluído.')}
  else if(a==='usr')dlgUsr(id);
  else if(a==='hor')dlgHor(id);
  else if(a==='delhor'){const hid=onOk&&onOk.id;const x=HOR(hid);S.horarios=S.horarios.filter(h=>h.id!==hid);x&&log(`Excluiu o horário ${x.nome}`);save();close();render();toast('Horário excluído.')}
  else if(a==='permpad'){if(!confirma(b,'Confirmar: voltar ao padrão'))return;S.perm=permNorm({});log('Voltou as permissões dos perfis ao padrão');render();toast('Permissões de volta ao padrão.')}
  else if(a==='delusr'){const uid_=onOk&&onOk.id;const x=S.usuarios.find(u=>u.id===uid_);S.usuarios=S.usuarios.filter(u=>u.id!==uid_);x&&log(`Excluiu o acesso de ${x.nome}`);save();close();render();toast('Acesso excluído.')}
});
ov.addEventListener('click',e=>{if(e.target===ov)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'&&e.target.matches('[data-act][tabindex]'))e.target.click()});
try{const m=sessionStorage.getItem('kostta-restaurado');if(m){sessionStorage.removeItem('kostta-restaurado');setTimeout(()=>toast('Dados restaurados: '+m),300)}}catch(e){}
S.loja='';render();
}
