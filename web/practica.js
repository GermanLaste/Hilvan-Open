// Solo en la web, al entrar desde uno de los tutoriales.
;(() => {
  const name = document.documentElement.dataset.practica || new URLSearchParams(location.search).get('practica')
  if (name==='buzo') {
    if(location.search)history.replaceState(null,'',location.pathname)
    startHoodie().catch(()=>message('No se pudo iniciar la demo del buzo. Podés abrir la base desde el catálogo.'))
    return
  }
  const lesson = new Map([['campera','jacket'],['camisa','shirt'],['pantalon','pants']]).get(name)
  if (!lesson) return
  const start = document.getElementById('startLesson')
  document.getElementById('homeExtras').open = true
  if (start.disabled || !start.getClientRects().length) return
  document.getElementById('lessonChoice').value = lesson
  start.click()
  history.replaceState(null,'',location.pathname)

  // El boceto se genera en el equipo y pasa por la misma entrada que un PNG.
  async function startHoodie(){
    const id=requestId
    const tags=['Capucha','Raglán','Puño','Banda de cintura']
    const image=new Image()
    image.src=sketchUri({kind:'Buzo',tags,sleeve:'long',pouch:true},'#377769')
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=800
    canvas.getContext('2d').drawImage(image,0,0,800,800)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve))
    if(!blob||id!==requestId||currentPhoto||params||!photoAvailable())return
    await loadPhoto(blob)
    if(requestId!==id+1||!currentPhoto||params||$('dialog').hidden)return
    $('answer').value=JSON.stringify({prenda:'Buzo',visible:true,manga:'larga',espalda:null,
      detalles:[...tags,'Bolsillo canguro'],proporcion:.83,
      rasgos:'Demo con lectura simulada · Capucha y bolsillo canguro.',
      dudas:'La espalda no se ve.'})
    $('answer').oninput()
  }
})()
