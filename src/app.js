'use strict';
const $ = id => document.getElementById(id);
const presets = {
  Identity: [1,0,0, 0,1,0, 0,0,1],
  Sunset: [1.15,.15,0, 0,.85,0, .12,0,.74],
  Glacier: [.65,0,.1, 0,1,.08, .22,0,1],
  Swap: [0,0,1, 0,1,0, 1,0,0],
  'Red ×2': [2,0,0, 0,1,0, 0,0,1],
  Gray: [.25,.5,.25, .25,.5,.25, .25,.5,.25]
};
const channels = ['R','G','B'];
const fmt = n => String(+n.toPrecision(6));
const vector = v => '[' + Array.from(v,fmt).join(', ') + ']';
const rows = m => [0,3,6].map(i=>m.slice(i,i+3));
const source = $('source'), result = $('result');
const ctx = source.getContext('2d',{willReadFrequently:true});
let original, mixed, matrix, inverse, reversed=false, recovering=false, loadId=0;
function input(parent,label,initial) {
  const el = document.createElement('input');
  el.setAttribute('aria-label',label);
  el.value=initial;
  el.oninput = parent==='grid' ? update : walkthrough;
  $(parent).append(el);
  return el;
}
function heading(channel) {
  const b=document.createElement('b');
  b.className=channel.toLowerCase();
  b.textContent=channel;
  $('grid').append(b);
}
['',...channels].forEach(heading);
const cells=channels.flatMap(out=>{
  heading(out);
  return channels.map(c=>input('grid',out+' output from '+c,0));
});
const probe=channels.map((c,i)=>{
  $('probe').append(c);
  return input('probe','Test '+c,[160,80,40][i]);
});
for(const key of Object.keys(presets)){
  const btn=document.createElement('button');
  btn.append(document.createElement('canvas'),key);
  btn.onclick=()=>choose(key);
  $('looks').append(btn);
  $('second').add(new Option(key==='Identity'?'Off':key,key));
}
function choose(key){
  cells.forEach((el,i)=>el.value=presets[key][i]);
  update();
}
function update(){
  recovering=false;
  const a=cells.map(el=>RGB.parse(el.value));
  cells.forEach((el,i)=>el.setAttribute('aria-invalid',a[i]===null));
  const key=Object.keys(presets).find(k=>a.every((x,i)=>x===presets[k][i]));
  for(const btn of $('looks').children) btn.setAttribute('aria-pressed',btn.textContent===key);
  $('active').textContent='A / '+(key||'Custom');
  const b=presets[$('second').value];
  const off=b===presets.Identity;
  if(off) reversed=false;
  $('order').disabled=off;
  $('order').textContent=reversed?'B → A ⇄':'A → B ⇄';
  $('sequence').textContent=off?'Try Swap with Red ×2, then reverse their order.':
    (reversed?'ABv applies B first.':'BAv applies A first.')+' Some pairs give different colors when reversed.';
  const invalid=a.includes(null);
  $('error').textContent=invalid?'Preview paused. Enter −4 to 4. Nonzero magnitudes must be at least 0.000001.':'';
  $('inverse').disabled=true;
  $('inverse').textContent='Apply inverse';
  $('coeff').textContent='';
  if(invalid){
    matrix=null;
    $('det').textContent='—';
    $('why').textContent='Correct the marked entries to resume.';
    $('after').textContent='Paused';
    walkthrough();
    return;
  }
  matrix=reversed?RGB.multiply(a,b):RGB.multiply(b,a);
  // A singular factor stays singular even if rounding perturbs the product.
  const singular=[a,b].some(m=>RGB.analyze(m).status==='singular');
  const info=singular?{status:'singular',inverse:null}:RGB.analyze(matrix);
  if(!singular && info.status==='singular') info.status='unstable';
  inverse=info.inverse;
  const determinant=RGB.det(matrix);
  $('det').textContent=singular?'0':determinant===0?'≈ 0 (rounded)':'≈ '+fmt(determinant);
  $('why').textContent={
    invertible:'Invertible. The absolute determinant scales RGB volume. Recover from the unrounded mix.',
    singular:'Singular. Different colors collapse to the same output, so no unique inverse exists.',
    unstable:'Numerically unstable. A rounded zero does not prove singularity. Recovery is disabled.'
  }[info.status];
  $('inverse').disabled=!inverse;
  $('coeff').textContent='Combined M\n'+rows(matrix).map(vector).join('\n')+
    (inverse?'\n\nInverse (rounded)\n'+rows(inverse).map(vector).join('\n'):'');
  mixed=RGB.transform(matrix,original);
  paint();
}
function paint(){
  const values=recovering?RGB.transform(inverse,mixed):mixed;
  const bytes=RGB.display(values);
  result.getContext('2d').putImageData(new ImageData(bytes,source.width,source.height),0,0);
  $('after').textContent=recovering?'Recovered':'Mix';
  split();
  $('inverse').textContent=recovering?'Show mix':'Apply inverse';
  walkthrough();
}
function walkthrough(){
  $('work').textContent=$('note').textContent='';
  if(!matrix)return;
  const v=probe.map(el=>/^\d{1,3}$/.test(el.value)?Number(el.value):NaN);
  if(!v.every(x=>x<=255)){
    $('note').textContent='Use whole numbers from 0 to 255.';
    return;
  }
  const w=RGB.apply(matrix,v);
  $('work').textContent=rows(matrix).map((row,i)=>
    channels[i]+'′ = '+row.map((x,j)=>fmt(x)+' × '+v[j]).join(' + ')+' ≈ '+fmt(w[i])
  ).join('\n')+'\nMix ≈ '+vector(w)+'   →   display '+vector(RGB.display(w))+
    (recovering?'\nRecovered from mix ≈ '+vector(RGB.apply(inverse,w)):'');
  $('note').textContent='Values shown to six significant digits. The screen rounds and clips to 0–255. Recovery uses the full mix.';
}
function setProbe(v){
  probe.forEach((el,i)=>el.value=v[i]);
  walkthrough();
}
$('example').onclick=()=>setProbe([160,80,40]);
$('inverse').onclick=()=>{recovering=!recovering;paint()};
$('second').onchange=update;
$('order').onclick=()=>{reversed=!reversed;update()};
function split(){
  const x=+$('split').value;
  $('frame').style.setProperty('--cut',x+'%');
  $('before').hidden=x<19;
  $('after').hidden=(100-x)*$('frame').clientWidth/100<(recovering?130:80);
}
$('split').oninput=split;
$('split').onpointerdown=e=>{
  e.preventDefault();
  const slider=$('split');
  slider.focus();
  slider.setPointerCapture(e.pointerId);
  slider.onpointermove=event=>{
    const r=$('frame').getBoundingClientRect();
    slider.value=100*(event.clientX-r.left)/r.width;
    split();
  };
  slider.onlostpointercapture=()=>slider.onpointermove=null;
};
$('frame').onclick=e=>{
  if(e.target===$('split'))return;
  const r=result.getBoundingClientRect();
  const scale=Math.min(r.width/source.width,r.height/source.height);
  const x=Math.floor((e.clientX-r.left-r.width/2)/scale+source.width/2);
  const y=Math.floor((e.clientY-r.top-r.height/2)/scale+source.height/2);
  if(x>=0&&x<source.width&&y>=0&&y<source.height)setProbe(ctx.getImageData(x,y,1,1).data);
};
function load(image,name){
  const scale=image?Math.min(1,1200/image.width,900/image.height):1;
  source.width=result.width=image?Math.max(1,Math.round(image.width*scale)):1200;
  source.height=result.height=image?Math.max(1,Math.round(image.height*scale)):750;
  if(image){
    ctx.fillStyle='white';
    ctx.fillRect(0,0,source.width,source.height);
    ctx.drawImage(image,0,0,source.width,source.height);
  }else drawLandscape(ctx);
  original=ctx.getImageData(0,0,source.width,source.height).data;
  $('name').textContent=name;
  $('size').textContent=source.width+' × '+source.height+' px';
  for(const btn of $('looks').children){
    const thumb=btn.firstChild;
    thumb.width=192;thumb.height=120;
    const c=thumb.getContext('2d');
    const scale=Math.min(192/source.width,120/source.height);
    const w=source.width*scale,h=source.height*scale;
    c.drawImage(source,(192-w)/2,(120-h)/2,w,h);
    const data=c.getImageData(0,0,192,120);
    data.data.set(RGB.display(RGB.transform(presets[btn.textContent],data.data)));
    c.putImageData(data,0,0);
  }
  update();
}
function reset(){
  loadId++;
  document.querySelector('details').open=false;
  $('uploadError').textContent='';
  $('second').value='Identity';
  $('split').value=39;
  split();
  setProbe([160,80,40]);
  cells.forEach((el,i)=>el.value=presets.Sunset[i]);
  load(null,'Fuji at dusk');
}
$('reset').onclick=reset;
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if(!file)return;
  $('file').value='';
  const id=++loadId;
  $('uploadError').textContent='';
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12582912)throw Error();
    const bitmap=await createImageBitmap(file);
    if(id===loadId)load(bitmap,file.name);
    bitmap.close();
  }catch{
    if(id===loadId)$('uploadError').textContent='Choose a readable JPEG, PNG or WebP up to 12 MiB.';
  }
};
window.addEventListener('resize',split);
reset();
