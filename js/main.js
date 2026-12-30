// Shared behaviour. Without this file, or with reduced motion, all content is simply visible.
const $ = (selector, scope = document) => scope.querySelector(selector)
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)]
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

// Light or dark: the button remembers the visitor's choice; until then the page is dark.
const themeButton = $('.theme')
const paint = (theme) => {
  root.dataset.theme = theme
  themeButton.setAttribute('aria-pressed', theme === 'dark')
  if (window.refreshParticleColors) window.refreshParticleColors()
}
paint(root.dataset.theme)
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  paint(theme)
  try { localStorage.setItem('portfolio-theme', theme) } catch {}
})

// Small screens: the menu closes on a link, on Escape and on a tap outside.
const menuButton = $('.menu')
const links = $('.links')
const setMenu = (open) => {
  links.classList.toggle('open', open)
  menuButton.setAttribute('aria-expanded', open)
}
menuButton.addEventListener('click', () => setMenu(!links.classList.contains('open')))
document.addEventListener('click', (event) => {
  if (event.target.closest('.links a') || !event.target.closest('.top')) setMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menuButton.focus() }
})

// Blocks appear as they scroll into view, one after another.
const revealed = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach(({ target }, order) => {
    target.style.setProperty('--d', order * 90 + 'ms')
    target.classList.add('in')
    target.dispatchEvent(new Event('reveal'))
    revealed.unobserve(target)
  })
}, { threshold: 0.1 })

// The menu marks the section in the middle of the screen.
const reading = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    $$('.links a').forEach((link) => {
      if (link.hash === '#' + target.id) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  })
}, { rootMargin: '-45% 0px -50%' })
$$('main > section[id]').forEach((section) => reading.observe(section))

// The line at the top shows how far down the page you are; the up button appears after the first screen.
const onScroll = () => {
  const room = root.scrollHeight - innerHeight
  $('.progress').style.transform = `scaleX(${room > 0 ? Math.min(1, scrollY / room) : 0})`
  $('.top').classList.toggle('scrolled', scrollY > 40)
  $('.to-top').classList.toggle('show', scrollY > 500)
}
addEventListener('scroll', onScroll, { passive: true })
addEventListener('resize', onScroll)
onScroll()

// The form writes an email in the visitor's own mail app; nothing is sent from the page itself.
$('.form').addEventListener('submit', (event) => {
  event.preventDefault()
  const { subject, ...rest } = Object.fromEntries(new FormData(event.target))
  const body = [rest.message, '', rest.name, rest.email].filter((line) => line !== undefined).join('\n')
  location.href = `mailto:ajitkumarkurmi1999@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

// Role under the name, typed out letter by letter.
const words = ['.NET Software Engineer', 'ASP.NET Core Developer', 'Azure Functions & Service Bus Dev', 'Microservices Builder', 'REST API Architect']
const typed = $('#typed')
if (!calm) {
  let word = 0
  let length = words[0].length
  let removing = true
  const type = () => {
    length += removing ? -1 : 1
    typed.textContent = words[word].slice(0, length)
    let wait = removing ? 40 : 85
    if (removing && length === 0) { removing = false; word = (word + 1) % words.length; wait = 350 }
    else if (!removing && length === words[word].length) { removing = true; wait = 1800 }
    setTimeout(type, wait)
  }
  setTimeout(type, 2200)
}

// Numbers count up when they appear. The page already holds the final number.
$$('[data-count]').forEach((number) => {
  const end = Number(number.dataset.count)
  const suffix = number.textContent.replace(/\d/g, '')
  if (calm) return
  number.closest('.reveal').addEventListener('reveal', () => {
    const began = performance.now()
    const step = (now) => {
      const part = Math.min(1, Math.max(0, now - began) / 1200)
      number.textContent = Math.round(end * (1 - (1 - part) ** 3)) + suffix
      if (part < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, { once: true })
})

$$('.reveal').forEach((block) => revealed.observe(block))

// Project cards lean towards the mouse.
if (matchMedia('(hover: hover)').matches && !calm) {
  $$('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`
    })
    card.addEventListener('pointerleave', () => { card.style.transform = '' })
  })
}

// A soft glow follows the mouse.
if (matchMedia('(hover: hover)').matches && !calm) {
  const glow = $('.cursor-glow')
  addEventListener('pointermove', (event) => {
    glow.style.transform = `translate(${event.clientX - 200}px, ${event.clientY - 200}px)`
    glow.style.opacity = 1
  }, { passive: true })
}

$('#year').textContent = new Date().getFullYear()
