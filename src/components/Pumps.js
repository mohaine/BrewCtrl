import React, { Component } from 'react'

import PumpEdit from '../components/PumpEdit'
import { emptyGpios } from '../util/gpio'


export default class Pumps extends Component {
  addPump() {
    let { configuration, requestUpdateConfiguration } = this.props
    let io = emptyGpios(configuration)[0];
    let brewLayout = configuration.brewLayout;
    let pumps = brewLayout.pumps.slice();
    pumps.push({ name: "New Pump", io, hasDuty: false, minStateChangeSeconds: 30, invertIo: false })
    brewLayout = Object.assign({}, brewLayout, { pumps });
    configuration = Object.assign({}, configuration, { brewLayout });
    requestUpdateConfiguration(configuration)
  }
  render() {
    let { pumps, configuration, requestUpdateConfiguration } = this.props
    return (
      <section className="section">
        <div className="section__head">
          <h2>Pumps</h2>
          <button type="button" className="btn" onClick={() => this.addPump()}>Add a pump</button>
        </div>
        <div className="rows">
          {pumps && pumps.map(pump => (<PumpEdit key={pump.id} control={pump} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />))}
          {(!pumps || pumps.length === 0) && (<p className="empty">No pumps yet.</p>)}
        </div>
      </section>
    )
  }
}
