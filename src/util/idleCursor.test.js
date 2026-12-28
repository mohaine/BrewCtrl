import { hideCursorWhenIdle } from './idleCursor'

function move(x, y) {
    document.dispatchEvent(new MouseEvent("mousemove", { screenX: x, screenY: y }))
}

describe('hideCursorWhenIdle', () => {
    let stop
    let idle = () => document.documentElement.classList.contains("cursor-idle")

    beforeEach(() => {
        jest.useFakeTimers()
        stop = hideCursorWhenIdle(5000)
    })
    afterEach(() => {
        stop()
        jest.useRealTimers()
    })

    it('hides the cursor after it has been still', () => {
        expect(idle()).toBe(false)
        jest.advanceTimersByTime(4999)
        expect(idle()).toBe(false)
        jest.advanceTimersByTime(1)
        expect(idle()).toBe(true)
    })

    it('shows it again when the mouse moves', () => {
        jest.advanceTimersByTime(5000)
        move(10, 10)
        expect(idle()).toBe(false)
        jest.advanceTimersByTime(5000)
        expect(idle()).toBe(true)
    })

    it('ignores a mousemove that did not change position', () => {
        move(10, 10)
        jest.advanceTimersByTime(5000)
        move(10, 10)
        expect(idle()).toBe(true)
    })

    it('shows it again on a click', () => {
        jest.advanceTimersByTime(5000)
        document.dispatchEvent(new MouseEvent("mousedown"))
        expect(idle()).toBe(false)
    })
})
