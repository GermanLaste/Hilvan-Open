const {chromium}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

async function main(){
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const summary=await page.evaluate(()=>{
   const check=(ok,message)=>{if(!ok)throw Error(message)};
   const base=catalogEntries.find(e=>e.name==='Camisa de vestir');
   check(openPattern(presetSource(base)),'Camisa');
   const index=seamFit.options().findIndex(p=>p.title==='Boca de manga y puño');
   const {part,start}=seamFit.options()[index].B[0];
   const snap=()=>JSON.stringify([saveState(),vectorExport(scene),before.length]);
   opFor(part.name,['cut',start,.7,0]);opFor(part.name,['cut',start,20/(lengthOf(part.nodes,start)*mm*.7),0]);draw();
   const prior=snap();
   openReview();$('seamFit').open=true;$('seamChoice').value=String(index);
   $('seamGrow').click();
   check($('seamApply').disabled&&snap()===prior,'Marca anterior sin política');
   const [a,b]=$('seamPolicies').querySelectorAll('select');
   a.value='fractionEnd';b.value='start';$('seamGrow').click();
   check(!$('seamApply').disabled,'Políticas · '+$('seamResult').textContent);
   const expired=$('seamApply').onclick;
   a.value='end';expired();check(snap()===prior,'Propuesta de política vencida');
   a.value='fractionEnd';
   const fixed=[...$('seamLocked').options].find(o=>o.value===part.name);
   fixed.selected=true;$('seamGrow').click();check($('seamApply').disabled&&snap()===prior,'Pieza fija');
   fixed.selected=false;$('seamGrow').click();$('seamApply').click();
   check(before.length===1&&snap()!==prior,'Aplicación única');
   revert(false);check(snap()===prior,'Deshacer');
   $('reviewDialog').close();
   let families=0,valid=0,held=0,ties=0,closed=0;
   for(const label of [teeTarget,'Buzo','Camisa','Pantalón','Campera']){
    const profiles=photoCatalog(label).filter(p=>p.silhouette);
    if(!profiles.length)throw Error('Familia '+label);
    const reference=profiles[0],q={family:reference.family,visual:true,tags:[],ratio:reference.silhouette.ratio,
     widths:reference.silhouette.widths,sleeve:reference.sleeve,observedSleeve:reference.sleeve};
    const report=compareFinishedPlans(profiles,q,'seams',catalogProposal);
    check(report.rows.size===profiles.length&&snap()===prior,'Comparación sin escritura');
    valid+=[...report.rows.values()].filter(row=>row.order<1).length;
    if(report.first){
     const duplicate={...report.first};
     const tie=compareFinishedPlans([report.first,duplicate],q,'seams',catalogProposal);
     check(tie.tie,'Empate de la banda');ties++;
     const chosen=report.first;
     if(chosen.base){
      const row=report.rows.get(chosen);
      confirmProject();check(applyGarment({source:presetSource(chosen.base),changes:row.tuning,finishedEdits:row.edits,query:q}),'Base elegida');
      const state=copy(saveState()),vector=vectorExport(scene);
      revert(false);check(snap()===prior,'Deshacer recupera la base previa');
      confirmProject();check(openPattern(state.source,state.layer,state)&&vectorExport(scene)===vector,'Reapertura');
      const saved=JSON.parse(prior)[0];
      confirmProject();check(openPattern(saved.source,saved.layer,saved),'Recuperar edición previa');
      check(snap()===prior,'Recuperación intacta');closed++
     }
    }
    for(const mode of [{worn:true},{uncertain:true}]){
     check(!compareFinishedPlans(profiles,{...q,...mode},'seams',catalogProposal).first,'Pose dudosa');held++
    }
    families++
   }
   const track=photoCatalog('Campera').find(p=>p.name===trackName);
   const shape=track.silhouette;
   const q={family:'CAMPERAS',visual:true,tags:[],ratio:shape.ratio,widths:shape.widths,observedSleeve:'long'};
   originals=[{name:'Campera guardada.dxf',text:presetSource(track.base).text}];
   const reference=savedPhotoEntries('CAMPERAS')[0];
   const fake=layoutPreset(()=>[band('Delantero',320,510),band('Espalda',320,510),band('Manga',150,365)]);
   const shapes=fake.map(p=>({label:p.label,nodes:p.nodes.map(n=>({p:[n.p[0],-n.p[1]]}))}));
   const synthetic={...track,key:'externa',base:null,saved:{name:'muestra.ads',text:'HilvanADS1\n'+JSON.stringify({
    version:'7.8',sizes:1,shapes})}};
   const compared=compareFinishedPlans([track,reference,synthetic],q,'sleeve',catalogProposal);
   check(compared.rows.size===3&&compared.rows.get(track).order<1&&compared.rows.get(synthetic).order>=1,'Tres orígenes');
   check(snap()===prior,'El filtro modificó la edición');
   const evidence=visualQuery('Buzo',{rasgos:'Cuello alto y capucha',detalles:['Cuello alto']});
   check(evidence.tags.includes('Capucha')&&evidence.evidence.some(t=>t.name==='Capucha'&&t.origin==='descripción'),'Capucha de reserva');
   return {families,valid,held,ties,closed}
  });
  assert.equal(summary.families,5);assert.equal(summary.held,10);assert(summary.valid>0&&summary.closed>0);
  const chat=await page.evaluate(()=>{
   const assert=(ok,text)=>{if(!ok)throw Error(text)};
   const picture='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jK9sAAAAASUVORK5CYII=';
   displayPhoto(picture);$('garment').value='Buzo';$('garment').onchange();
   $('dialog').hidden=false;$('answer').value='';
   $('prompt').value=garmentPrompt('Buzo','',false);
   const draft=$('photoDraft'),fetch=$('photoFetch');
   const request=()=>{draft.dispatchEvent(new Event('hilvan-start'));draft.dispatchEvent(new Event('hilvan-request'));return draft.dataset.ticket};
   const reply={prenda:'Buzo',visible:true,manga:'larga',proporcion:.82,silueta:[97,100,100],
    rasgos:'Cuello alto y capucha',detalles:['Cuello alto']};
   const receive=ticket=>{
    fetch.dataset.answer=JSON.stringify(reply);fetch.dataset.ticket=ticket;
    fetch.dispatchEvent(new Event('hilvan-json'))
   };
   const old=request(),current=request();
   assert(old&&current&&old!==current,'Referencias de las consultas');
   receive(old);assert(!$('answer').value,'Consulta ajena');
   receive(current);assert($('answer').value,'Consulta vigente · '+$('photoChatStatus').textContent);
   $('answer').value='';receive(current);assert(!$('answer').value,'Respuesta repetida');
   const replaced=request();displayPhoto(picture+'#segunda');receive(replaced);assert(!$('answer').value,'Foto reemplazada');
   const altered=request();$('garmentDetail').dispatchEvent(new Event('input'));receive(altered);
   assert(!$('answer').value,'Pista reemplazada');
   return 4
  });
  assert.equal(chat,4);assert.deepEqual(errors,[]);
  console.log('OK',browser.version(),summary,'· políticas, piezas fijas, reapertura, orígenes y vigencia de consulta');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
