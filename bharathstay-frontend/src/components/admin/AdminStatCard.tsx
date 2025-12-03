/**
 * components/admin/AdminStatCard.tsx
 * Small KPI card with icon, title, value, and description.
 */

import React from 'react'

interface Props {
  /** Card title label. */
  title: string
  /** Big value string. */
  value: string
  /** Short helper/descriptor. */
  description?: string
  /** Optional icon node (e.g., lucide icon). */
  icon?: React.ReactNode
}

/** AdminStatCard shows a compact KPI with high contrast and simple layout. */
export default function AdminStatCard({ title, value, description, icon }: Props) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-slate-700">{title}</div>
        {icon}
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
      {description && <div className="mt-1 text-xs text-slate-600">{description}</div>}
    </div>
  )
}
