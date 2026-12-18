import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { SectionForm } from "@/components/admin/liturgy/forms/SectionForm"
import { SectionCopy } from "@/components/admin/liturgy/SectionCopy"

export const dynamic = "force-dynamic"

interface EditSectionPageProps {
  params: Promise<{ id: string }>
}

async function getSection(id: number) {
  const section = await prisma.ltSection.findUnique({
    where: { id },
  })

  return section
}

export default async function EditSectionPage({ params }: EditSectionPageProps) {
  const { id } = await params
  const sectionId = parseInt(id)

  if (isNaN(sectionId)) {
    notFound()
  }

  const [section, sections] = await Promise.all([
    getSection(sectionId),
    prisma.ltSection.findMany({
      orderBy: { orderIndex: "asc" },
      select: { id: true, nameEnglish: true },
    }),
  ])

  if (!section) {
    notFound()
  }

  return (
    <div>
      <div className="mx-auto max-w-2xl space-y-6">
        <SectionForm initialData={section} />
        <SectionCopy sectionId={section.id} sections={sections} />
      </div>
    </div>
  )
}
