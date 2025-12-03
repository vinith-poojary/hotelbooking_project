/**
 * components/AddOnsSelector.tsx
 * Compact selector for booking add-ons (upsells) with per-stay quantity where relevant.
 * Emits updated selections for parent-controlled pricing.
 */

import { useMemo } from 'react'
import type { AddOn } from '../data/addOns'
import { ADD_ONS } from '../data/addOns'
import type { AddOnContext, AddOnSelection } from '../utils/addons'
import { lineTotalINR, lineUnits } from '../utils/addons'
import QuantityInput from './QuantityInput'
import { formatINR } from '../utils/format'

/** Props for AddOnsSelector. */
export interface AddOnsSelectorProps {
  /** Current selections, controlled by parent. */
  selections: AddOnSelection[]
  /** Booking context (nights, rooms, guests) for unit calculation. */
  context: AddOnContext
  /** Called when selections change. */
  onChange: (next: AddOnSelection[]) => void
  /** Optional custom catalog; defaults to ADD_ONS. */
  catalog?: AddOn[]
}

/** Renders a list of add-ons with checkbox or per-stay quantity control. */
export default function AddOnsSelector({
  selections,
  context,
  onChange,
  catalog = ADD_ONS,
}: AddOnsSelectorProps) {
  /** Converts selections to a quick lookup. */
  const selMap = useMemo(() => {
    const m = new Map<string, number>()
    for (const s of selections) m.set(s.id, s.unit)
    return m
  }, [selections])

  function setUnit(id: string, unit: number) {
    const next = [...selections]
    const idx = next.findIndex(s => s.id === id)
    if (unit <= 0) {
      // remove when unit is zero to keep payload minimal
      if (idx >= 0) next.splice(idx, 1)
    } else if (idx >= 0) {
      next[idx] = { id, unit }
    } else {
      next.push({ id, unit })
    }
    onChange(next)
  }

  function toggle(id: string, checked: boolean, perStay: boolean) {
    // For perStay, default to 1 when checked; for others also 1, but hidden unit
    setUnit(id, checked ? 1 : 0)
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
      <h3 className="font-medium text-slate-900">Add-ons</h3>
      <p className="text-sm text-slate-700">
        Enhance your stay with optional services.
      </p>

      <div className="space-y-3">
        {catalog.map(item => {
          const isPerStay = item.billing === 'perStay'
          const currentUnit = selMap.get(item.id) ?? 0
          const checked = currentUnit > 0
          const units = lineUnits(item.billing, context)
          const linePrice = checked ? lineTotalINR(item, { id: item.id, unit: currentUnit }, context) : 0

          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-md border border-slate-200 p-3"
            >
              <div className="flex-1 min-w-0">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 flex-shrink-0"
                    checked={checked}
                    onChange={e => toggle(item.id, e.target.checked, isPerStay)}
                    aria-label={`Toggle ${item.name}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-900 font-medium break-words">{item.name}</div>
                    {item.description && (
                      <div className="text-sm text-slate-700 break-words">{item.description}</div>
                    )}
                    <div className="text-xs text-slate-600">
                      {item.billing === 'perStay' && 'Per stay'}
                      {item.billing === 'perNightPerGuest' && 'Per guest • per night'}
                      {item.billing === 'perNightPerRoom' && 'Per room • per night'}
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="text-sm text-slate-700">
                  {formatINR(item.priceINR)}
                  <span className="text-xs text-slate-500">
                    {item.billing === 'perStay' ? ' / stay' : ' / unit'}
                  </span>
                </div>

                {isPerStay ? (
                  <QuantityInput
                    label="Trips"
                    value={currentUnit}
                    min={0}
                    max={4}
                    onChange={v => setUnit(item.id, Math.max(0, Math.min(4, v)))}
                  />
                ) : (
                  <div className="text-xs text-slate-600">
                    Units: <span className="font-medium">{units}</span>
                  </div>
                )}

                {checked && (
                  <div className="text-sm font-semibold text-slate-900">
                    {formatINR(linePrice)}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
