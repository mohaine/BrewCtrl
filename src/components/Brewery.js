import React, { Component } from 'react'

import Step from '../components/Step'
import StepList from '../components/StepList'
import ControlPoints from '../components/ControlPoints'


export default class Brewery extends Component {
  componentDidMount() {
    let { brewery, requestState } = this.props
    if (!brewery) {
      requestState();
    }
  }
  render() {
    let { brewery, status, requestStateStatus, requestUpdateStep, configuration, requestUpdateConfiguration, requestUpdateStepList, selectedStepId, selectStepById } = this.props

    let requestRemoveStep = (step) => {
      let rawSteps = brewery ? brewery.steps.map(s => s.rawStep) : [];
      rawSteps = rawSteps.filter(s => s !== step)
      requestUpdateStepList(rawSteps);
    }
    let step = brewery ? brewery.steps.find(s => s.id === selectedStepId) : undefined;

    return (<main className="page">

      {!brewery && (<p className="loading">{requestStateStatus && requestStateStatus.active ? "Connecting to the controller" : "Waiting for the controller"}</p>)}
      {brewery && (
        <div>
          <StepList steps={brewery.steps} selectedStepId={selectedStepId} selectStepById={selectStepById} requestUpdateStep={requestUpdateStep} requestUpdateStepList={requestUpdateStepList} configuration={configuration} requestRemoveStep={requestRemoveStep} requestUpdateConfiguration={requestUpdateConfiguration} />

          {step && (<Step key={step.id} step={step} requestUpdateStep={requestUpdateStep} />)}

          <ControlPoints steps={brewery.steps} status={status} selectedStepId={selectedStepId} configuration={configuration} requestUpdateStep={requestUpdateStep} />
        </div>
      )}

    </main>)
  }
}
