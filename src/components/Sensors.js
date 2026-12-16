import React, { Component } from 'react'

import Sensor from '../components/Sensor'


export default class Sensors extends Component {
  render() {
    let { sensors, configuration, requestUpdateConfiguration } = this.props
    return (
      <section className="section">
        <div className="section__head">
          <h2>Sensors</h2>
        </div>
        <div className="rows">
          {sensors && sensors.map(sensor => (<Sensor key={sensor.address} sensor={sensor} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />))}
          {(!sensors || sensors.length === 0) && (<p className="empty">No temperature sensors found. Check the sensor wiring; they appear here once the controller can read them.</p>)}
        </div>
      </section>
    )
  }
}
