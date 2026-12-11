import { StrictMode, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { applyChange } from '@willowforms/core'
import type { FormData, JsonValue } from '@willowforms/core'
import { htmlRendererKit } from '@willowforms/kit-html'
import { muiRendererKit } from '@willowforms/kit-mui'
import { FormRenderer } from '@willowforms/renderer'

import { jobApplication } from './examples/everyday.js'

const kit =
  new URLSearchParams(window.location.search).get('kit') === 'html'
    ? htmlRendererKit
    : muiRendererKit

function HostForm(): ReactNode {
  const [step, setStep] = useState<JsonValue>('About you')
  const [data, setData] = useState<FormData>({})
  return (
    <>
      <button type="button" onClick={() => setStep('Experience and interests')}>
        Host: show Experience
      </button>
      <FormRenderer
        document={jobApplication}
        kit={kit}
        data={data}
        context={{ step }}
        navigation={{ onNavigate: setStep }}
        onChange={(address, value) => setData((previous) => applyChange(previous, address, value))}
      />
    </>
  )
}

const host = document.getElementById('host')
if (!host) throw new Error('Missing #host')
createRoot(host).render(
  <StrictMode>
    <HostForm />
  </StrictMode>,
)
