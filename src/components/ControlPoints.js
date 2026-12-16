import React, { Component } from 'react'

import ControlPoint from '../components/ControlPoint'


export default class ControlPoints extends Component {
  constructor(props) {
    super(props);
    // Only needed while setting a step up, so it starts closed.
    this.state = { open: false }
  }

  render() {

    let { configuration, steps, status, selectedStepId, requestUpdateStep } = this.props
    let { open } = this.state

    let selectedStep = steps.find((s) => s.id === selectedStepId)
    let controlPoints = []

    if (selectedStep && selectedStep.rawStep) {
      controlPoints = selectedStep.rawStep.controlPoints
    }
    controlPoints = controlPoints.filter(c => c.controlIo > 0)

    if (controlPoints.length === 0) {
      return null
    }

    return (
      <section>
        <h2 className="rules__title">
          <button type="button" className="disclosure" aria-expanded={open} onClick={() => this.setState({ open: !open })}>
            <svg className="disclosure__chevron" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2 L10 7 L4 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Controls for {selectedStep.name}
          </button>
        </h2>
        {open && (
          <ul className="rules">
            {controlPoints.map(cp => (
              <ControlPoint key={cp.controlIo} configuration={configuration} controlPoint={cp} step={selectedStep} status={status} requestUpdateStep={requestUpdateStep} />
            ))}
          </ul>
        )}
      </section>
    )
  }
}
