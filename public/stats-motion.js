// Animate each shared symbol once for both rows of the study.
const receiver = document.querySelector('#receiver')
const signal = document.querySelector('#signal')
const belt = document.querySelector('#packages')
const parcels = [...belt.children]
const { dx, dy } = belt.dataset
const typing = ['2-3', '1-7', '2-5', '1-3', '3-7', '4-3', '2-9']
  .map(id => document.querySelector('[data-key="' + id + '"]'))
const button = document.querySelector('#motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const people = document.querySelectorAll('[data-person]')
const cards = document.querySelectorAll('[data-card]')
const beacons = document.querySelectorAll('[data-ping]')
const growth = document.querySelector('#growth-arrow')
const branches = [0, 1, 2].map(i => document.querySelector('#branch' + i))
const profiles = [0, 1, 2].map(i => document.querySelector('#token' + i))
const downloadKey = document.querySelector('#download-key')
const glyph = document.querySelector('#download-glyph')
const shortcuts = document.querySelectorAll('[data-shortcut]')
const boat = document.querySelector('#cargo-boat')
let paused = reduced.matches
let visible = false
let elapsed = 0
let frame, previous, activeKey

function animate(now) {
  elapsed += Math.min((now - previous) / 1000, 1 / 30)
  previous = now
  const phase = elapsed * Math.PI / 3
  const swell = phase * 1.5
  boat.setAttribute('transform', 'translate(0 ' + 3 * Math.sin(swell) + ') rotate(' + 2 * Math.cos(swell) + ' 120 152)')
  // Hold Command slightly longer than the letter in each chord.
  shortcuts.forEach((key, i) => {
    const t = elapsed % 3.6 - Math.floor(i / 2) * 1.5 - .25
    const delay = (i % 2) * .14
    const press = Math.max(0, Math.min(1, (t - delay) / .14, (.92 - delay - t) / .18))
    const depth = press * press * (3 - 2 * press)
    key.setAttribute('transform', 'translate(0 ' + 9 * depth + ')')
  })
  const pulse = Math.sin(phase) ** 2
  growth.setAttribute('transform', 'translate(' + 7 * pulse + ' ' + (-7 * pulse) + ')')
  branches.forEach((branch, i) => {
    const lift = Math.max(0, Math.sin(phase * 2 - i * .75)) ** 3
    branch.setAttribute('transform', 'translate(0 ' + (6 - 9 * lift) + ')')
    profiles[i].setAttribute('transform', 'translate(0 ' + (-6 * lift) + ')')
  })
  const click = pulse ** 16
  glyph.setAttribute('transform', 'translate(' + 6 * (1 - pulse ** 4) + ' ' + (-4 * (1 - pulse ** 4)) + ')')
  downloadKey.setAttribute('transform', 'translate(0 ' + 6 * click + ')')
  for (const person of people) {
    const lift = Math.max(0, Math.sin(phase * 1.5 - person.dataset.person * .6)) ** 4
    person.setAttribute('transform', 'translate(0 ' + (-7 * lift) + ')')
  }
  for (const card of cards) {
    const lift = Math.max(0, Math.sin(phase - card.dataset.card * 1.25)) ** 6
    card.setAttribute('transform', 'translate(0 ' + (-11 * lift) + ')')
  }
  beacons.forEach((beacon, i) => {
    const progress = (elapsed / 2 + i / 4) % 1
    beacon.setAttribute('r', 7 + progress * 21)
    beacon.setAttribute('opacity', .65 * (1 - progress))
  })
  receiver.setAttribute('transform', 'rotate(' + (9 * Math.sin(phase)) + ' 120 125)')
  signal.setAttribute('opacity', Math.pow(Math.sin(phase), 8))

  // Move along the projected roller axis, fading only at the two ends.
  for (const parcel of parcels) {
    const start = Number(parcel.dataset.start)
    const width = Number(parcel.dataset.width)
    const x = (start + 12 + elapsed * 22) % 132 - 12
    const distance = x - start
    parcel.setAttribute('transform', 'translate(' + distance * dx + ' ' + distance * dy + ')')
    parcel.setAttribute('opacity', Math.max(0, Math.min(1, (x + 12) / 23, (162 - width - x) / 23)))
  }

  const beat = (elapsed % 3.8) / 0.38
  const key = typing[Math.floor(beat)]
  if (key !== activeKey) {
    activeKey?.classList.remove('pressed')
    activeKey?.removeAttribute('transform')
    activeKey = key
  }
  if (key) {
    const depth = Math.sin(Math.PI * (beat % 1)) ** 2
    key.classList.toggle('pressed', depth > 0.08)
    key.setAttribute('transform', 'translate(0 ' + 5 * depth + ')')
  }
  frame = requestAnimationFrame(animate)
}

function sync() {
  cancelAnimationFrame(frame)
  button.textContent = paused ? 'Play' : 'Pause'
  if (!paused && visible && !document.hidden) {
    previous = performance.now()
    frame = requestAnimationFrame(animate)
  }
}
button.onclick = () => { paused = !paused; sync() }
reduced.onchange = () => { paused = reduced.matches; sync() }
document.addEventListener('visibilitychange', sync)
new IntersectionObserver(entries => {
  visible = entries.at(-1).isIntersecting
  sync()
}).observe(document.querySelector('main'))
sync()
