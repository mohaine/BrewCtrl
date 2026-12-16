import React, { Component } from 'react'

import { formatTime, formatTimeMinutes } from '../util/date'

import Tank from '../components/Tank'
import Pump from '../components/Pump'
import QuickPick from '../components/QuickPick'
import { generateAlpahId } from '../util/id'

export default class Step extends Component {

  constructor(props) {
    super(props);
    let waitForTargetTemp = props.step.waitForTargetTemp ? true : false;
    let waitForId = generateAlpahId()
    this.state = {
      editTime: false,
      waitForTargetTemp, waitForId
    }
  }
  updateTime(time) {
    let { step, requestUpdateStep } = this.props
    requestUpdateStep(Object.assign({}, step.rawStep, { stepTime: time }));
  }
  updateWaitForTargetTemp(waitForTargetTemp) {
    let { step, requestUpdateStep } = this.props
    this.setState({ waitForTargetTemp })
    requestUpdateStep(Object.assign({}, step.rawStep, { waitForTargetTemp }));
  }
  updateName(name) {
    let { step, requestUpdateStep } = this.props

    if (this.updateNameTimer) {
      clearTimeout(this.updateNameTimer);
      this.updateNameTimer = undefined;
    }
    this.updateNameTimer = setTimeout(() => { requestUpdateStep(Object.assign({}, step.rawStep, { name: name })); }, 500);
  }

  render() {
    let { waitForTargetTemp, waitForId } = this.state

    function createEntry(seconds) {
      return { value: seconds * 60, text: formatTimeMinutes(seconds * 60) };
    }

    let { step, requestUpdateStep } = this.props
    return (<div>
      {step && (
        <div>
          {this.state.editTime && (<QuickPick title={step.name + " time, minutes"} close={() => { this.setState({ editTime: false }) }}
            apply={(value) => { this.updateTime(value) }}
            quickPickValues={[
              createEntry(15),
              createEntry(30),
              createEntry(60),
              createEntry(90),
              createEntry(0),
            ]}
            increment={(value, up) => {
              let v = value + (up ? 60 : -60);
              if (v < 0) {
                v = 0;
              }
              return v;
            }}
            value={step.time}
            formatValue={(t) => formatTimeMinutes(t)}
          ></QuickPick>)}

          <div className="brew-grid">
            {step.tanks.map(tank => (<Tank key={tank.id} step={step} tank={tank} requestUpdateStep={requestUpdateStep} />))}
          </div>

          <div className="brew-grid">
            {step.pumps.map(pump => (<Pump key={pump.id} step={step} pump={pump} requestUpdateStep={requestUpdateStep} />))}
          </div>

          <div className="step-timer">
            <div className="step-timer__time">
              Step time
              <button type="button" className="value-btn" onClick={() => this.setState({ editTime: true })}>{step.time > 0 ? formatTime(step.time) : "No limit"}</button>
            </div>
            {step.time > 0 && (
              <label className="check" htmlFor={waitForId}>
                <input id={waitForId} type="checkbox" checked={waitForTargetTemp} onChange={(e) => this.updateWaitForTargetTemp(e.target.checked)} />
                Start the timer once the target temperature is reached
              </label>
            )}
          </div>

        </div>
      )}
    </div>)
  }
}
