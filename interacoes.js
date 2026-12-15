/* Curtidas e comentários do acervo fotográfico. Funciona com /api/*; se a API não estiver
   configurada (503), a seção simplesmente não aparece. */
(function(){
  var viewer=document.getElementById('viewer'),titulo=document.getElementById('vtitle');
  if(!viewer||!titulo)return;
  var css=document.createElement('style');
  css.textContent='#interacoes{margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.18)}#interacoes[hidden]{display:none}#interacoes h3{margin:0 0 10px;font-size:1rem;letter-spacing:.04em}#interacoes .linha{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px}#interacoes button{font:inherit;cursor:pointer;min-height:44px;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:transparent;color:inherit}#interacoes button:hover,#interacoes button:focus-visible{background:rgba(255,255,255,.12)}#interacoes button[aria-pressed="true"]{background:#fff;color:#0d2b46;border-color:#fff}#interacoes .lista{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}#interacoes .com{padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.08)}#interacoes .com b{display:block;font-size:.9rem}#interacoes .com small{opacity:.7}#interacoes .com p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}#interacoes .tag{display:inline-block;font-size:.72rem;padding:1px 8px;border-radius:999px;border:1px solid currentColor;margin-left:6px;opacity:.85}#interacoes form{display:grid;gap:8px}#interacoes input[type=text],#interacoes textarea{font:inherit;padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:inherit;width:100%;box-sizing:border-box}#interacoes label{font-size:.9rem}#interacoes .msg{min-height:1.2em;font-size:.9rem}#interacoes .msg.erro{color:#ffb4a8}#interacoes .msg.ok{color:#b9f0c8}#interacoes .isca{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}#interacoes .reg{font-size:.82rem;opacity:.75}#interacoes .den{min-height:32px!important;padding:2px 10px!important;font-size:.78rem;margin-top:6px;opacity:.8}';
  document.head.appendChild(css);

  var box=document.createElement('section');box.id='interacoes';box.hidden=true;box.setAttribute('aria-label','Curtidas e comentários');
  var ficha=document.getElementById('ficha');(ficha&&ficha.parentNode?ficha.parentNode:viewer).appendChild(box);

  function el(tag,txt,cls){var e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
  function api(path,opt){return fetch(path,opt).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {status:r.status,body:j}})})}
  var atual=null,seq=0;

  function fotoAtual(){var m=location.hash.match(/^#foto-(\d+)$/);return m?+m[1]:null}
  function data(iso){try{return new Date(iso).toLocaleDateString('pt-BR')}catch(e){return ''}}

  function render(n,d){
    box.textContent='';
    box.appendChild(el('h3','Participe'));
    var linha=el('div',null,'linha');
    var like=el('button','♥ Curtir · '+d.curtidas);like.type='button';like.setAttribute('aria-pressed',d.curtiu?'true':'false');
    like.onclick=function(){
      var quer=like.getAttribute('aria-pressed')!=='true';like.disabled=true;
      api('/api/curtir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({foto:n,curtir:quer})}).then(function(r){
        like.disabled=false;if(r.status===200){d.curtidas=r.body.curtidas;d.curtiu=r.body.curtiu;like.setAttribute('aria-pressed',d.curtiu?'true':'false');like.textContent='♥ Curtir · '+d.curtidas}
      }).catch(function(){like.disabled=false});
    };
    linha.appendChild(like);box.appendChild(linha);

    box.appendChild(el('h3','Comentários ('+d.comentarios.length+')'));
    if(d.comentarios.length){
      var ul=el('ul',null,'lista');
      d.comentarios.forEach(function(c){
        var li=el('li',null,'com');var b=el('b',c.nome);if(c.tipo==='informacao')b.appendChild(el('span','Informação','tag'));
        li.appendChild(b);li.appendChild(el('small',data(c.criado)));li.appendChild(el('p',c.texto));
        var den=el('button','Denunciar','den');den.type='button';den.onclick=function(){
          den.disabled=true;api('/api/denunciar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.id})}).then(function(){den.textContent='Denúncia enviada'});
        };li.appendChild(den);ul.appendChild(li);
      });box.appendChild(ul);
    }else box.appendChild(el('p','Ainda não há comentários nesta foto.','reg'));

    var f=document.createElement('form');f.noValidate=true;
    var l1=el('label','Seu nome ou apelido');var nome=document.createElement('input');nome.type='text';nome.maxLength=40;nome.required=true;nome.autocomplete='nickname';l1.appendChild(nome);
    var l2=el('label','Seu comentário (máx. 600 caracteres)');var tx=document.createElement('textarea');tx.rows=3;tx.maxLength=600;tx.required=true;l2.appendChild(tx);
    var l3=el('label');var ck=document.createElement('input');ck.type='checkbox';l3.appendChild(ck);l3.appendChild(document.createTextNode(' Quero contribuir com informação sobre esta foto (nomes, datas, locais)'));
    var isca=el('div',null,'isca');isca.setAttribute('aria-hidden','true');var si=document.createElement('input');si.type='text';si.name='site';si.tabIndex=-1;si.autocomplete='off';isca.appendChild(si);
    var enviar=el('button','Enviar comentário');enviar.type='submit';
    var msg=el('div',null,'msg');msg.setAttribute('role','status');
    f.append(l1,l2,l3,isca,enviar,msg,el('p','Os comentários são revisados pela equipe do museu antes de aparecer. Não são aceitos palavrões, ofensas, links ou dados de contato.','reg'));
    f.onsubmit=function(e){
      e.preventDefault();msg.className='msg';msg.textContent='';
      if(nome.value.trim().length<2){msg.className='msg erro';msg.textContent='Informe seu nome ou apelido.';nome.focus();return}
      if(tx.value.trim().length<3){msg.className='msg erro';msg.textContent='Escreva seu comentário.';tx.focus();return}
      enviar.disabled=true;
      api('/api/comentar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({foto:n,nome:nome.value,texto:tx.value,tipo:ck.checked?'informacao':'comentario',site:si.value})}).then(function(r){
        enviar.disabled=false;
        if(r.status===200){tx.value='';ck.checked=false;msg.className='msg ok';msg.textContent=r.body.status==='aprovado'?'Comentário publicado. Obrigado!':'Obrigado! Seu comentário foi enviado e aparecerá após a revisão da equipe.';if(r.body.status==='aprovado')carregar(n)}
        else{msg.className='msg erro';msg.textContent=r.body.erro||'Não foi possível enviar agora.'}
      }).catch(function(){enviar.disabled=false;msg.className='msg erro';msg.textContent='Sem conexão. Tente novamente.'});
    };
    box.appendChild(f);box.hidden=false;
  }

  function carregar(n){
    var minha=++seq;
    api('/api/interacoes?foto='+n).then(function(r){
      if(minha!==seq||fotoAtual()!==n)return;
      if(r.status===200)render(n,r.body);else{box.hidden=true}
    }).catch(function(){box.hidden=true});
  }
  function atualizar(){var n=fotoAtual();if(!n||n===atual&&!box.hidden)return;atual=n;box.hidden=true;carregar(n)}
  new MutationObserver(function(){atual=null;atualizar()}).observe(titulo,{childList:true,characterData:true,subtree:true});
  viewer.addEventListener('close',function(){atual=null;seq++});
  if(viewer.open)atualizar();
})();
