
import React, { Component } from 'react'




export default class ConfigTopEdit extends Component {

  constructor(props) {
    super(props);
    this.state = {
      maxAmps: props.configuration.brewLayout.maxAmps
    }
  }


  overlayUpdate(overlay, remove) {
    if (this.overlay) {
      this.overlay = Object.assign({}, this.overlay, overlay);
    }
    let { configuration, requestUpdateConfiguration } = this.props
    let brewLayout = configuration.brewLayout


    // Create new object tree
    brewLayout = Object.assign({}, brewLayout, overlay);
    configuration = Object.assign({}, configuration, { brewLayout });

    if (this.updateCfgTimer) {
      clearTimeout(this.updateCfgTimer);
      this.updateCfgTimer = undefined;
    }

    this.updateCfgTimer = setTimeout(() => {
      requestUpdateConfiguration(configuration)
      this.updateCfgTimer = undefined;
    }, 500);
  }

  updateMaxAmps(maxAmps) {
    maxAmps = parseInt(maxAmps, 10)
    this.setState({ maxAmps })
    this.overlayUpdate({ maxAmps });
  }

  render() {
    // let { control, configuration } = this.props
    let { maxAmps } = this.state

    return (
      <section className="section">
        <label className="field">
          Most amps the system may draw at once
          <input className="input input--number" type="number" value={maxAmps} onChange={(e) => this.updateMaxAmps(e.target.value)} />
        </label>
      </section>
    )
  }
}
