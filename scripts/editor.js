(function(){
  var STORAGE_KEY = 'ak_editor_state';

  function load(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'); }catch(e){ return null; } }
  function save(state){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){} }

  function qs(id){ return document.getElementById(id); }
  function setSize(cls){ var pv = document.getElementById('preview'); pv.classList.remove('size-250x250','size-300x600','size-650xN'); pv.classList.add('size-'+cls); }
  function setPreset(name){ var pv = document.getElementById('preview'); pv.classList.remove('preset-classic','preset-modern','preset-contrast'); pv.classList.add('preset-'+name); }
  function applyColors(txt,bg,acc){
    var pv = document.getElementById('preview');
    pv.style.setProperty('--text', txt);
    pv.style.setProperty('--accent', acc);
    // background base color for presets to blend with, or fallback when using contrast preset
    pv.querySelector('.banner').style.backgroundColor = bg;
  }

  function updateText(head, sub){
    var pv = document.getElementById('preview');
    pv.querySelector('.t-headline').textContent = head || 'Your Headline';
    pv.querySelector('.t-subline').textContent = sub || 'Subline goes here';
  }

  function computeSizeLabel(){
    var el = document.getElementById('preview');
    // if dynamic, base height on the banner content height
    if (el.classList.contains('size-650xN')){
      var banner = el.querySelector('.banner');
      var content = banner.querySelector('.content');
      // let content define the natural height with padding; then set banner height accordingly
      banner.style.height = content.scrollHeight + 'px';
    }
    var r = el.getBoundingClientRect();
    document.getElementById('preview-size').textContent = Math.round(r.width)+'×'+Math.round(r.height)+' px';
  }

  function gather(){
    var size = document.querySelector('input[name="size"]:checked').value;
    return {
      size: size,
      preset: qs('preset').value,
      headline: qs('headline').value,
      subline: qs('subline').value,
      colorText: qs('colorText').value,
      colorBg: qs('colorBg').value,
      colorAccent: qs('colorAccent').value,
      hSize: qs('hSize') ? qs('hSize').value : 26,
      sSize: qs('sSize') ? qs('sSize').value : 16,
      hBold: qs('hBold') ? qs('hBold').checked : true,
      align: (document.querySelector('input[name="align"]:checked')||{}).value || 'center',
      radius: qs('radius') ? qs('radius').value : 10,
      gap: qs('gap') ? qs('gap').value : 10
    };
  }

  function apply(state){
    if (!state) return;
    setSize(state.size);
    setPreset(state.preset);
    qs('headline').value = state.headline || '';
    qs('subline').value = state.subline || '';
    qs('colorText').value = state.colorText || '#ffffff';
    qs('colorBg').value = state.colorBg || '#1b2a4a';
    qs('colorAccent').value = state.colorAccent || '#2e85ff';
    updateText(state.headline, state.subline);
    applyColors(state.colorText, state.colorBg, state.colorAccent);
    qs('preset').value = state.preset || 'classic';
    // radio
    var radio = document.querySelector('input[name="size"][value="'+state.size+'"]'); if(radio) radio.checked = true;

    // alignment
    var a = document.querySelector('input[name="align"][value="'+(state.align||'center')+'"]'); if(a) a.checked = true;
    setAlign(state.align||'center');

    // typography and layout
    if (qs('hSize')){ qs('hSize').value = state.hSize||26; document.getElementById('hSizeOut').textContent = (state.hSize||26)+"px"; }
    if (qs('sSize')){ qs('sSize').value = state.sSize||16; document.getElementById('sSizeOut').textContent = (state.sSize||16)+"px"; }
    if (qs('hBold')){ qs('hBold').checked = (state.hBold!==false); }
    if (qs('radius')){ qs('radius').value = state.radius||10; document.getElementById('radiusOut').textContent = (state.radius||10)+"px"; }
    if (qs('gap')){ qs('gap').value = state.gap||10; document.getElementById('gapOut').textContent = (state.gap||10)+"px"; }

    applyTypography(state);
    computeSizeLabel();
  }

  function autoSave(){ save(gather()); var el = document.getElementById('save-status'); if(el){ el.textContent = 'Saved'; setTimeout(function(){ el.textContent=''; }, 800); } }

  function setAlign(v){
    var pv = document.getElementById('preview');
    pv.classList.remove('align-left','align-center','align-right');
    pv.classList.add('align-'+(v||'center'));
  }

  function applyTypography(state){
    var pv = document.getElementById('preview');
    pv.style.setProperty('--hSize', (state.hSize||26)+'px');
    pv.style.setProperty('--sSize', (state.sSize||16)+'px');
    pv.style.setProperty('--radius', (state.radius||10)+'px');
    pv.style.setProperty('--gap', (state.gap||10)+'px');
    pv.style.setProperty('--hWeight', (state.hBold===false?400:700));
  }

  function bind(){
    // size
  document.querySelectorAll('input[name="size"]').forEach(function(r){ r.addEventListener('change', function(){ setSize(r.value); computeSizeLabel(); autoSave(); }); });
  // preset
  qs('preset').addEventListener('change', function(){ setPreset(this.value); autoSave(); });
    // text
  ['headline','subline'].forEach(function(id){ qs(id).addEventListener('input', function(){ updateText(qs('headline').value, qs('subline').value); computeSizeLabel(); autoSave(); }); });
    // colors
  ['colorText','colorBg','colorAccent'].forEach(function(id){ qs(id).addEventListener('input', function(){ applyColors(qs('colorText').value, qs('colorBg').value, qs('colorAccent').value); computeSizeLabel(); autoSave(); }); });

  // alignment
  document.querySelectorAll('input[name="align"]').forEach(function(r){ r.addEventListener('change', function(){ setAlign(r.value); autoSave(); }); });

  // sliders and toggles
  if (qs('hSize')) qs('hSize').addEventListener('input', function(){ document.getElementById('hSizeOut').textContent=this.value+'px'; applyTypography(gather()); computeSizeLabel(); autoSave(); });
  if (qs('sSize')) qs('sSize').addEventListener('input', function(){ document.getElementById('sSizeOut').textContent=this.value+'px'; applyTypography(gather()); computeSizeLabel(); autoSave(); });
  if (qs('hBold')) qs('hBold').addEventListener('change', function(){ applyTypography(gather()); computeSizeLabel(); autoSave(); });
  if (qs('radius')) qs('radius').addEventListener('input', function(){ document.getElementById('radiusOut').textContent=this.value+'px'; applyTypography(gather()); computeSizeLabel(); autoSave(); });
  if (qs('gap')) qs('gap').addEventListener('input', function(){ document.getElementById('gapOut').textContent=this.value+'px'; applyTypography(gather()); computeSizeLabel(); autoSave(); });

    // save / clear
    document.getElementById('save-design').addEventListener('click', autoSave);
  document.getElementById('clear-design').addEventListener('click', function(){ localStorage.removeItem(STORAGE_KEY); apply({ size:'250x250', preset:'classic', headline:'', subline:'', colorText:'#ffffff', colorBg:'#1b2a4a', colorAccent:'#2e85ff', hSize:26, sSize:16, hBold:true, align:'center', radius:10, gap:10 }); });

    // resize updates label (for 650xN dynamic height)
  window.addEventListener('resize', computeSizeLabel);
  }

  function init(){
    bind();
    var state = load();
  if (!state){ state = { size:'250x250', preset:'classic', headline:'', subline:'', colorText:'#ffffff', colorBg:'#1b2a4a', colorAccent:'#2e85ff', hSize:26, sSize:16, hBold:true, align:'center', radius:10, gap:10 }; }
    apply(state);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
