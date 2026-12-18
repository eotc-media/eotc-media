import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { TextForm } from "@/components/admin/liturgy/forms/TextForm"
import { TextPlacements } from "@/components/admin/liturgy/TextPlacements"

export const dynamic = "force-dynamic"

interface EditTextPageProps {
  params: Promise<{ id: string }>
}

async function getText(id: number) {
  return prisma.ltLiturgicalText.findUnique({
    where: { id },
    include: {
      placements: {
        orderBy: [{ section: { orderIndex: "asc" } }, { position: "asc" }],
        select: {
          id: true,
          position: true,
          section: { select: { id: true, nameEnglish: true, isHidden: true } },
        },
      },
    },
  })
}

export default async function EditTextPage({ params }: EditTextPageProps) {
  const { id } = await params
  const textId = parseInt(id)

  if (isNaN(textId)) {
    notFound()
  }

  const [text, sections] = await Promise.all([
    getText(textId),
    prisma.ltSection.findMany({
      orderBy: { orderIndex: "asc" },
      select: { id: true, nameEnglish: true },
    }),
  ])

  if (!text) {
    notFound()
  }

  const { placements, ...initialData } = text

  return (
    <div>
      <div className="mx-auto max-w-3xl space-y-6">
        <TextForm initialData={initialData} />
        <TextPlacements textId={text.id} placements={placements} sections={sections} />
      </div>
    </div>
  )
}
