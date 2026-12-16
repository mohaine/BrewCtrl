
import React, { Component } from 'react'

import { emptyGpios } from '../util/gpio'
import ContentEditable from '../components/ContentEditable'


export default class PumpEdit extends Component {

  overlayUpdate(overlay, remove) {
    if (this.overlay) {
      this.overlay = Object.assign({}, this.overlay, overlay);
    }
    let { configuration, requestUpdateConfiguration } = this.props
    let brewLayout = configuration.brewLayout
    let pumps = brewLayout.pumps;
    if (overlay) {
      pumps = pumps.map(control => {
        if (control.id === this.props.control.id) {
          return Object.assign({}, control, overlay);
        }
        return control;
      });
    } else if (remove) {
      pumps = pumps.filter(control => control.id !== this.props.control.id)
    }

    // Create new object tree
    brewLayout = Object.assign({}, brewLayout, { pumps });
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

  render() {
    let { control, configuration } = this.props
    let gpios = emptyGpios(configuration)
    gpios.push(control.io)
    gpios.sort((a, b) => a - b)

    return (
      <div className="row">
        <div className="row__head">
          <ContentEditable label="Pump name" placeholder="Name this pump" onChange={(e) => this.updateName(e.target.value)} html={control.name} />
          <button type="button" className="icon-btn" aria-label={"Remove pump " + control.name} title="Remove this pump" onClick={() => this.remove()}>&#215;</button>
        </div>
        <div className="row__fields">
          <label className="field">
            Control pin
            <select className="select" onChange={(e) => this.updateGpio(e.target.value)} value={control.io}>
              <option value=""></option>
              {gpios.map(io => (<option key={io} value={io}>GPIO {io}</option>))}
            </select>
          </label>
        </div>
      </div>
    )
  }
}
