import React, { Component } from 'react'

import Mode from '../containers/Mode'
import RouteLink from '../containers/RouteLink'
import ServerAddress from './ServerAddress'
import { config } from '../config'

export default class Header extends Component {
  constructor(props, context) {
    super(props, context)
    this.state = { commLost: false }
  }
  componentDidMount() {
    this.statusCheckInterval = setInterval(() => {
      let last = this.props.lastStatusDate;
      if (this.props.lastStatusDate) {
        let now = new Date()
        let commLost = now.getTime() - last.getTime() > 5000
        if (commLost !== this.state.commLost) {
          this.setState({ commLost })
        }
      }
    }, 1000)
  }
  componentWillUnmount() {
    if (this.statusCheckInterval) {
      clearInterval(this.statusCheckInterval)
    }
  }
  render() {
    let { webSocketActive } = this.props
    let commsGood = webSocketActive || !this.state.commLost
    return (<header className="topbar">
      <RouteLink route="brew" className="brand">BrewCtrl</RouteLink>
      <Mode />
      <nav className="nav" aria-label="Screens">
        <RouteLink route="brew" className="nav__link">Brew</RouteLink>
        <RouteLink route="steplists" className="nav__link">Step lists</RouteLink>
        <RouteLink route="configuration" className="nav__link">Configuration</RouteLink>
      </nav>
      <div className={"link" + (webSocketActive ? " link--live" : "")} title={webSocketActive ? "Readings arrive as they change" : "Readings are refreshed twice a second"}>
        <span className="link__lamp"></span>
        {webSocketActive ? "Live" : "Polling"}
      </div>

      {!commsGood && (<div className="comm-lost" role="alert">
        <div className="comm-lost__box">
          <h2>Connection to the controller lost</h2>
          <p>Check the network and that the controller is powered. Retrying {config.baseUrl} now.</p>
          <ServerAddress />
        </div>
      </div>)}
    </header>)
  }
}
