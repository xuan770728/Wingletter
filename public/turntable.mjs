import {bindMotion} from './motion.mjs'

export function bindTurntable(box, callbacks) {
  const rotor = box.querySelector('.rotor')
  const front = rotor.querySelector('.face'), back = rotor.querySelector('.back')
  const prism = front.querySelector('.prism'), violet = front.querySelector('.violet')
  const gems = front.querySelector('.glints')
  function layer(parent, type) {
    const el = parent.ownerDocument.createElement('span')
    el.className = type
    el.setAttribute('aria-hidden', 'true')
    parent.append(el)
    return el
  }
  box.classList.add('wl-turn')
  const viewport = front.querySelector('.float-window')
  const carrier = viewport && layer(viewport, 'wl-carrier')
  if (carrier) carrier.append(front.querySelector('.relief'), prism, violet)
  const petals = front.querySelector('.petals')
  const crown = carrier && petals?.width ? layer(carrier, 'wl-crown') : null
  if (crown) crown.append(petals)
  const aperture = layer(crown || carrier || front, 'wl-aperture')
  aperture.append(gems)
  const recess = layer(front, 'wl-recess')
  const left = layer(recess, 'wl-wall'), right = layer(recess, 'wl-wall')
  const top = layer(recess, 'wl-wall-y'), bottom = layer(recess, 'wl-wall-y')
  const reflection = layer(front.querySelector('.glint'), 'wl-reflection')
  layer(reflection, 'wl-sill')
  const frontShade = layer(front, 'wl-shade'), backShade = layer(back, 'wl-shade')
  // Change only the projection and the relevant face's composing layers.
  // Updating inherited CSS custom properties on every move formerly invalidated
  // the entire frame, including both large canvases and the masked gradient.
  return bindMotion(box, {
    ...callbacks,
    paint(turns, pitch, quiet) {
      const radians = turns * Math.PI, elevation = pitch * Math.PI / 180
      // Resolve the viewing direction in the case's own coordinate system.
      const cp = Math.cos(elevation), cosine = Math.cos(radians) * cp
      const s = Math.sin(radians) * cp, v = Math.sin(elevation)
      const lean = Math.hypot(s, v)
      // Reserve space for the long diagonal when both axes are tilted.
      const fit = 1 / (1 + Math.max(0, Math.abs(cp) + Math.abs(v * Math.sin(radians)) - 1) + .065 * lean * lean)
      box.wlFit = fit
      rotor.style.transform = 'scale3d(' + fit + ',' + fit + ',' + fit + ') rotateX(' + pitch + 'deg) rotateY(' + turns * 180 + 'deg)'
      const shade = quiet ? 0 : .33 * lean * lean
      if (cosine < 0) {
        backShade.style.opacity = shade
        return
      }
      frontShade.style.opacity = shade
      const light = quiet || lean < .00001 ? 0 : s
      const rise = quiet || lean < .00001 ? 0 : v
      const sparkle = quiet ? 0 : Math.min(1, lean * 2.6)
      const shift = Math.max(0, Math.min(1, .5 + light * 1.2 + rise * 1.4))
      const flare = .05 + .95 * sparkle
      prism.style.opacity = flare * (1 - shift)
      violet.style.opacity = flare * shift
      // The specimen projects forward of the paper. A distant window
      // reflected in the glazing crosses in the opposite direction.
      if (carrier) carrier.style.transform = 'translate3d(' + light * 2.1 + '%,' + (-rise * 2.1) + '%,0)'
      if (crown) crown.style.transform = 'translate3d(' + light * .68 + '%,' + (-rise * .68) + '%,0)'
      const wall = .18 / Math.max(.18, cosine)
      left.style.transform = 'scaleX(' + Math.max(0, -light * wall) + ')'
      right.style.transform = 'scaleX(' + Math.max(0, light * wall) + ')'
      top.style.transform = 'scaleY(' + Math.max(0, rise * wall) + ')'
      bottom.style.transform = 'scaleY(' + Math.max(0, -rise * wall) + ')'
      reflection.style.transform = 'translate3d(' + (-light * 168) + '%,' + (rise * 141 + light * 3) + '%,0)'
      reflection.style.opacity = .23 + .33 * (light * light + rise * rise)
      gems.light=light
      gems.rise=rise
      if(gems.relight){
        gems.relight(light,rise)
      }else if (!gems.hidden) {
        // Keep the stones registered to the butterfly as the light moves.
        const sweep = light + rise * .76
        const phase = (sweep < 0 ? 50 : -50) + sweep * 166
        if (quiet || Math.abs(phase) > 62 || !sweep) {
          aperture.style.opacity = 0
        } else {
          const x = phase * 1.30573
          aperture.style.transform = 'translateX(' + x + '%)'
          gems.style.transform = 'translateX(' + (-x) + '%)'
          aperture.style.opacity = Math.min(1, Math.abs(sweep) * 14)
        }
      }
    },
  })
}
