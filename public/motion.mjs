// Also inlined into gift.html. One unit of yaw is half a turn. Pitch is in
// degrees. The fixed hit surface does not move with the artwork inside it.
export function bindMotion(box, callbacks, keyboard = box) {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
  const clock = e => e.timeStamp ?? performance.now()
  const reverse = n => Math.abs(Math.round(n)) % 2 === 1
  const maxPitch = 65, pitchTravel = 132
  let angle = 0, pitch = 0, resting = 0, restTilt = 0, goal = 0, goalTilt = 0
  let drag = null, frame = 0, settling = false, hoverRect = null
  let hoverX = 0, hoverY = 0, lastQuiet
  function paint(t, p = 0) {
    if (lastQuiet === quiet.matches && t === angle && p === pitch) return
    lastQuiet = quiet.matches
    angle = t
    pitch = p
    callbacks.paint(t, p, quiet.matches)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    settling = false
  }

  // No animation runs after an inspection drag. Its two exact angles become
  // the new rest pose and are the starting point for subsequent gestures.
  // For an intentional flip a quartic carries the release velocity smoothly
  // into a square-on landing, interruptible from the last displayed frame.
  function settle(target, velocity = 0, targetPitch = 0, vertical = 0) {
    stop()
    goal = target
    goalTilt = targetPitch
    const start = angle, tilt = pitch, span = target - start
    const travel = 180 - Math.abs(tilt)
    const distance = vertical ? travel / 180 : Math.max(Math.abs(span), Math.abs(targetPitch - tilt) / 180)
    function finish() {
      const changed = reverse(resting) !== reverse(target)
      resting = target
      restTilt = targetPitch
      settling = false
      frame = 0
      paint(target, targetPitch)
      box.classList.remove('gripped')
      if (changed) callbacks.face?.(reverse(target))
    }
    if (quiet.matches || distance < .0001) return finish()
    settling = true
    const duration = clamp(105 + 300 * Math.sqrt(distance) - 18 * Math.abs(velocity), 110, 405)
    const slope = vertical ? clamp(Math.abs(velocity) * duration / 1000 / distance, .8, 1.6)
      : span ? clamp(velocity * duration / 1000 / span, 0, 3.8) : 0
    const begin = performance.now()
    function tick(now) {
      if (!box.isConnected || !settling) return
      const t = clamp((now - begin) / duration, 0, 1)
      if (t === 1) return finish()
      const q = 1 - (1 - t) ** 3 * (1 + (3 - slope) * t)
      if (vertical) {
        // The glass and back meet edge-on at 90 degrees. Change to the
        // opposite face there, so the letter opens upright in either direction.
        const degrees = Math.abs(tilt) + travel * q
        const upright = Math.round(start)
        if (degrees < 90) paint(start + (upright - start) * q * travel / (90 - Math.abs(tilt)), vertical * degrees)
        else paint(target, vertical * (degrees - 180))
      } else paint(start + span * q, tilt + (targetPitch - tilt) * q)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  // Invert the displayed plane for picking/dragging a sticker on an angled
  // frame. Cache its axes at contact so no pointermove triggers layout.
  function frontPlane(r) {
    const yaw = angle * Math.PI, tilt = pitch * Math.PI / 180
    const u = Math.sin(yaw), v = Math.cos(yaw), a = Math.sin(tilt), b = Math.cos(tilt)
    let distance = 0, depth = 0
    if (box.classList.contains?.('arranging') && box.parentElement && typeof getComputedStyle === 'function') {
      distance = parseFloat(getComputedStyle(box.parentElement).perspective) || 0
      const spine = box.querySelector('.spine')
      if (spine) depth = parseFloat(getComputedStyle(spine).width) / 2 || 0
    }
    const fit = box.wlFit || 1
    distance /= fit
    const lift = quiet.matches ? 0 : .021
    return (x,y) => {
      const sx = (x - r.left - r.width / 2) / fit, sy = (y - r.top - r.height / 2) / fit
      const t = distance ? (distance * b * v - depth) / Math.max(1, distance * b * v - u * sx + a * v * sy) : 1
      const lx = (sx * t - u * depth) / v
      const ly = (sy * t - a * (u * lx - v * depth)) / b
      // The two last values are the parallax shift of the floating carrier.
      // Pieces attached directly to the backing board do not use that shift.
      return [lx / r.width + .5, ly / r.height + .5, u * b * lift, -a * lift]
    }
  }
  box.onpointerdown = e => {
    if (drag || e.button !== 0 || e.isPrimary === false) return
    const r = box.getBoundingClientRect()
    if (!r.width || !r.height) return
    hoverRect = r
    const canGrab = callbacks.grab && !settling && !reverse(resting) && Math.cos(angle * Math.PI) > .17
    stop()
    const plane = canGrab && frontPlane(r)
    const origin = plane && plane(e.clientX,e.clientY)
    const item = origin && origin[0] >= 0 && origin[0] <= 1 && origin[1] >= 0 && origin[1] <= 1 && callbacks.grab(...origin)
    drag = {
      id: e.pointerId, x: e.clientX, y: e.clientY, width: r.width, height: r.height,
      downX: e.clientX, downY: e.clientY, lastX: e.clientX, lastY: e.clientY,
      base: angle, tilt: pitch, start: Math.round(angle), resume: goal, resumeTilt: goalTilt,
      item, plane, origin, vx: 0, vy: 0, time: clock(e), moved: false, next: angle, nextTilt: pitch,
    }
    try { box.setPointerCapture(e.pointerId) } catch {
      if (typeof window !== 'undefined') {
        drag.fallback = event => {
          if (event.target === box) return
          if (event.type === 'pointermove') box.onpointermove(event)
          else release(event)
        }
        for (const type of ['pointermove','pointerup','pointercancel']) window.addEventListener(type, drag.fallback)
      }
    }
    box.classList.add('gripped')
    if (typeof window !== 'undefined') window.addEventListener('blur', release)
    if (!item) callbacks.ready?.()
  }

  function sample(d, e) {
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && dx*dx + dy*dy < 16) return
    d.moved = true
    const length = d.width * .64
    const now = clock(e), dt = now - d.time
    const mx = e.clientX - d.lastX, my = e.clientY - d.lastY
    if ((mx || my) && dt > 0) {
      const gain = 1 - Math.exp(-dt / 14)
      function speed(delta, old) {
        const v = clamp(delta * 1000 / dt, -6, 6)
        if (dt > 85 || v * old < 0) old = 0
        return old + (v - old) * gain
      }
      d.vx = speed(mx / length, d.vx)
      d.vy = speed(-my / d.height, d.vy)
      d.time = now
      d.lastX = e.clientX
      d.lastY = e.clientY
    }
    const raw = d.base + dx / length
    d.next = clamp(raw, d.start - 1, d.start + 1)
    if (d.next !== raw) d.x += (raw - d.next) * length
    const tilt = d.tilt - dy / d.height * pitchTravel
    // Allow a catch even in the last few degrees of a vertical flip.
    const limit = Math.max(maxPitch, Math.abs(d.nextTilt))
    d.nextTilt = clamp(tilt, -limit, limit)
    if (tilt !== d.nextTilt) d.y -= (tilt - d.nextTilt) * d.height / pitchTravel
  }
  function moveItem(d,e) {
    if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return
    if (e.clientX === d.lastX && e.clientY === d.lastY) return
    d.lastX = e.clientX
    d.lastY = e.clientY
    const [x,y] = d.plane(e.clientX,e.clientY)
    callbacks.move(d.item, x - d.origin[0], y - d.origin[1])
  }
  box.onpointermove = e => {
    const d = drag
    if (!d) {
      if (e.pointerType !== 'mouse' || quiet.matches || e.buttons || settling) return
      if (restTilt || resting !== Math.round(resting)) return
      if (!Number.isFinite(e.offsetX) || !Number.isFinite(e.offsetY)) return
      hoverX = e.offsetX
      hoverY = e.offsetY
      if (frame) return
      const r = hoverRect ??= box.getBoundingClientRect()
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!box.isConnected || drag || settling) return
        if (r.width && r.height) paint(resting + (hoverX / r.width - .5) * .09, (.5 - hoverY / r.height) * 7)
      })
      return
    }
    if (d.id !== e.pointerId) return
    if (d.item) return moveItem(d,e)
    sample(d, e)
    if (d.moved && !frame) frame = requestAnimationFrame(() => {
      frame = 0
      if (drag === d && box.isConnected) paint(d.next, d.nextTilt)
    })
  }
  function release(e) {
    const d = drag
    if (!d || (e.pointerId !== undefined && d.id !== e.pointerId)) return
    drag = null
    if (d.fallback) for (const type of ['pointermove','pointerup','pointercancel']) window.removeEventListener(type, d.fallback)
    if (typeof window !== 'undefined') window.removeEventListener('blur', release)
    try { box.releasePointerCapture?.(d.id) } catch {}
    stop()
    const up = e.type === 'pointerup'
    if (d.item) {
      if (up) moveItem(d,e)
      callbacks.release(!up)
      box.classList.remove('gripped')
      if (angle !== resting || pitch !== restTilt) settle(resting, 0, restTilt)
      return
    }
    if (up) sample(d, e)
    if (!up || !d.moved) return settle(d.resume, 0, d.resumeTilt)
    // Consume the final sample even when a flick outruns the display.
    paint(d.next, d.nextTilt)
    const age = clock(e) - d.time
    const decay = clamp((95 - age) / 60, 0, 1)
    const vx = d.vx * decay, vy = d.vy * decay
    const dx = (e.clientX - d.downX) / d.width, dy = (d.downY - e.clientY) / d.height
    const wide = Math.abs(dx), tall = Math.abs(dy)
    if (tall > .35 && tall > 3 * wide && Math.abs(vy) > 1.5 &&
        vy * dy > 0 && pitch * dy > 0 && Math.abs(angle - d.start) < .11 && Math.abs(d.tilt) < 35) {
      const dir = Math.sign(dy)
      return settle(d.start + dir, vy * pitchTravel / 180, 0, dir)
    }
    if (wide > 1.25 * tall && wide > .11 && age < 115) {
      const projected = angle + clamp(vx * .135, -.34, .34)
      const target = clamp(Math.sign(projected) * Math.round(Math.abs(projected)), d.start - 1, d.start + 1)
      const flick = Math.abs(vx) > 1.12 && vx * dx > 0
      if (target !== d.start && (flick || (wide >= .28 && Math.round(angle) !== d.start))) {
        return settle(target, vx)
      }
    }
    settle(angle, 0, clamp(pitch, -maxPitch, maxPitch))
  }
  box.onpointerup = box.onpointercancel = box.onlostpointercapture = release
  box.onpointerleave = () => {
    hoverRect = null
    if (!drag && !settling) settle(resting, 0, restTilt)
  }
  function straighten() {
    if (drag) release({type:'pointercancel'})
    settle(Math.round(angle) || 0)
  }
  keyboard.onkeydown = e => {
    if (e.repeat || e.metaKey || e.altKey || e.ctrlKey) return
    if (e.key === 'Escape' && drag) {
      e.preventDefault()
      return release({type:'pointercancel'})
    }
    if (drag) return
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    const tilt = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
    if (!dir && !tilt && e.key !== 'Home') return
    e.preventDefault()
    if (e.key === 'Home') return straighten()
    callbacks.ready?.()
    if (dir) settle(Math.round(angle) + dir)
    else settle(goal, 0, clamp(goalTilt + 12 * tilt, -maxPitch, maxPitch))
  }
  paint(0)
  return {
    reset() {
      if (drag) release({type:'pointercancel'})
      settle(Math.round(angle / 2) * 2)
    },
    flip(){
      if (drag) release({type:'pointercancel'})
      callbacks.ready?.()
      const from = Math.round(resting)
      settle(from + (reverse(from) ? -1 : 1))
    },
    straighten,
    isBack: () => reverse(resting),
  }
}
