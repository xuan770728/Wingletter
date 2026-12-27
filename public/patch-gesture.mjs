// Distances and centroids are in CSS pixels, independent of the canvas DPR.
export function bindPatchGestures(canvas, callbacks) {
  const view = canvas.ownerDocument?.defaultView ?? globalThis.window
  const points = new Map()
  const off = []
  let mode = 'idle'

  // The stage is fixed for a gesture. Reading its bounds for each move
  // would force a style/layout flush just after the selection ring changed.
  let bounds
  function invalidate(){bounds=null}
  function local(e) {
    const rect = bounds ??= canvas.getBoundingClientRect()
    return {x:e.clientX - rect.left, y:e.clientY - rect.top}
  }

  function center() {
    const [a,b] = points.values()
    return {
      x:(a.x + b.x) / 2, y:(a.y + b.y) / 2,
      span:Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    }
  }

  function down(e) {
    if (e.button !== 0 || points.has(e.pointerId)) return
    e.preventDefault()
    if(!points.size)invalidate()
    const point = local(e)
    points.set(e.pointerId, point)
    // A window-level fallback handles capture failure on a detached canvas.
    try { canvas.setPointerCapture(e.pointerId) } catch {}
    if (mode === 'idle') {
      mode = 'place'
      callbacks.start(point.x, point.y)
    } else if (mode === 'place') {
      mode = 'pinch'
      callbacks.finish(true)
    } else {
      // A third finger must not silently replace either end of the pinch.
      mode = 'wait'
    }
  }

  function move(e) {
    const old = points.get(e.pointerId)
    if (!old || mode === 'wait') return
    const point = local(e)
    if (point.x === old.x && point.y === old.y) return
    const from = mode === 'pinch' && center()
    points.set(e.pointerId, point)
    if (!from) {
      callbacks.move(point.x, point.y)
      return
    }
    const to = center()
    callbacks.zoom(to.span / from.span, from.x, from.y, to.x, to.y)
  }

  function end(e) {
    if (!points.has(e.pointerId)) return
    const placing = mode === 'place'
    const cancelled = e.type !== 'pointerup'
    // Some browsers coalesce the final pixels of a drag into pointerup.
    if (placing && !cancelled && Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) move(e)
    if (!points.delete(e.pointerId)) return
    mode = points.size ? 'wait' : 'idle'
    // Capture is implicitly released on up/cancel. Ignore the subsequent loss.
    if (placing) callbacks.finish(cancelled)
  }

  function abort() {
    const placing = mode === 'place'
    const ids = [...points.keys()]
    points.clear()
    mode = 'idle'
    for (const id of ids) {
      try { canvas.releasePointerCapture(id) } catch {}
    }
    if (placing) callbacks.finish(true)
  }

  function wheel(e) {
    e.preventDefault()
    if (points.size || !e.deltaY) return
    invalidate()
    const {x,y} = local(e)
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? bounds.height : 1
    const factor = Math.exp(Math.max(-.7, Math.min(.7, -e.deltaY * unit * .002)))
    callbacks.zoom(factor, x, y, x, y)
  }

  function on(target, type, handler, options) {
    if (!target) return
    target.addEventListener(type, handler, options)
    off.push(() => target.removeEventListener(type, handler, options))
  }
  on(canvas, 'pointerdown', down, {passive:false})
  on(canvas, 'lostpointercapture', end)
  on(canvas, 'wheel', wheel, {passive:false})
  on(view, 'blur', abort)
  on(view, 'resize', invalidate)
  on(view, 'scroll', invalidate, {passive:true})
  for (const type of ['pointermove','pointerup','pointercancel']) {
    const handler = type === 'pointermove' ? move : end
    on(canvas, type, handler)
    on(view, type, e => {
      if (e.target !== canvas && points.has(e.pointerId)) handler(e)
    })
  }
  return () => {
    for (const detach of off.splice(0)) detach()
    abort()
  }
}
