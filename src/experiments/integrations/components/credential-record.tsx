import { Button } from '@ui-sdk/react/button'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { PencilIcon } from 'lucide-react'

// TWEAK: secretMask — what a secret value looks like when it isn't being edited.
const secretMask = '••••••••••••••••'

// One credential (like "Public key"). It has two looks:
//  1. Record:  the label, the value as plain text, and a pencil button.
//  2. Editing: after the pencil is pressed, the value becomes a text field.
// This component does NOT save anything. It only reports each keystroke up to the
// page (`onValueChange`), and the page's single Save button saves everything at once.
export function CredentialRecord({
  label,
  value,
  isSecret,
  isEditing,
  onStartEditing,
  onValueChange,
}: {
  label: string
  value: string
  isSecret: boolean
  isEditing: boolean
  onStartEditing: () => void
  onValueChange: (newValue: string) => void
}) {
  // --- Look 2: editing ---
  // ui-sdk's Field links the label to the input (click the label = focus the input),
  // and ui-sdk's Input is a native <input> that reports changes with onValueChange.
  if (isEditing) {
    return (
      <Field className="flex flex-col gap-1.5">
        <FieldLabel className="text-xs text-muted-foreground">{label}</FieldLabel>
        <Input
          value={value}
          onValueChange={(newValue) => onValueChange(newValue)}
          // Jump straight into the field after the pencil is pressed.
          autoFocus
          spellCheck={false}
          autoComplete="off"
          className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </Field>
    )
  }

  // --- Look 1: record ---
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {/* Same height as the input above, so the layout doesn't jump when switching. */}
      <div className="flex h-9 items-center gap-2">
        <span className="truncate font-mono text-sm">{isSecret ? secretMask : value}</span>
        {/* ui-sdk's Button: a native <button> that's easy to style. */}
        <Button
          aria-label={`Edit ${label}`}
          onClick={onStartEditing}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <PencilIcon className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
