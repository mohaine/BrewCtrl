
import React, { Component } from 'react'

import { emptyGpios } from '../util/gpio'


export default class HeaterElementEdit extends Component {

  constructor(props) {
    super(props);
    this.state = {
      maxDuty: props.control.maxDuty,
      fullOnAmps: props.control.fullOnAmps,
      hasDuty: props.control.hasDuty
    }
  }


  overlayUpdate(overlay, remove) {
    if (this.overlay) {
      this.overlay = Object.assign({}, this.overlay, overlay);
    }
    let { configuration, requestUpdateConfiguration } = this.props
    let brewLayout = configuration.brewLayout
    let tanks = brewLayout.tanks.slice();
    if (overlay) {
      tanks = tanks.map(tank => {
        if (tank.heater && tank.heater.id === this.props.control.id) {
          let heater = Object.assign({}, tank.heater, overlay)
          return Object.assign({}, tank, { heater });
        }
        return tank;
      });
    } else if (remove) {
      tanks = tanks.map(tank => {
        if (tank.heater && tank.heater.id === this.props.control.id) {
          return Object.assign({}, tank, { heater: undefined });
        }
        return tank;
      });
    }

    // Create new object tree
    brewLayout = Object.assign({}, brewLayout, { tanks });
    configuration = Object.assign({}, configuration, { brewLayout });

    if (this.updateCfgTimer) {
      clearTimeout(this.updateCfgTimer);
      this.updateCfgTimer = undefined;
    }

    this.updateCfgTimer = setTimeout(() => {
      requestUpdateConfiguration(configuration)
      this.updateCfgTimer = undefined;
    }, 500);
  }

  remove() {
    this.overlayUpdate(null, true);
  }

  updateName(name) {
    this.overlayUpdate({ name });
  }

  updateGpio(io) {
    io = parseInt(io, 10)
    this.overlayUpdate({ io });
  }
  updateFullOnAmps(fullOnAmps) {
    fullOnAmps = parseInt(fullOnAmps, 10)
    this.setState({ fullOnAmps })
    this.overlayUpdate({ fullOnAmps });
  }
  updateMaxDuty(maxDuty) {
    maxDuty = parseInt(maxDuty, 10)
    this.setState({ maxDuty })
    this.overlayUpdate({ maxDuty });
  }

  updateHasDuty(hasDuty) {
    hasDuty = hasDuty ? true : false
    this.setState({ hasDuty })
    this.overlayUpdate({ hasDuty });
  }
  render() {
    let { control, configuration } = this.props
    let { maxDuty, fullOnAmps, hasDuty } = this.state
    let gpios = emptyGpios(configuration)
    gpios.push(control.io)
    gpios.sort((a, b) => a - b)
    return (
      <div className="row__fields">
        <label className="field">
          Element control pin
          <select className="select" onChange={(e) => this.updateGpio(e.target.value)} value={control.io}>
            {gpios.map(io => (<option key={io} value={io}>GPIO {io}</option>))}
          </select>
        </label>
        <label className="field">
          Amps at full power
          <input className="input input--number" type="number" value={fullOnAmps} onChange={(e) => this.updateFullOnAmps(e.target.value)} />
        </label>
        <label className="field">
          Max power, %
          <input className="input input--number" type="number" min="1" max="100" value={maxDuty} onChange={(e) => this.updateMaxDuty(e.target.value)} />
        </label>
        <label className="field field--inline">
          <input type="checkbox" checked={hasDuty} onChange={(e) => this.updateHasDuty(e.target.checked)} />
          Variable power
        </label>
        <div className="row__actions">
          <button type="button" className="btn btn--danger" onClick={() => this.remove()}>Remove element</button>
        </div>
      </div>
    )
  }
}
