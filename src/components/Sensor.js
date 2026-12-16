
import React, { Component } from 'react'

import { formatTemp, scaleC2F, scaleF2C, round } from '../util/tempature'
import ContentEditable from '../components/ContentEditable'


export default class Sensor extends Component {

  constructor(props) {
    super(props);
    this.state = {
      correctionC: props.sensor.correctionC,
    }
  }


  overlayUpdate(overlay) {

    if (this.overlay) {
      this.overlay = Object.assign({}, this.overlay, overlay);
    }

    let { configuration, requestUpdateConfiguration } = this.props
    let sensorToChange = this.props.sensor;
    let sensors = configuration.sensors;
    sensors = sensors.map(sensor => {
      if (sensor.address === sensorToChange.address) {
        return Object.assign({}, sensor, overlay);
      }
      return sensor;
    });
    let newConfig = Object.assign(configuration, { sensors });

    if (this.updateCfgTimer) {
      clearTimeout(this.updateCfgTimer);
      this.updateCfgTimer = undefined;
    }

    this.updateCfgTimer = setTimeout(() => {
      requestUpdateConfiguration(newConfig)
      this.updateCfgTimer = undefined;
    }, 500);
  }


  updateCorrection(correction) {
    let correctionC = scaleF2C(parseFloat(correction))
    this.setState({ correctionC })
    this.overlayUpdate({ correctionC });
  }


  updateName(name) {
    this.overlayUpdate({ name });
  }


  updateLocation(location) {
    this.overlayUpdate({ location });
  }

  render() {
    let { sensor, configuration } = this.props
    let { correctionC } = this.state


    let tankNames = Array.from(new Set(configuration.brewLayout.tanks.map(tank => tank.name)));

    return (
      <div className="row">
        <div className="row__head">
          <ContentEditable label="Sensor name" onChange={(e) => this.updateName(e.target.value)} html={sensor.name} placeholder="Name this sensor" />
          <span className="muted">{sensor.address}</span>
        </div>
        <div className="row__fields">
          <label className="field">
            Location
            <select className="select" onChange={(e) => this.updateLocation(e.target.value)} value={sensor.location || ""}>
              <option value="">Not placed</option>
              {tankNames.map(tank => (<option key={tank} value={tank} >{tank}</option>))}
            </select>
          </label>
          <label className="field">
            Correction, degrees
            <input className="input input--number" type="number" min="-100" max="100" step="0.1" value={round(scaleC2F(correctionC || 0), 1)} onChange={(e) => this.updateCorrection(e.target.value)} />
          </label>
          <div className="row__status">
            {sensor.reading && (<span>Reads <strong>{formatTemp(sensor.temperatureC)}</strong></span>)}
            {!sensor.reading && (<span>Not reading right now</span>)}
          </div>
        </div>
      </div>
    )
  }
}
