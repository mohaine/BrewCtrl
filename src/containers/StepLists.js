import React from 'react'
import { connect } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { requestUpdateConfiguration } from '../actions/configuration.js'
import { updateStepList } from '../actions/status.js'

import Component from '../components/StepLists'

const mapStateToProps = (state) => {
  let stepLists = state.server.configuration ? state.server.configuration.stepLists : undefined;
  return {
    stepLists,
    configuration: state.server.configuration,
    status: state.server.status
  }
}

const mapDispatchToProps = (dispatch, ownProps) => {
  return {
    // Loading a list replaces the running steps, so show them on the Brew screen.
    requestUpdateStepList: (steps) => {
      dispatch(updateStepList(steps));
      ownProps.navigate('/brewctrl/brew')
    },
    requestUpdateConfiguration: (cfg) => {
      dispatch(requestUpdateConfiguration(cfg));
    }
  }
}

const ConnectedStepLists = connect(
  mapStateToProps,
  mapDispatchToProps
)(Component)

export default function StepListsContainer() {
  const navigate = useNavigate()
  return <ConnectedStepLists navigate={navigate} />
}
