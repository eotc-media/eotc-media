"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Placement {
  id: number
  position: number
  section: { id: number; nameEnglish: string; isHidden: boolean }
}

interface SectionOption {
  id: number
  nameEnglish: string
}

interface TextPlacementsProps {
  textId: number
  placements: Placement[]
  sections: SectionOption[]
}

// Where one text stands: each section it appears in, at what position. A
// shared entry (said in several anaphoras) is one text with several rows
// here, so a correction to the text reaches all of them.
export function TextPlacements({ textId, placements: initial, sections }: TextPlacementsProps) {
  const router = useRouter()
  const [placements, setPlacements] = useState<Placement[]>(initial)
  const [positions, setPositions] = useState<Record<number, string>>(
    Object.fromEntries(initial.map((p) => [p.id, String(p.position)]))
  )
  const [busy, setBusy] = useState(false)
  const [newSection, setNewSection] = useState("")
  const [newPosition, setNewPosition] = useState("")

  const savePosition = async (p: Placement) => {
    const value = Number(positions[p.id])
    if (positions[p.id] === "" || !(value >= 0)) {
      toast.error("Position must be a number, 0 or more")
      return
    }
    if (value === p.position) return
    setBusy(true)
    try {
      const res = await fetch(`/api/liturgy/admin/placements/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ position: value }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not move the entry")
        return
      }
      setPlacements((list) => list.map((x) => (x.id === p.id ? data.placement : x)))
      toast.success("Position saved")
    } finally {
      setBusy(false)
    }
  }

  const remove = async (p: Placement) => {
    const last = placements.length === 1
    const ok = window.confirm(
      last
        ? "This is the only place the text stands. Removing it deletes the text. Continue?"
        : `Remove this text from ${p.section.nameEnglish}? It stays in the other sections.`
    )
    if (!ok) return
    setBusy(true)
    try {
      const res = await fetch(`/api/liturgy/admin/placements/${p.id}`, { method: "DELETE" })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not remove the entry")
        return
      }
      if (data.textDeleted) {
        toast.success("Text deleted")
        router.push("/liturgy/admin/texts")
        router.refresh()
        return
      }
      setPlacements((list) => list.filter((x) => x.id !== p.id))
      toast.success(`Removed from ${p.section.nameEnglish}`)
    } finally {
      setBusy(false)
    }
  }

  const add = async () => {
    const value = Number(newPosition)
    if (!newSection || newPosition === "" || !(value >= 0)) {
      toast.error("Pick a section and a position")
      return
    }
    setBusy(true)
    try {
      const res = await fetch("/api/liturgy/admin/placements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionId: parseInt(newSection), textId, position: value }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not add the entry")
        return
      }
      setPlacements((list) => [...list, data.placement])
      setPositions((map) => ({ ...map, [data.placement.id]: String(data.placement.position) }))
      setNewSection("")
      setNewPosition("")
      toast.success(`Added to ${data.placement.section.nameEnglish}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appears in</CardTitle>
        <CardDescription>
          {placements.length > 1
            ? `This text stands in ${placements.length} places. A change to the text above shows in all of them.`
            : "The sections this text stands in, and where. Decimals fit an entry between two others, such as 170.5."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {placements.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium">{p.section.nameEnglish}</div>
              {p.section.isHidden && (
                <div className="text-xs text-muted-foreground">Hidden from readers</div>
              )}
            </div>
            <Input
              type="number"
              step="any"
              min="0"
              value={positions[p.id] ?? ""}
              onChange={(e) => setPositions((map) => ({ ...map, [p.id]: e.target.value }))}
              onBlur={() => savePosition(p)}
              disabled={busy}
              className="w-[120px]"
              aria-label={`Position in ${p.section.nameEnglish}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(p)}
              disabled={busy}
              aria-label={`Remove from ${p.section.nameEnglish}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="flex items-center gap-2 border-t pt-3">
          <Select value={newSection} onValueChange={setNewSection} disabled={busy}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Add to another section" />
            </SelectTrigger>
            <SelectContent>
              {sections.map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.nameEnglish}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            step="any"
            min="0"
            placeholder="Position"
            value={newPosition}
            onChange={(e) => setNewPosition(e.target.value)}
            disabled={busy}
            className="w-[120px]"
          />
          <Button type="button" variant="outline" onClick={add} disabled={busy}>
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
