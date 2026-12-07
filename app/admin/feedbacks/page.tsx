import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Card, CardContent } from "@/components/ui/card"

export default async function AdminFeedbacksPage() {
  const feedbacks = await prisma.contactUs.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-4">
      <PageHeader title="Feedbacks" description={`${feedbacks.length.toLocaleString()} messages`} />

      {feedbacks.length === 0 && (
        <p className="text-sm text-muted-foreground">No feedbacks yet.</p>
      )}

      <div className="space-y-3">
        {feedbacks.map(f => (
          <Card key={f.id}>
            <CardContent className="p-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                    {(f.name || f.user?.name || f.email || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{f.name || f.user?.name || "Anonymous"}</p>
                    {(f.email || f.user?.email) && <p className="text-xs text-muted-foreground">{f.email || f.user?.email}</p>}
                    {f.phone && <p className="text-xs text-muted-foreground">{f.phone}</p>}
                  </div>
                </div>
                <span className="flex-shrink-0 text-xs text-muted-foreground">
                  {new Date(f.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{f.message}</p>
              {(f.pageUrl || f.user || f.device || f.locale) && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
                  {f.pageUrl && (
                    <span className="min-w-0">
                      Sent from{" "}
                      <Link href={f.pageUrl} target="_blank" className="font-medium text-primary hover:underline">
                        {f.pageTitle?.replace(/\s*\|\s*EOTC Media$/, "") || f.pageUrl}
                      </Link>
                      {f.pageTitle && <span className="ml-1 opacity-70">({f.pageUrl})</span>}
                    </span>
                  )}
                  {f.user && <span>Signed in as {f.user.name || f.user.email}</span>}
                  {f.device && <span>{f.device}</span>}
                  {f.locale && <span>{f.locale === "am" ? "Amharic" : f.locale === "en" ? "English" : f.locale}</span>}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
