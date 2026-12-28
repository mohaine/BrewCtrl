import React from 'react'

import { config } from '../config'
import { formatDate } from '../util/date'


export default function About() {
  return (
    <main className="page page--narrow">
      <h1 className="page__title">About</h1>
      <dl className="facts">
        <dt>Version</dt>
        <dd>{config.version || "untagged"}</dd>
        <dt>Revision</dt>
        <dd>{config.versionHash}</dd>
        <dt>Built</dt>
        <dd>{formatDate(config.buildTime)}</dd>
      </dl>
    </main>
  )
}
