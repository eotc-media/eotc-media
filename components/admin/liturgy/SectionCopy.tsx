"use client"

import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SectionCopyProps {
  sectionId: number
  sections: { id: number; nameEnglish: string }[]
}

// Starts an anaphora from another section's entries: the same texts, added
// after this section's last entry, 10 apart, so its own prayers can be fitted
// in between them.
export function SectionCopy({ sectionId, sections }: SectionCopyProps) {
  const [from, setFrom] = useState("")
  const [busy, setBusy] = useState(false)

  const copy = async () => {
    if (!from) return
    const source = sections.find((s) => s.id.toString() === from)
    if (!window.confirm(`Add every entry of ${source?.nameEnglish} to the end of this section?`)) return
    setBusy(true)
    try {
      const res = await fetch(`/api/liturgy/admin/sections/${sectionId}/copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromSectionId: parseInt(from) }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not add the entries")
        return
      }
      toast.success(`Added ${data.added} entries`)
      setFrom("")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add entries from another section</CardTitle>
        <CardDescription>
          The texts are shared, not copied: a correction in one place shows in both.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-2">
        <Select value={from} onValueChange={setFrom} disabled={busy}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Pick a section" />
          </SelectTrigger>
          <SelectContent>
            {sections
              .filter((s) => s.id !== sectionId)
              .map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.nameEnglish}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" onClick={copy} disabled={busy || !from}>
          Add entries
        </Button>
      </CardContent>
    </Card>
  )
}
