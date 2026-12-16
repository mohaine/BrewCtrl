import React, { Component } from 'react'

import TankEdit from '../components/TankEdit'
import { emptyGpios } from '../util/gpio'


export default class Tanks extends Component {
  addTank() {
    let { configuration, requestUpdateConfiguration } = this.props
    let io = emptyGpios(configuration)[0];
    let brewLayout = configuration.brewLayout;
    let tanks = brewLayout.tanks.slice();
    tanks.push({ name: "New Tank", io, hasDuty: true, invertIo: false })
    brewLayout = Object.assign({}, brewLayout, { tanks });
    configuration = Object.assign({}, configuration, { brewLayout });
    requestUpdateConfiguration(configuration)
  }
  render() {
    let { tanks, configuration, requestUpdateConfiguration } = this.props
    return (
      <section className="section">
        <div className="section__head">
          <h2>Tanks</h2>
          <button type="button" className="btn" onClick={() => this.addTank()}>Add a tank</button>
        </div>
        <div className="rows">
          {tanks && tanks.map(tank => (<TankEdit key={tank.id} tank={tank} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />))}
          {(!tanks || tanks.length === 0) && (<p className="empty">No tanks yet.</p>)}
        </div>
      </section>
    )
  }
}
