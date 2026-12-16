import React from 'react'

import { convertF2C, formatTempWhole } from '../util/tempature'
import QuickPick from '../components/QuickPick'

const PRESETS_F = [120, 140, 153, 165, 205]

export default function QuickPickTemp({ title, close, apply, value }) {
  return (
    <QuickPick title={title} close={close}
      apply={apply}
      quickPickValues={PRESETS_F.map(f => ({ value: convertF2C(f), text: formatTempWhole(convertF2C(f)) }))}
      increment={(value, up) => value + (up ? convertF2C(33) : -convertF2C(33))}
      value={value}
      formatValue={(temp) => formatTempWhole(temp)}
    />
  )
}
