// This experiment's own pretend database: one connector and its details.
// Change any text here and the page updates. Nothing is sent anywhere.

// The three credentials, in the order they show on the page.
// `key` is the name the code uses; `label` is what people read.
// `isSecret: true` hides the value behind dots until you edit it.
export type CredentialKey = 'clientId' | 'publicKey' | 'privateKey'

export type CredentialField = {
  key: CredentialKey
  label: string
  isSecret: boolean
}

export const credentialFields: CredentialField[] = [
  { key: 'clientId', label: 'ID', isSecret: false },
  { key: 'publicKey', label: 'Public key', isSecret: false },
  { key: 'privateKey', label: 'Private key', isSecret: true },
]

// The saved value of each credential (all made-up values).
export type Credentials = Record<CredentialKey, string>

export const initialCredentials: Credentials = {
  clientId: 'acme-lms-4821',
  publicKey: 'pk_live_7Hq2vXk9LmPz3RtW',
  privateKey: 'sk_live_93jdKf02LxQmZ8vB',
}

// TWEAK: status — try 'connected', 'syncing' or 'error' to see the other badge colours.
export type ConnectorStatus = 'connected' | 'syncing' | 'error'

export const connector = {
  name: 'Acme LMS',
  // The letters shown in the square "logo".
  initials: 'AL',
  status: 'connected' as ConnectorStatus,
  summary:
    'Syncs classes, rosters and grades between Acme LMS and your account every night, so teachers see the same students in both places.',
  // Small facts shown under the summary.
  facts: [
    { label: 'Last sync', value: 'Today, 2:14 AM' },
    { label: 'Records synced', value: '12,480' },
    { label: 'Connected by', value: 'Alex Rivera' },
  ],
}
