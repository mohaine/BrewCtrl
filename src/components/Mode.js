import React, { Component } from 'react'

const MODES = [
  { mode: "ON", text: "On" },
  { mode: "HOLD", text: "Hold" },
  { mode: "HEAT_OFF", text: "Heat off" },
  { mode: "OFF", text: "Off" },
]

export default class Mode extends Component {
  componentDidMount() {
    let { brewery, requestState } = this.props
    if (!brewery) {
      requestState();
    }
  }

  render() {
    let { brewery, changeMode } = this.props

    let current = brewery ? brewery.mode : undefined;

    return (
      <div className="mode" role="group" aria-label="Controller mode">
        {MODES.map(({ mode, text }) => {
          let selected = current === mode;
          return (<button key={mode} type="button" className="mode__btn" data-mode={mode} aria-pressed={selected}
            onClick={() => { if (!selected) changeMode(mode) }}>{text}</button>)
        })}
      </div>
    )
  }
}
