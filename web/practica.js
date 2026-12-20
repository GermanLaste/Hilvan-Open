// Solo en la web, al entrar desde uno de los tutoriales.
;(() => {
  const name = new URLSearchParams(location.search).get('practica')
  const lesson = new Map([['campera','jacket'],['camisa','shirt'],['pantalon','pants']]).get(name)
  if (!lesson) return
  const start = document.getElementById('startLesson')
  document.getElementById('homeExtras').open = true
  if (start.disabled || !start.getClientRects().length) return
  document.getElementById('lessonChoice').value = lesson
  start.click()
  history.replaceState(null,'',location.pathname)
})()
