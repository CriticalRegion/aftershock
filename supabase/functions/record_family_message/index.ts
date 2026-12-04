// POST RecordFamilyMessageArgs -> { ok: true, familyMessage: FamilyMessage }  (contracts/types.ts)
// Called by the roll-call agent's client tool record_family_message in the browser.
import { serve } from '../_shared/haven.ts'

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

serve(async (sb, a) => {
  const residentId = text(a.residentId, 20)
  const message = text(a.message, 500)
  if (!residentId) throw new Error('residentId required')
  if (!message) throw new Error('message required')

  const { data, error } = await sb.from('family_messages').insert({
    resident_id: residentId, contact_name: text(a.contactName, 100), relationship: text(a.relationship, 50),
    message, language: text(a.language, 8) || 'en',
  }).select().single()
  if (error) throw new Error(error.message)

  return {
    ok: true,
    familyMessage: {
      id: data.id, residentId: data.resident_id, contactName: data.contact_name, relationship: data.relationship,
      message: data.message, language: data.language, at: data.at,
    },
  }
})
