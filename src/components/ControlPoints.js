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
              <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M10.2 4.6 L10.6 1.9 L13.4 1.9 L13.8 4.6 L15.9 5.5 L18.1 3.9 L20.1 5.9 L18.5 8.1 L19.4 10.2 L22.1 10.6 L22.1 13.4 L19.4 13.8 L18.5 15.9 L20.1 18.1 L18.1 20.1 L15.9 18.5 L13.8 19.4 L13.4 22.1 L10.6 22.1 L10.2 19.4 L8.1 18.5 L5.9 20.1 L3.9 18.1 L5.5 15.9 L4.6 13.8 L1.9 13.4 L1.9 10.6 L4.6 10.2 L5.5 8.1 L3.9 5.9 L5.9 3.9 L8.1 5.5 Z" />
                <circle cx="12" cy="12" r="3" />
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
