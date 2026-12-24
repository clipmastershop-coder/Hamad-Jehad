// Shared behaviour. Every part is optional: it does nothing when its markup is absent.
{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]

  // <p data-until="2027-01-18"> disappears on that date (holiday notices)
  $$('[data-until]').forEach((e) => { if (Date.now() >= Date.parse(e.dataset.until + 'T00:00')) e.remove() })

  // <div class="bar"> on phones, once the element with id="cta" has scrolled away
  const bar = $('.bar'), cta = $('#cta')
  if (bar && cta) {
    const toggle = () => bar.classList.toggle('on', cta.getBoundingClientRect().bottom < 60)
    addEventListener('scroll', toggle, { passive: true }); toggle()
  }

  const menu = $('.menu')
  if (menu) {
    document.addEventListener('click', (e) => { if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false })
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false })
  }

  // Add data-soft to what should ease in once when it is reached
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    $$('[data-soft]').forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('soft'); io.observe(e) } })
  }

  // <div class="shots"><button type="button"><img></button>…</div> opens larger in <dialog class="zoom"><button type="button">Close</button></dialog>
  const box = $('dialog.zoom')
  if (box) {
    const large = new Image()
    $$('.shots button').forEach((b) => b.addEventListener('click', () => { const i = b.querySelector('img'); large.src = i.src; large.alt = i.alt; box.append(large); box.showModal() }))
    box.addEventListener('click', (e) => { if (e.target !== large) box.close() })
  }
}
