import { normalizeServerAddress, wsUrlFor } from './config'

describe('normalizeServerAddress', () => {
    it('adds http to a bare host', () => {
        expect(normalizeServerAddress('brewctrl.local')).toBe('http://brewctrl.local')
        expect(normalizeServerAddress(' 192.168.1.20:8080 ')).toBe('http://192.168.1.20:8080')
    })
    it('keeps the scheme and drops the path', () => {
        expect(normalizeServerAddress('https://brew.example/brewctrl/brew')).toBe('https://brew.example')
        expect(normalizeServerAddress('HTTP://Brewctrl.local/')).toBe('http://brewctrl.local')
    })
    it('rejects what is not an address', () => {
        expect(normalizeServerAddress('')).toBeUndefined()
        expect(normalizeServerAddress(undefined)).toBeUndefined()
        expect(normalizeServerAddress('ftp://brewctrl.local')).toBeUndefined()
        expect(normalizeServerAddress('not an address')).toBeUndefined()
    })
})

describe('wsUrlFor', () => {
    it('matches the security of the base URL', () => {
        expect(wsUrlFor('http://brewctrl.local')).toBe('ws://brewctrl.local/ws')
        expect(wsUrlFor('https://brew.example:8443')).toBe('wss://brew.example:8443/ws')
    })
})
