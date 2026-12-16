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
      <section className={"panel" + (open ? " panel--open" : "")}>
        <h2 className="panel__title">
          <button type="button" className="panel__toggle" aria-expanded={open} onClick={() => this.setState({ open: !open })}>
            <svg className="panel__icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <path d="M8.5 7.5 V11.5 M15.5 7.5 V11.5" />
                <path d="M10 17.5 V16.5 a2 2 0 0 1 4 0 V17.5 Z" strokeLinejoin="round" />
              </g>
            </svg>
            Controls
            <svg className="panel__chevron" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 4.5 L7 9.5 L12 4.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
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
