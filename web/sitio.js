const board = document.querySelector('.board')
const slide = board.querySelector('input')
function compare(value) {
  slide.value = value
  board.style.setProperty('--pos', slide.value + '%')
  slide.setAttribute('aria-valuetext', slide.value + (document.documentElement.lang === 'en' ? '% of garment visible' : '% de la prenda visible'))
}
compare(slide.value)
slide.oninput = () => compare(slide.value)
document.querySelectorAll('[data-value]').forEach(button => {
  button.onclick = () => compare(button.dataset.value)
})
const menu = document.querySelector('#menu')
const toggle = document.querySelector('#toggle')
function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  menu.classList.toggle('open', open)
}
toggle.onclick = () => showMenu(!menu.classList.contains('open'))
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) showMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false)
    toggle.focus()
  }
})
