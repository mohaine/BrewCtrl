import React, { useState } from 'react'

import { config, setServerAddress } from '../config'

// Lets the user point this UI at another controller. Saving reloads the page.
export default function ServerAddress() {
  let [address, setAddress] = useState(config.serverChosen ? config.baseUrl : "")
  let [error, setError] = useState(undefined)

  let save = (e) => {
    e.preventDefault()
    if (!setServerAddress(address)) {
      setError("Enter the controller's address, such as brewctrl.local or 192.168.1.20:8080.")
    }
  }

  return (
    <form className="server-address" onSubmit={save}>
      <label className="field" htmlFor="serverAddress">
        Controller address
        <input className="input" id="serverAddress" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck="false"
          placeholder={config.defaultBaseUrl} value={address}
          onChange={(e) => { setAddress(e.target.value); setError(undefined) }} />
      </label>
      <button className="btn" type="submit">Connect</button>
      {config.serverChosen && (<button className="btn" type="button" onClick={() => setServerAddress("")}>Use the default</button>)}
      {error && (<div className="notice notice--error" role="alert">{error}</div>)}
    </form>
  )
}
