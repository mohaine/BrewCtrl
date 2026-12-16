
import React, { Component } from 'react'

import ContentEditable from '../components/ContentEditable'
import HeaterElementEdit from '../components/HeaterElementEdit'
import { emptyGpios } from '../util/gpio'

export default class Tank extends Component {

  overlayUpdate(overlay, remove, addElement) {
    if (this.overlay) {
      this.overlay = Object.assign({}, this.overlay, overlay);
    }
    let { configuration, requestUpdateConfiguration } = this.props
    let brewLayout = configuration.brewLayout
    let tanks = brewLayout.tanks.slice();
    if (overlay) {
      tanks = tanks.map(tank => {
        if (tank.id === this.props.tank.id) {
          return Object.assign({}, tank, overlay);
        }
        return tank;
      });
    } else if (remove) {
      tanks = tanks.filter(tank => tank.id !== this.props.tank.id)
    } else if (addElement) {
      tanks = tanks.filter(tank => tank.id !== this.props.tank.id)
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
    let { tank } = this.props;
    let heater = tank.heater
    heater.name = name + " Heater"
    this.overlayUpdate({ name });
  }
  addElement() {
    let { tank } = this.props;

    let { configuration } = this.props
    let io = emptyGpios(configuration)[0];
    this.overlayUpdate({ heater: { name: tank.name + " Heater", io, hasDuty: true, invertIo: false, fullOnAmps: 0 } });
  }

  render() {
    let { tank, configuration, requestUpdateConfiguration } = this.props;

    let heater = tank.heater
    if (!heater.io) {
      heater = undefined;
    }
    return (
      <div className="row">
        <div className="row__head">
          <ContentEditable label="Tank name" placeholder="Name this tank" onChange={(e) => this.updateName(e.target.value)} html={tank.name} />
          <button type="button" className="icon-btn" aria-label={"Remove tank " + tank.name} title="Remove this tank" onClick={() => this.remove()}>&#215;</button>
        </div>
        {heater && <HeaterElementEdit control={heater} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />}
        {!heater && (
          <div className="row__fields">
            <span className="row__status">No heating element</span>
            <button type="button" className="btn" onClick={() => this.addElement()}>Add an element</button>
          </div>
        )}
      </div>
    )

  }
}
