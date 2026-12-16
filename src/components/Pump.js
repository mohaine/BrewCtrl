import React, { Component } from 'react'
import QuickPickTemp from '../components/QuickPickTemp'
import { overlayControlPoint } from '../util/step'
import { formatTempWhole } from '../util/tempature'

export default class Pump extends Component {
  constructor(props) {
    super(props);
    this.state = {
      editTargetTemp: false,
    }
  }

  updateTargetTemp(temp) {
    let { step, pump, requestUpdateStep } = this.props
    requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, pump, { targetTemp: temp })));
  }

  togglePump() {
    let { step, pump, requestUpdateStep } = this.props
    if (pump.automaticControl) {
      this.setState({ editTargetTemp: true })
    } else {
      let newDuty = pump.duty > 0 ? 0 : 100;
      requestUpdateStep(overlayControlPoint(step.rawStep, Object.assign({}, pump, { duty: newDuty })));
    }
  }

  render() {
    let { pump } = this.props

    if (!pump) {
      return null
    }

    let automaticControl = pump.automaticControl;
    let on = pump.duty > 0;
    let actuallyOn = pump.on && on;

    let stateText = "Off"
    if (actuallyOn) {
      stateText = "Running"
    } else if (on) {
      stateText = "Starting"
    }

    // The picker stays outside the button so presses inside it do not toggle the pump.
    return (<>
      {this.state.editTargetTemp && (<QuickPickTemp title={pump.name + " target"} close={() => { this.setState({ editTargetTemp: false }) }} apply={(value) => { this.updateTargetTemp(value) }} value={pump.targetTemp} />)}
      <button type="button" className={"pump" + (on ? " pump--called" : "") + (actuallyOn ? " pump--running" : "")}
        aria-pressed={automaticControl ? undefined : on} onClick={() => { this.togglePump() }}>
        <span className="pump__rotor">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
              <circle cx="22" cy="22" r="19" />
              <path d="M22 22 Q30 15 24 7" />
              <path d="M22 22 Q30 15 24 7" transform="rotate(120 22 22)" />
              <path d="M22 22 Q30 15 24 7" transform="rotate(240 22 22)" />
            </g>
          </svg>
        </span>
        <span className="pump__label">
          {pump.name}
          <small>{automaticControl ? "Automatic, target " + formatTempWhole(pump.targetTemp) : "Pump"}</small>
        </span>
        <span className="pump__state numeral">{stateText}</span>
      </button>
    </>)
  }
}
