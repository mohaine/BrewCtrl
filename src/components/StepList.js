import React, { Component } from 'react'

import { createManualStep, findControlByIo, findTargetByAddress } from '../util/step'
import ContentEditable from '../components/ContentEditable'
import { formatTime } from '../util/date'


export default class StepList extends Component {
  addStep() {
    let { configuration, steps, requestUpdateStepList } = this.props
    let step = createManualStep(configuration);
    let stepsRaw = steps.map(s => s.rawStep);
    stepsRaw.push(step);
    requestUpdateStepList(stepsRaw);
  }
  saveAsList() {
    let { configuration, steps, requestUpdateConfiguration } = this.props

    let listSteps = steps.map(s => {
      let name = s.name
      let time = "" + s.time
      let controlPoints = s.controlPoints.filter(cp => {
        return cp.automaticControl || cp.duty > 0
      }).map(cp => {
        let duty = cp.duty
        let control = findControlByIo(configuration, cp.controlIo)
        let controlName = control.name
        let listCp = { duty, controlName }
        if (cp.automaticControl) {
          let target = findTargetByAddress(configuration, cp.tempSensorAddress)
          listCp.targetName = target.name
          listCp.targetTemp = cp.targetTemp
        }
        return listCp;
      })
      return { name, time, controlPoints }
    })
    let list = { name: "New List", steps: listSteps }
    let stepLists = configuration.stepLists.map(s => s)
    stepLists.push(list)
    let cfgNew = Object.assign({}, configuration, { stepLists })
    requestUpdateConfiguration(cfgNew)
  }

  updateName(step, name) {
    let { requestUpdateStep } = this.props
    if (this.updateNameTimer) {
      clearTimeout(this.updateNameTimer);
      this.updateNameTimer = undefined;
    }
    this.updateNameTimer = setTimeout(() => { requestUpdateStep(Object.assign({}, step.rawStep, { name: name })); }, 500);
  }


  render() {
    let { steps, selectedStepId, selectStepById, requestRemoveStep } = this.props

    return (<div className="steps">
      <ul className="steps__rail" aria-label="Steps">
        {steps && (steps.map(step => {
          let selected = selectedStepId === step.id;
          let running = step.rawStep && step.rawStep.active
          let lamp = running ? (<span className="step-tab__running" role="img" aria-label="Running now" title="Running now"></span>) : null
          let time = step.time > 0 ? (<span className="step-tab__time">{formatTime(step.time)}</span>) : null

          return (
            <li key={step.id} className={"step-tab" + (selected ? " step-tab--selected" : "")}>
              {selected && lamp}
              {selected && (<ContentEditable fitContent label="Step name" placeholder="Step name" onChange={(e) => this.updateName(step, e.target.value)} html={step.name} />)}
              {selected && time}
              {selected && requestRemoveStep && (
                <button type="button" className="icon-btn" aria-label={"Remove step " + step.name} title="Remove this step" onClick={() => requestRemoveStep(step.rawStep)}>&#215;</button>
              )}
              {!selected && (
                <button type="button" className="step-tab__select" onClick={() => { selectStepById(step.id) }}>
                  {lamp}{step.name}{time}
                </button>
              )}
            </li>
          )
        }))}
        <li className="step-tab">
          <button type="button" className="btn steps__add" aria-label="Add a step" title="Add a step" onClick={() => this.addStep()}>&#43;</button>
        </li>
      </ul>
      <button type="button" className="btn" onClick={() => this.saveAsList()}>Save as list</button>
    </div>)
  }
}
