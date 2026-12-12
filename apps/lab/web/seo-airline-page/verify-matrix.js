async (page) => {
  const browser = page.context().browser();
  const base='F:/Goteav/hub/apps/lab/web/';
  const versions=['seo-airline-page/v2-fact-sheet','seo-airline-page/v3-route-board'];
  const suffix='';
  const report=[];
  for (const v of versions) for (const w of [390,768,1440]) for (const lang of ['ar','en']) for (const theme of ['light','dark']) {
    const ctx = await browser.newContext({viewport:{width:w,height:w===390?844:w===768?1024:900}});
    await ctx.routeWebSocket(/.*/, () => {});
    const p = await ctx.newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,150))});
    const name=`${w}-${lang==='ar'?'rtl':'ltr'}-${theme}${suffix?'-'+suffix.replace(/[^a-z0-9]/gi,'_'):''}`;
    try {
    await p.goto(`http://127.0.0.1:7320/lab/frame-web.html#/${v}?lang=${lang}&theme=${theme}`);
    await p.waitForSelector('h1',{state:'attached',timeout:45000});
    await p.waitForTimeout(1500);
    const h = await p.evaluate(()=>document.documentElement.scrollHeight);
    for (let y=0;y<h;y+=350){await p.evaluate(yy=>window.scrollTo(0,yy),y);await p.waitForTimeout(50);}
    await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(500);
    await p.screenshot({path:`${base}${v}/shots/${name}.png`,fullPage:true});
    const m = await p.evaluate(()=>{
      const vw=document.documentElement.clientWidth;
      const small=[...document.querySelectorAll('a,button,select,input,summary')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&cs.visibility!=='hidden'&&!e.closest('.sr-only')&&!e.classList.contains('sr-only')&&r.height<43.5}).map(e=>(e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,20)+':'+Math.round(e.getBoundingClientRect().height));
      const lum=c=>{const [r,g,b]=c.map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
      const parse=s=>{const m=s.match(/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/);if(!m)return null;if(m[2]){const a=m[2].split(/[ /]+/).map(Number);return [a[0]*255,a[1]*255,a[2]*255,a[3]??1]}const a=m[1].split(/[ ,\/]+/).map(Number);return [a[0],a[1],a[2],a[3]??1]};
      const bgOf=el=>{let e=el;while(e){const c=parse(getComputedStyle(e).backgroundColor);if(c&&c[3]>0.5)return c;e=e.parentElement}return [255,255,255,1]};
      const low=[];
      for(const el of document.querySelectorAll('h1,h2,h3,p,span,a,button,dt,dd,li,label,summary,td,th,div')){
        if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
        const r=el.getBoundingClientRect(); if(!r.width||getComputedStyle(el).visibility==='hidden')continue;
        const fg=parse(getComputedStyle(el).color); const bg=bgOf(el); if(!fg)continue;
        if(Math.abs(bg[0]-45)<3&&Math.abs(bg[1]-178)<3)continue; /* teal button: owner-accepted 2.57:1 */ const L1=lum(fg),L2=lum(bg);const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
        const fs=parseFloat(getComputedStyle(el).fontSize);const bold=parseInt(getComputedStyle(el).fontWeight)>=700;
        const need=(fs>=24||(fs>=18.66&&bold))?3:4.5;
        if(cr<need)low.push(el.textContent.trim().slice(0,24)+' '+cr.toFixed(2));
      }
      const shadows=[...document.querySelectorAll('.gv-seo *')].filter(e=>getComputedStyle(e).boxShadow!=='none').length;
      const clipped=[...document.querySelectorAll('main *, header *')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).position==='fixed')return false;if(r.right<=vw+1&&r.left>=-1)return false;let a=e.parentElement;while(a&&a!==document.body){const o=getComputedStyle(a).overflowX;if(o==='auto'||o==='scroll')return false;a=a.parentElement}return !e.closest('.sr-only')}).map(e=>e.tagName+'.'+String(e.className).slice(0,30));
      return {over:document.documentElement.scrollWidth>vw||clipped.length>0,clipped:clipped.slice(0,3),small:small.slice(0,6),low:[...new Set(low)].slice(0,6),shadows};
    });
    report.push({v:v.split('/')[1],name,errs,...m});
    } catch(e){report.push({v,name,fail:String(e).slice(0,120),errs:[]})}
    await ctx.close();
  }
  const bad=report.filter(r=>r.fail||r.over||(r.small&&r.small.length)||(r.low&&r.low.length)||r.errs.length||r.shadows).map(r=>JSON.stringify(r)).slice(0,8);return bad.concat(['total '+report.length+', problem modes '+report.filter(r=>r.fail||r.over||(r.small&&r.small.length)||(r.low&&r.low.length)||r.errs.length||r.shadows).length]);
}
