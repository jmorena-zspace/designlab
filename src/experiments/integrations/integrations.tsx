import { useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { toast } from 'sonner'
import { InfoExplainer } from '@/components/info/info-explainer'
import { ConnectorHeader } from './components/connector-header'
import { ConnectorSummary } from './components/connector-summary'
import { CredentialRecord } from './components/credential-record'
import {
  connector,
  credentialFields,
  initialCredentials,
  type CredentialKey,
  type Credentials,
} from './data/connector'

// TWEAK: fakeSaveDelayMs — how long the pretend "save to server" takes (try 0 to 3000).
const fakeSaveDelayMs = 800

// Experiment: Integrations
// One connector's page: name + status, a summary, and its credentials.
// Each credential has a pencil that turns it into a text field, and ONE Save
// button saves every edited credential together.
export default function IntegrationsExperiment() {
  // Two copies of the credentials:
  //  - savedCredentials: what's "on the server" (only changes when Save is pressed)
  //  - draftCredentials: what's on screen, changes with every keystroke
  const [savedCredentials, setSavedCredentials] = useState<Credentials>(initialCredentials)
  const [draftCredentials, setDraftCredentials] = useState<Credentials>(initialCredentials)

  // Which credentials are currently showing a text field (pencil was pressed).
  const [editingKeys, setEditingKeys] = useState<CredentialKey[]>([])

  // The Save bar only appears once at least one field is open.
  const isEditing = editingKeys.length > 0
  // Save only makes sense if something is actually different from the saved values.
  const hasChanges = credentialFields.some((field) => draftCredentials[field.key] !== savedCredentials[field.key])

  function startEditing(key: CredentialKey) {
    setEditingKeys((currentKeys) => [...currentKeys, key])
  }

  function updateDraft(key: CredentialKey, newValue: string) {
    setDraftCredentials((currentDraft) => ({ ...currentDraft, [key]: newValue }))
  }

  // Global save: copy the whole draft into "saved" and close every field.
  // Returning a Promise makes ui-sdk's Button show its pending state until it finishes.
  async function saveAll() {
    await new Promise((resolve) => setTimeout(resolve, fakeSaveDelayMs))
    setSavedCredentials(draftCredentials)
    setEditingKeys([])
    toast.success('Credentials saved')
  }

  // Throw away every unsaved edit and close every field.
  function cancelAll() {
    setDraftCredentials(savedCredentials)
    setEditingKeys([])
  }

  return (
    // TWEAK: max-w-2xl sets how wide the page content gets.
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col gap-10 px-6 py-16 pb-32">
      <ConnectorHeader name={connector.name} initials={connector.initials} status={connector.status} />

      <ConnectorSummary summary={connector.summary} facts={connector.facts} />

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold">Credentials</h2>
        {/* Two columns on wider screens, one on phones.
            TWEAK: sm:grid-cols-2 — change to 3 to put all three side by side. */}
        <div className="grid gap-x-8 gap-y-5 rounded-xl border p-5 sm:grid-cols-2">
          {credentialFields.map((field) => (
            <CredentialRecord
              key={field.key}
              label={field.label}
              value={draftCredentials[field.key]}
              isSecret={field.isSecret}
              isEditing={editingKeys.includes(field.key)}
              onStartEditing={() => startEditing(field.key)}
              onValueChange={(newValue) => updateDraft(field.key, newValue)}
            />
          ))}
        </div>
      </section>

      {/* The page-wide Save bar, stuck to the bottom of the screen while editing. */}
      {isEditing && (
        <div className="fixed inset-x-0 bottom-0 border-t bg-background/90 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-6 py-3">
            <span className="text-sm text-muted-foreground">
              {hasChanges ? 'You have unsaved changes' : 'No changes yet'}
            </span>
            <div className="flex gap-2">
              <Button
                onClick={cancelAll}
                className="h-9 rounded-md border px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Cancel
              </Button>
              {/* data-pending / data-disabled are attributes ui-sdk adds; Tailwind styles them. */}
              <Button
                onClick={saveAll}
                disabled={!hasChanges}
                pendingAnnouncement="Saving"
                className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:opacity-50 data-pending:opacity-70"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <InfoExplainer title="How the integrations page is built">
        <p>
          <strong>The idea:</strong> a settings page for one connector. It shows the connector's status, a
          summary, and its credentials. Press a pencil to edit a credential; one Save button at the bottom saves
          all of them together.
        </p>
        <p>
          <strong>Built with:</strong> ui-sdk (<code>@ui-sdk/react</code>): <code>Button</code> for the pencils,
          Save and Cancel, and <code>Field</code> + <code>Input</code> for the text fields. ui-sdk is unstyled, so
          Tailwind does all the looks. Icons are lucide; the "saved" message is a sonner toast.
        </p>
        <p>
          <strong>Key steps:</strong> the page keeps two copies of the credentials, <em>saved</em> and{' '}
          <em>draft</em>. Typing only changes the draft. Each <code>CredentialRecord</code> just reports changes
          up to the page, and never saves by itself. Save copies the draft into saved and closes every field;
          Cancel copies saved back over the draft. Save stays disabled until the draft differs from saved, and
          because its click returns a Promise, ui-sdk's Button stays "pending" until the fake save finishes.
        </p>
        <p>
          <strong>Values to tweak:</strong> <code>fakeSaveDelayMs</code> at the top of{' '}
          <code>integrations.tsx</code>, <code>secretMask</code> in <code>components/credential-record.tsx</code>,
          the badge colours in <code>components/connector-header.tsx</code>, and the connector, status and
          credentials in <code>data/connector.ts</code>.
        </p>
      </InfoExplainer>
    </main>
  )
}
