import React, { Component } from 'react'

import { formatTemp, formatTempWhole } from '../util/tempature'
import QuickPickTemp from '../components/QuickPickTemp'
import QuickPickPercent from '../components/QuickPickPercent'

import { overlayControlPoint } from '../util/step'

// Where a temperature sits on the vessel's thermometer, which runs from 10 to 100 C (50 to 212 F).
function sightPercent(tempC) {
  let percent = ((tempC - 10) / 90) * 100
  return Math.max(0, Math.min(100, percent))
}

export default class Tank extends Component {
  constructor(props) {
    super(props);
    this.state = {
      editTargetTemp: false,
      editElementDuty: false
    }
  }
  updateTargetTemp(temp) {
    let { step, requestUpdateStep } = this.props
    let target = this.findTarget()
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, target, { targetTemp: temp })));
  }

  updateElementDuty(duty) {
    let { step, tank, requestUpdateStep } = this.props
    let sensor = tank ? tank.sensor : undefined;
    let heater = tank ? tank.heater : undefined;

    let automaticControl = duty === 'AUTO';

    let newControlPoint = Object.assign({}, heater, { automaticControl: automaticControl })

    if (automaticControl) {
      newControlPoint.tempSensorAddress = sensor.address;
      newControlPoint.targetName = tank.name;
    } else {
      newControlPoint.duty = duty;
    }

    requestUpdateStep(overlayControlPoint(step.rawStep, newControlPoint));
  }

  findTarget(){
    let { tank ,step} = this.props

    let sensor = tank ? tank.sensor : undefined;
    let heater = tank ? tank.heater : undefined;
    let target = heater

    // Something else might have this tank as the target, but only switch to it if no element
    if (!heater && sensor) {
      if (step && step.controlPoints) {
        step.controlPoints.forEach(cp => {
          if (cp.automaticControl && cp.tempSensorAddress === sensor.address){
            target = cp
          }
        })
      }   
    }
    return target
  }

  render() {
    let { tank } = this.props

    if (!tank) {
      return null
    }

    let sensor = tank.sensor;
    let heater = tank.heater;

    let extraItems = []
    if (heater && sensor) {
      extraItems.push({ value: "AUTO", text: "Auto" });
    }
    let target = this.findTarget()
    let hasTarget = target && target.automaticControl

    return (<section className="vessel">
      {this.state.editTargetTemp && (<QuickPickTemp title={tank.name + " target"} close={() => { this.setState({ editTargetTemp: false }) }} apply={(value) => { this.updateTargetTemp(value) }} value={target.targetTemp} />)}

      {this.state.editElementDuty && (<QuickPickPercent title={tank.name + " element power"} close={() => { this.setState({ editElementDuty: false }) }} apply={(value) => { this.updateElementDuty(value) }}
        value={heater.automaticControl ? "AUTO" : heater.duty} extraItems={extraItems}
      />)}

      <h3 className="vessel__name">{tank.name}</h3>

      <div className="vessel__body">
        {sensor && (
          <div className="sight" aria-hidden="true">
            <div className="sight__fill" style={{ height: sightPercent(sensor.temperatureC) + "%" }}></div>
            {hasTarget && (<div className="sight__target" style={{ bottom: sightPercent(target.targetTemp) + "%" }}></div>)}
          </div>
        )}
        {sensor && (
          <div className="vessel__readout">
            <div className={"vessel__temp numeral" + (sensor.reading ? "" : " vessel__temp--stale")}>{formatTemp(sensor.temperatureC)}</div>
            {!sensor.reading && (<span className="muted">Sensor is not reading</span>)}
            {hasTarget && (
              <button type="button" className="value-btn vessel__target" onClick={() => this.setState({ editTargetTemp: true })}>
                <span>Target</span>{formatTempWhole(target.targetTemp)}
              </button>
            )}
          </div>
        )}
        {!sensor && (<p className="vessel__empty">No temperature sensor</p>)}
      </div>

      {heater && (
        <button type="button" className={"element" + (heater.on ? " element--firing" : "")} onClick={() => this.setState({ editElementDuty: true })}>
          <svg className="element__coil" width="46" height="24" viewBox="0 0 46 24" aria-hidden="true">
            <path d="M2 4 H36 a4 4 0 0 1 0 8 H10 a4 4 0 0 0 0 8 H44" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          <span className="element__label">
            Element
            <small>{(heater.automaticControl ? "Automatic" : "Manual") + (heater.on ? ", heating" : "")}</small>
          </span>
          <span className="element__duty numeral">{heater.duty + "%"}</span>
        </button>
      )}
    </section>)
  }
}
