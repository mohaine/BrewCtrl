import React, { Component } from 'react'

import Sensors from '../components/Sensors'
import Pumps from '../components/Pumps'
import Tanks from '../components/Tanks'
import ConfigTopEdit from '../components/ConfigTopEdit'
import RouteLink from '../containers/RouteLink'
import { buildUrl } from '../actions'
import ServerAddress from './ServerAddress'
import { config } from '../config'

export default class Configuration extends Component {
  constructor(props) {
    super(props);
    this.state = {
    }
  }


  componentDidMount() {
    let { configuration, requestConfiguration } = this.props
    if (!configuration) {
      requestConfiguration();
    }
  }

  onChangeFile(fileInput) {
    this.files = fileInput.files;
    this.fileInput = fileInput;
  }

  upload(form) {
    let { requestUpdateConfiguration } = this.props;
    let files = this.files;
    let fileInput = this.fileInput;

    this.setState({ info: undefined, alert: undefined });

    if (!files) {
      this.setState({ alert: "Choose a configuration file first." });
      return;
    }

    if (files.length > 1) {
      this.setState({ alert: "Choose just one configuration file." });
      return;
    }

    var reader = new FileReader();
    reader.onloadend = (evt) => {
      if (evt.target.readyState === FileReader.DONE) {
        requestUpdateConfiguration(JSON.parse(evt.target.result), () => {
          this.setState({ info: "Configuration restored." });
          this.files = undefined;
          fileInput.form.reset();
        })
      }
    };
    reader.readAsBinaryString(files[0]);
  }

  render() {
    let { brewery, configuration, requestConfigurationStatus, requestUpdateConfiguration } = this.props

    return (<main className="page page--narrow">
      <h1 className="page__title">Configuration</h1>

      {!configuration && (<p className="loading">{requestConfigurationStatus && requestConfigurationStatus.active ? "Loading the configuration" : "Waiting for the controller"}</p>)}
      {configuration && (<ConfigTopEdit configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />)}
      {configuration && brewery && <Sensors sensors={brewery.sensors} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />}
      {configuration && <Pumps pumps={configuration.brewLayout.pumps} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />}
      {configuration && <Tanks tanks={configuration.brewLayout.tanks} configuration={configuration} requestUpdateConfiguration={requestUpdateConfiguration} />}

      <section className="section">
        <div className="section__head">
          <h2>Back up and restore</h2>
        </div>
        <p className="section__hint">Restoring replaces every setting on this screen, and your step lists, with the ones in the file.</p>
        <form className="backup" id="config-upload-form" method="post" action="/cmd/configuration">
          <a className="btn" href={buildUrl("/cmd/configuration")} download="BrewControllerConfig.json">Download configuration</a>
          <div className="backup__upload">
            <label className="field" htmlFor="configurationToUpload">
              Configuration file to restore
              <input type="file" name="configuration" id="configurationToUpload" onChange={(e) => this.onChangeFile(e.target)} />
            </label>
            <button className="btn" type="button" onClick={(e) => this.upload(e.target.form)}>Restore from file</button>
          </div>
        </form>
        {this.state.alert && (<div className="notice notice--error" role="alert">{this.state.alert}</div>)}
        {this.state.info && (<div className="notice" role="status">{this.state.info}</div>)}
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Controller connection</h2>
        </div>
        <p className="section__hint">This screen is talking to {config.baseUrl}. Enter another address to control a different controller from this device.</p>
        <ServerAddress />
      </section>

      <p className="page__foot"><RouteLink route="about">About this build</RouteLink>{config.version ? " · " + config.version : ""}</p>
    </main>)
  }
}
