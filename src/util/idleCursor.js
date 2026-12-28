// Hides the mouse cursor once it has sat still for a while, so it does not sit
// on top of the readings on a wall or kiosk display. Any movement, click or
// wheel turn brings it back.

const IDLE_CLASS = "cursor-idle"

export function hideCursorWhenIdle(idleMs = 5000, doc = document) {
    let root = doc.documentElement
    let timer
    let lastX
    let lastY

    function wake() {
        root.classList.remove(IDLE_CLASS)
        clearTimeout(timer)
        timer = setTimeout(() => root.classList.add(IDLE_CLASS), idleMs)
    }

    // Browsers also send a mousemove when the page changes under a still
    // cursor, which the live readings do constantly; only real movement counts.
    function onMove(e) {
        if (e.screenX === lastX && e.screenY === lastY) {
            return
        }
        lastX = e.screenX
        lastY = e.screenY
        wake()
    }

    doc.addEventListener("mousemove", onMove, { passive: true })
    doc.addEventListener("mousedown", wake, { passive: true })
    doc.addEventListener("wheel", wake, { passive: true })
    wake()

    return function stop() {
        clearTimeout(timer)
        root.classList.remove(IDLE_CLASS)
        doc.removeEventListener("mousemove", onMove)
        doc.removeEventListener("mousedown", wake)
        doc.removeEventListener("wheel", wake)
    }
}
