import React, { Component } from 'react'

import { findControlByIo, findTargetByAddress } from '../util/step'
import { formatTempWhole } from '../util/tempature'
import QuickPickTemp from '../components/QuickPickTemp'
import QuickPickPercent from '../components/QuickPickPercent'
import { overlayControlPoint } from '../util/step'



export default class ControlPoint extends Component {
  constructor(props) {
    super(props);
    this.state = {
      editTargetTemp: false,
      editMaxDuty: false,
      editDuty: false
    }
  }
  updateDuty(value) {
    let { step, controlPoint, requestUpdateStep } = this.props
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, controlPoint, { Duty: value })));
  }
  updateMaxDuty(value) {
    let { step, controlPoint, requestUpdateStep } = this.props
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, controlPoint, { MaxDuty: value })));
  }
  updateTargetTemp(value) {
    let { step, controlPoint, requestUpdateStep } = this.props
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, controlPoint, { targetTemp: value })));
  }
  updateControl(tempSensorAddress) {
    let { step, controlPoint, requestUpdateStep } = this.props
    let automaticControl = !!tempSensorAddress
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, controlPoint, { automaticControl, tempSensorAddress })));
  }

  findSensorName(s) {
    let { configuration } = this.props
    let name = undefined
    let sensorTarget = findTargetByAddress(configuration, s.address)
    if (sensorTarget) {
      name = sensorTarget.name
    }
    if (!name) {
      name = s.name
    }
    if (!name) {
      name = s.address
    }
    return name
  }

  render() {

    let { configuration, controlPoint, status } = this.props

    let whatToControl = findControlByIo(configuration, controlPoint.controlIo)
    if (!whatToControl) {
      whatToControl = {}
    }

    let duty = controlPoint.duty
    let hasDuty = controlPoint.hasDuty
    let maxDuty = controlPoint.MaxDuty

    let automaticControl = controlPoint.automaticControl

    let targetTemp = ""
    let targetSensorAddress = controlPoint.tempSensorAddress
    if (automaticControl) {
      targetTemp = controlPoint.targetTemp
    } else {
      targetSensorAddress = ""
    }

    let sensors = []
    if (status && status.sensors) {
      status.sensors.forEach(s => {
        let name = this.findSensorName(s)
        sensors.push({ name: name, address: s.address })
      })
    }

    let name = whatToControl.name

    return (<li className="rule">
      {this.state.editTargetTemp && (<QuickPickTemp title={name + " target"} close={() => { this.setState({ editTargetTemp: false }) }} apply={(value) => { this.updateTargetTemp(value) }} value={targetTemp} />)}
      {this.state.editMaxDuty && (<QuickPickPercent title={name + " max power"} close={() => { this.setState({ editMaxDuty: false }) }} apply={(value) => { this.updateMaxDuty(value) }} value={maxDuty} />)}
      {this.state.editDuty && (<QuickPickPercent title={name + " power"} close={() => { this.setState({ editDuty: false }) }} apply={(value) => { this.updateDuty(value) }} value={duty} />)}

      <span className="rule__name">{name}</span>
      <label className="rule__pair">
        {automaticControl ? "keeps" : "is"}
        <select className="select" onChange={(e) => this.updateControl(e.target.value)} value={targetSensorAddress}>
          <option value="">Manual</option>
          {sensors.map(s => (<option key={s.address} value={s.address}>{s.name}</option>))}
        </select>
      </label>

      {automaticControl && (<span className="rule__pair">at
        <button type="button" className="value-btn" onClick={() => this.setState({ editTargetTemp: true })}>{formatTempWhole(targetTemp)}</button>
      </span>)}
      {automaticControl && hasDuty && (<span className="rule__pair">with max power
        <button type="button" className="value-btn" onClick={() => this.setState({ editMaxDuty: true })}>{maxDuty}%</button>
      </span>)}

      {!automaticControl && hasDuty && (<span className="rule__pair">at
        <button type="button" className="value-btn" onClick={() => this.setState({ editDuty: true })}>{duty}%</button>
      </span>)}
      {!automaticControl && !hasDuty && (<span className="rule__pair">and
        <button type="button" className="value-btn" aria-pressed={duty > 0} onClick={() => this.updateDuty(duty > 0 ? 0 : 100)}>{duty > 0 ? "On" : "Off"}</button>
      </span>)}
    </li>)
  }
}
