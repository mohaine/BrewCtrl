// Where the controller's address is remembered when the UI is pointed at one
// other than the server it was loaded from.
const SERVER_KEY = "brewctrl.server"

// Turns what a person types ("brewctrl.local", "192.168.1.20:8080",
// "http://brewctrl.local/") into the controller's base URL, without a trailing
// slash. Returns undefined when it is not an address.
export function normalizeServerAddress(address) {
    let text = (address || "").trim()
    if (!text) {
        return undefined
    }
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
        text = "http://" + text
    }
    try {
        let url = new URL(text)
        if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.host) {
            return undefined
        }
        return url.protocol + "//" + url.host
    } catch (e) {
        return undefined
    }
}

// The address the user chose, or undefined when the UI talks to the server it
// was loaded from.
export function getServerAddress() {
    try {
        return normalizeServerAddress(window.localStorage.getItem(SERVER_KEY))
    } catch (e) {
        // Storage can be turned off; fall back to the default.
        return undefined
    }
}

// Remembers the controller to talk to and reloads, so every request and the
// WebSocket start over against it. An empty address goes back to the default.
// Returns false, changing nothing, when the address is not valid.
export function setServerAddress(address) {
    let baseUrl = normalizeServerAddress(address)
    if (!baseUrl && (address || "").trim()) {
        return false
    }
    try {
        if (baseUrl) {
            window.localStorage.setItem(SERVER_KEY, baseUrl)
        } else {
            window.localStorage.removeItem(SERVER_KEY)
        }
    } catch (e) {
        return false
    }
    window.location.reload()
    return true
}

// The server used when none has been chosen: the one that served this page,
// or the mock server's usual port while developing.
function defaultServerAddress() {
    let development = !process.env.NODE_ENV || process.env.NODE_ENV === 'development';
    if (development) {
        return "http://localhost:2739"
    }
    return document.location.protocol + "//" + document.location.host
}

export function wsUrlFor(baseUrl) {
    return baseUrl.replace(/^http/i, "ws") + "/ws"
}

function getConfig() {
    let development = !process.env.NODE_ENV || process.env.NODE_ENV === 'development';
    let chosen = getServerAddress()
    let baseUrl = chosen || defaultServerAddress()

    return {
        // The tag the build was made from, e.g. 2026-12-18-f24ab641.
        version: process.env.REACT_APP_VERSION,
        buildTime: process.env.REACT_APP_BUILD_TIME,
        versionHash: process.env.REACT_APP_VERSION_HASH,
        baseUrl,
        wsUrl: wsUrlFor(baseUrl),
        // True when the user picked the controller rather than taking the default.
        serverChosen: !!chosen,
        defaultBaseUrl: defaultServerAddress(),
        logState: development
    }
}

export const config = getConfig()
