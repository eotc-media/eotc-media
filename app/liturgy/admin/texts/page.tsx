"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Plus, Pencil, Trash2, ArrowUpDown } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/admin/shared/DataTable"
import { DeleteDialog } from "@/components/admin/shared/DeleteDialog"
import { TextForm } from "@/components/admin/liturgy/forms/TextForm"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// One row per entry: a text shared by several anaphoras has a row in each.
interface LiturgicalText {
  id: number
  entryId: number
  sectionId: number
  roleId: number
  orderIndex: number
  kind: string
  preview: string
  placementCount: number
  remark: string | null
  audioGeezFilePath: string | null
  audioEzilFilePath: string | null
  audioArarayFilePath: string | null
  createdAt: string
  updatedAt: string
  section: {
    id: number
    nameEnglish: string
    isHidden: boolean
  }
  role: {
    id: number
    roleKey: string
    nameEnglish: string
  }
}

export default function TextsPage() {
  const router = useRouter()
  const [texts, setTexts] = useState<LiturgicalText[]>([])
  const [isLoading, setIsLoading] = useState(true)
  // The entry (placement) to take out of its section.
  const [deleteEntry, setDeleteEntry] = useState<LiturgicalText | null>(null)
  const [sectionFilter, setSectionFilter] = useState<string>("all")
  const [isDeleting, setIsDeleting] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const fetchTexts = async () => {
    try {
      // No limit: the table pages in the browser, and a fixed window hid texts
      // that fell outside it — a newly saved one looked like it had not saved.
      // Highest order index first, so the end of a section — where new texts
      // are added — is the first thing on screen.
      const response = await fetch("/api/liturgy/admin/texts?sortOrder=desc")
      const data = await response.json()

      if (response.ok) {
        setTexts(data.texts)
      } else {
        toast.error(data.error || "Failed to fetch texts")
      }
    } catch (error) {
      toast.error("Failed to fetch texts")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTexts()
  }, [])

  const handleDelete = async () => {
    if (!deleteEntry) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/liturgy/admin/placements/${deleteEntry.entryId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(
          data.textDeleted ? "Text deleted" : "Removed from this section; it stays in the others"
        )
        fetchTexts()
      } else {
        toast.error(data.error || "Failed to delete text")
      }
    } catch (error) {
      toast.error("Failed to delete text")
    } finally {
      setIsDeleting(false)
      setDeleteEntry(null)
    }
  }

  const sectionOptions = Array.from(
    new Map(texts.map((t) => [t.section.id, t.section])).values()
  ).sort((a, b) => a.nameEnglish.localeCompare(b.nameEnglish))

  const shown =
    sectionFilter === "all" ? texts : texts.filter((t) => t.sectionId.toString() === sectionFilter)

  const truncateText = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + "..."
  }

  const columns: ColumnDef<LiturgicalText>[] = [
    {
      accessorKey: "orderIndex",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.getValue("orderIndex")}</div>
      ),
    },
    {
      accessorKey: "section",
      header: "Section",
      cell: ({ row }) => {
        const section = row.original.section
        return (
          <div className="max-w-[200px]">
            <div className="font-medium">{section.nameEnglish}</div>
            {section.isHidden && (
              <div className="text-xs text-muted-foreground">Hidden from readers</div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => {
        const role = row.original.role
        return (
          <Badge variant="outline">
            {role.nameEnglish}
          </Badge>
        )
      },
    },
    {
      // The Ge'ez is the original, and the line an admin recognises. The
      // preview showed the English translation, which meant finding a text
      // by reading a translation of it.
      accessorKey: "preview",
      header: "Text preview",
      cell: ({ row }) => (
        <div className="max-w-[360px] text-sm text-foreground">
          {truncateText(row.getValue("preview") || "")}
        </div>
      ),
    },
    {
      id: "kind",
      header: "Kind",
      cell: ({ row }) =>
        row.original.kind === "reading" ? (
          <Badge variant="outline" className="text-sky-700 border-sky-300">
            Reading
          </Badge>
        ) : (
          <span className="text-sm text-muted-foreground">Melody</span>
        ),
    },
    {
      id: "shared",
      header: "Sections",
      cell: ({ row }) => {
        const n = row.original.placementCount
        return n > 1 ? (
          <Badge variant="outline" title="Editing the text changes it in every section">
            In {n}
          </Badge>
        ) : null
      },
    },
    {
      id: "remark",
      header: "Remark",
      cell: ({ row }) => {
        const remark = row.original.remark
        return remark ? (
          <Badge variant="outline" className="text-amber-600 border-amber-300">
            Has remark
          </Badge>
        ) : null
      },
    },
    {
      id: "audio",
      header: "Audio",
      cell: ({ row }) => {
        const text = row.original
        const hasAudio =
          text.audioGeezFilePath || text.audioEzilFilePath || text.audioArarayFilePath
        return hasAudio ? (
          <Badge variant="default">Has audio</Badge>
        ) : (
          <Badge variant="secondary">No audio</Badge>
        )
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const text = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => router.push(`/liturgy/admin/texts/${text.id}/edit`)}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setDeleteEntry(text)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {text.placementCount > 1 ? "Remove from this section" : "Delete"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Liturgical texts</h1>
            <p className="text-muted-foreground">
              Manage liturgical text content with multilingual support
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add text
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Select value={sectionFilter} onValueChange={setSectionFilter}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="All sections" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sections</SelectItem>
              {sectionOptions.map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.nameEnglish}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DataTable
          columns={columns}
          data={shown}
          searchKey="preview"
          searchPlaceholder="Search by text content..."
          isLoading={isLoading}
        />
      </div>

      <DeleteDialog
        open={deleteEntry !== null}
        onOpenChange={(open) => !open && setDeleteEntry(null)}
        onConfirm={handleDelete}
        title={deleteEntry && deleteEntry.placementCount > 1 ? "Remove from this section" : "Delete liturgical text"}
        description={
          deleteEntry && deleteEntry.placementCount > 1
            ? `This takes the entry out of ${deleteEntry.section.nameEnglish} only. The text stays in its other ${deleteEntry.placementCount - 1} section(s).`
            : "Are you sure you want to delete this text? This action cannot be undone."
        }
        isLoading={isDeleting}
      />

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create liturgical text</DialogTitle>
          </DialogHeader>
          <TextForm
            inModal
            onSuccess={() => {
              setIsCreateModalOpen(false)
              fetchTexts()
            }}
            onCancel={() => setIsCreateModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
