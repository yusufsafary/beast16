(function(){
'use strict';
var DENS=window.DENS||[];
var TRAITS=window.TRAITS||{coat:[],eyes:[],horns:[],scar:[],mood:[]};
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function fmt(n){return n.toLocaleString('en-US')}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function denForSerial(serial){var acc=0;for(var i=0;i<DENS.length;i++){acc+=DENS[i].size;if(serial<=acc)return DENS[i]}return DENS[DENS.length-1]}
function beastFor(serial){
  var r=rng(hashStr('beast16-'+serial));
  function pick(a){return a[Math.floor(r()*a.length)]}
  return {serial:serial,den:denForSerial(serial),coat:pick(TRAITS.coat),eyes:pick(TRAITS.eyes),
    horns:pick(TRAITS.horns),scar:pick(TRAITS.scar),mood:pick(TRAITS.mood),
    power:1+Math.floor(r()*100)};
}
/* menu */
var btn=$('#menuBtn'),panel=$('#menuPanel');
if(btn&&panel){btn.addEventListener('click',function(){
  var open=panel.classList.toggle('open');
  btn.setAttribute('aria-expanded',open?'true':'false');
  btn.textContent=open?'Close':'Menu';
});}
/* reveal */
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  $$('.reveal').forEach(function(el){io.observe(el)});
}else{$$('.reveal').forEach(function(el){el.classList.add('in')})}
/* den map + strip */
var detail=$('#denDetail');
function selectDen(n,scroll){
  $$('[data-den]').forEach(function(el){
    var on=parseInt(el.getAttribute('data-den'),10)===n;
    el.classList.toggle('on',on);
    if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',on?'true':'false');
  });
  var d=DENS[n-1];if(!d||!detail)return;
  detail.innerHTML='<h3>Den '+String(d.n).padStart(2,'0')+' · <span>'+d.name+'</span></h3>'+
    '<p>'+d.desc+'</p><div class="kv">'+
    '<div><b>'+fmt(d.size)+'</b><span>Beasts planned</span></div>'+
    '<div><b>'+d.species+'</b><span>Guardian line</span></div>'+
    '<div><b>0</b><span>Minted</span></div></div>'+
    '<p style="margin-top:14px">Territory record opens at mint. Guardian preview only, no seat promised.</p>';
  var tag=$('#stageTag');if(tag)tag.innerHTML='DEN <b>'+String(d.n).padStart(2,'0')+'</b> · GUARDIAN AWAKE';
  if(scroll)detail.scrollIntoView({behavior:'smooth',block:'nearest'});
}
$$('[data-den]').forEach(function(el){
  el.addEventListener('click',function(){selectDen(parseInt(el.getAttribute('data-den'),10),false)});
});
if(detail)selectDen(7,false);
/* wallet checker */
var form=$('#checkerForm');
if(form){
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var v=$('#walletInput').value.trim();
    var out=$('#checkerOut');
    if(!/^0x[0-9a-fA-F]{40}$/.test(v)){
      out.innerHTML='<p class="err">Enter a valid wallet address, 0x plus 40 hex characters.</p>';return;
    }
    var serial=1+(hashStr(v.toLowerCase())%4444);
    var b=beastFor(serial);
    var summary='BEAST16 preview beast #'+serial+' · Den '+String(b.den.n).padStart(2,'0')+' '+b.den.name+
      ' · '+b.den.species+' · '+b.coat+' coat · '+b.eyes+' eyes · power '+b.power+
      '. Preview only, no seat promised. beast16.fun';
    out.innerHTML='<div class="result"><div class="arch" aria-hidden="true"></div><div>'+
      '<h3>Preview beast #'+fmt(serial)+' · <span>Den '+String(b.den.n).padStart(2,'0')+'</span></h3>'+
      '<p>'+b.den.name+' · '+b.den.species+' guardian line. Holder WL follows $BEAST16 balance at launch. No seat promised.</p>'+
      '<div class="traits"><span class="chip">'+b.coat+' coat</span><span class="chip">'+b.eyes+' eyes</span>'+
      '<span class="chip">'+b.horns+'</span><span class="chip">'+b.scar+'</span><span class="chip">'+b.mood+'</span>'+
      '<span class="chip">Power '+b.power+'</span></div>'+
      '<button class="copy-btn" type="button" id="copySummary">Copy summary</button></div></div>';
    selectDen(b.den.n,false);
    var cp=$('#copySummary');
    cp.addEventListener('click',function(){
      function done(){cp.textContent='Copied'}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(summary).then(done,done)}
      else{var t=document.createElement('textarea');t.value=summary;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(_){}t.remove();done()}
    });
  });
}
/* registry */
var regGrid=$('#regGrid');
if(regGrid){
  var shown=24,filtered=[];
  function applyFilter(){
    var q=($('#regSearch').value||'').trim().toLowerCase();
    var den=$('#regDen').value,sort=$('#regSort').value;
    filtered=[];
    for(var s=1;s<=4444;s++){
      var b=beastFor(s);
      if(den!=='all'&&b.den.n!==parseInt(den,10))continue;
      if(q){
        var hay=(s+' den '+b.den.n+' '+b.den.name+' '+b.den.species+' '+b.coat+' '+b.eyes+' '+b.mood).toLowerCase();
        if(hay.indexOf(q)===-1)continue;
      }
      filtered.push(b);
    }
    if(sort==='power')filtered.sort(function(a,b){return b.power-a.power});
    if(sort==='den')filtered.sort(function(a,b){return a.den.n-b.den.n||a.serial-b.serial});
    shown=24;renderReg();
  }
  function renderReg(){
    var slice=filtered.slice(0,shown);
    regGrid.innerHTML=slice.map(function(b){
      return '<article class="reg-card"><div class="serial">Beast <span>#'+fmt(b.serial)+'</span></div>'+
      '<p>Den '+String(b.den.n).padStart(2,'0')+' · '+b.den.name+'</p>'+
      '<p>'+b.den.species+' · '+b.coat+' coat · '+b.eyes+' eyes</p>'+
      '<p>'+b.horns+' · '+b.mood+' · Power '+b.power+'</p>'+
      '<span class="status">Unminted</span></article>';
    }).join('')||'<p>No serial matches. Clear search or pick another den.</p>';
    $('#regCount').textContent=fmt(filtered.length)+' of 4,444 serial slots · showing '+fmt(slice.length);
    $('#regMore').style.display=filtered.length>shown?'':'none';
  }
  ['regSearch','regDen','regSort'].forEach(function(id){
    var el=document.getElementById(id);
    el.addEventListener('input',applyFilter);el.addEventListener('change',applyFilter);
  });
  $('#regMore').addEventListener('click',function(){shown+=24;renderReg()});
  applyFilter();
}
/* WL calculator */
var bal=$('#calcBalance');
if(bal){
  var thr=$('#calcThreshold'),seats=$('#calcSeats');
  function calc(){
    var b=+bal.value,t=+thr.value,total=+seats.value;
    $('#calcBalanceOut').textContent=fmt(b)+' $BEAST16';
    $('#calcThresholdOut').textContent=fmt(t)+' $BEAST16';
    $('#calcSeatsOut').textContent=fmt(total)+' WL seats';
    var eligible=b>=t&&t>0;
    var multiples=t>0?Math.floor(b/t):0;
    var share=total>0?(eligible?100/total:0):0;
    $('#calcEligible').textContent=eligible?'Yes, at planning threshold':'Not yet';
    $('#calcMultiples').textContent=fmt(multiples)+'x threshold';
    $('#calcShare').textContent=share?share.toFixed(2)+'% of WL pool':'0%';
    $('#calcNote').textContent=eligible?
      'Planning arithmetic only. Final threshold, allocation size and dates publish before launch.':
      'Add '+(fmt(Math.max(0,t-b)))+' $BEAST16 in planning terms. Final threshold publishes before launch.';
  }
  [bal,thr,seats].forEach(function(el){el.addEventListener('input',calc)});
  calc();
}
/* swap imitation checker */
var swapForm=$('#swapForm');
if(swapForm){
  swapForm.addEventListener('submit',function(e){
    e.preventDefault();
    var v=$('#swapInput').value.trim(),out=$('#swapOut');
    if(!/^0x[0-9a-fA-F]{40}$/.test(v)){
      out.innerHTML='<p class="err">Enter a valid contract address, 0x plus 40 hex characters.</p>';return;
    }
    var official='0x0B7E6F27911DBd8104f0518fbF1C516DDD6141c8';
    var ok=v.toLowerCase()===official.toLowerCase();
    out.innerHTML='<div class="result"><div class="arch" aria-hidden="true"></div><div>'+
      (ok?'<h3>Official. <span>$BEAST16 contract verified.</span></h3>':'<h3>Not official. <span>Do not trade.</span></h3>')+
      '<p>Official $BEAST16 contract: '+official+'. Any other address claiming BEAST16 status is an imitation.</p></div></div>';
  });
}
})();
