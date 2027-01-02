"use client"

// Phone and tablet navigation: a tab bar along the bottom of the screen with
// the four most used sections and "More", which opens a sheet with the rest,
// the account links and the language switch. Hidden from lg up, where the top
// navbar shows every section.
//
// The bar marks itself with data-bottom-nav; globals.css uses that to give the
// page room at the bottom (--bottom-nav-h) so nothing sits under the bar.

import Link from "@/components/NoPrefetchLink"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useSession, signOut } from "next-auth/react"
import {
  House,
  BookOpen,
  Music,
  Church,
  LayoutGrid,
  MessageSquare,
  BookMarked,
  CalendarDays,
  HelpCircle,
  User,
  Settings,
  LogOut,
  X,
  Languages,
  type LucideIcon,
} from "lucide-react"
import { useLocale } from "@/lib/i18n/LocaleContext"

type Tab = { href: string; prefix?: string; label: string; icon: LucideIcon }

const MORE_PREFIXES = ["/sermons", "/books", "/quiz", "/reading-plan", "/profile"]
// A Bible chapter (/bible/<language>/<version>/<book>/<chapter>) or a book
// being read (/books/<slug>/read).
const READING_PAGE = /^\/bible\/[^/]+\/[^/]+\/[^/]+\/[^/]+|^\/books\/[^/]+\/read/

export default function BottomNav() {
  const { t, locale, setLocale } = useLocale()
  const pathname = usePathname() ?? "/"
  const router = useRouter()
  const { data: session } = useSession()
  const user = session?.user || null
  // The sheet belongs to the page it was opened on, so moving to another page
  // closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const moreOpen = openOn === pathname
  const setMoreOpen = (open: boolean) => setOpenOn(open ? pathname : null)

  // On reading pages that have their own bar along the bottom (the Bible's
  // chapter bar, a book's audio player), the tab bar slides away while the
  // reader scrolls down and comes back on a scroll up or at the page's end,
  // as reading apps do, so two bars are not stacked while reading.
  const readingPage = READING_PAGE.test(pathname)
  const [scrolledAway, setScrolledAway] = useState(false)
  const hidden = readingPage && scrolledAway && !moreOpen
  useEffect(() => {
    if (!readingPage) return
    let last = window.scrollY
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const y = window.scrollY
        const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 24
        if (y < 64 || atEnd) setScrolledAway(false)
        else if (y - last > 6) setScrolledAway(true)
        else if (last - y > 6) setScrolledAway(false)
        last = y
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      setScrolledAway(false)
    }
  }, [readingPage, pathname])

  useEffect(() => {
    if (!moreOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null)
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener("keydown", onKey)
    }
  }, [moreOpen])

  const tabs: Tab[] = [
    { href: "/", label: t("nav_home"), icon: House },
    { href: "/bible/amharic/1954/1/1", prefix: "/bible", label: t("nav_bible"), icon: BookOpen },
    { href: "/liturgy", prefix: "/liturgy", label: t("nav_liturgy"), icon: Church },
    { href: "/hymns", prefix: "/hymns", label: t("nav_hymns"), icon: Music },
  ]

  const tabActive = (tab: Tab) =>
    tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.prefix ?? tab.href)
  const moreActive = moreOpen || MORE_PREFIXES.some(p => pathname.startsWith(p))

  const sections: Tab[] = [
    { href: "/sermons", label: t("nav_sermons"), icon: MessageSquare },
    { href: "/books", label: t("nav_books"), icon: BookMarked },
    ...(user ? [{ href: "/reading-plan", label: t("nav_reading_plan"), icon: CalendarDays }] : []),
    { href: "/quiz", label: t("nav_quiz"), icon: HelpCircle },
  ]

  const roles = (user as { roles?: string[] } | null)?.roles ?? []
  const has = (extra: string) => roles.some(r => ["super_admin", "admin", extra].includes(r))
  const adminLinks = [
    { href: "/admin", label: t("nav_main_admin"), show: has("admin") },
    { href: "/liturgy/admin", label: t("nav_liturgy_admin"), show: has("liturgy_admin") },
    { href: "/hymns/admin", label: t("nav_hymn_admin"), show: has("hymn_admin") },
    { href: "/sermons/admin", label: t("nav_sermon_admin"), show: has("sermon_admin") },
    { href: "/books/admin", label: t("nav_book_admin"), show: has("book_admin") },
    { href: "/quiz/admin", label: t("nav_quiz_admin"), show: has("quiz_admin") },
  ].filter(l => l.show)

  const handleLogout = async () => {
    setMoreOpen(false)
    await signOut({ redirect: false })
    router.push("/")
  }

  return (
    <>
      {/* ── More sheet ─────────────────────────────────────── */}
      <div
        className={`fixed inset-0 z-[55] bg-slate-900/30 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          moreOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMoreOpen(false)}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("nav_more")}
        aria-hidden={!moreOpen}
        inert={!moreOpen}
        className={`fixed inset-x-0 z-[56] mx-auto max-w-lg px-2 transition-all duration-300 ease-out lg:hidden ${
          moreOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
        style={{ bottom: "calc(var(--bottom-nav-h, 0px) + 0.5rem)" }}
      >
        <div className="max-h-[calc(100dvh-var(--bottom-nav-h,0px)-5.5rem)] overflow-y-auto rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/15">
          <div className="flex items-center justify-between px-5 pt-4 pb-1">
            <span className="text-sm font-semibold text-slate-900">{t("nav_more")}</span>
            <button
              onClick={() => setMoreOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label={t("nav_close")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sections */}
          <div className={`grid gap-2 px-3 pt-2 pb-3 ${sections.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
            {sections.map(s => {
              const active = pathname.startsWith(s.href)
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center transition-colors active:scale-[0.97] ${
                    active ? "bg-blue-50" : "hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                      active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <s.icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className={`text-[12px] leading-tight font-medium ${active ? "text-blue-700" : "text-slate-700"}`}>
                    {s.label}
                  </span>
                </Link>
              )
            })}
          </div>

          <div className="mx-4 border-t border-slate-100" />

          {/* Account */}
          <div className="px-2 py-2">
            {user ? (
              <>
                <Link
                  href="/profile"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50"
                >
                  <Image
                    src={user.image ? `/api/main/profile/pictures/${user.image}` : "/images/placeholders/profile-default.jpg"}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
                    unoptimized
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">{user.name}</span>
                    <span className="block truncate text-xs text-slate-500">{t("nav_profile")}</span>
                  </span>
                  <User className="h-4 w-4 text-slate-400" />
                </Link>
                {adminLinks.map(l => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    {l.label}
                  </Link>
                ))}
              </>
            ) : (
              <Link
                href="/auth/login"
                className="flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                {t("nav_signin")}
              </Link>
            )}
          </div>

          <div className="mx-4 border-t border-slate-100" />

          {/* Language */}
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <span className="flex items-center gap-2 text-sm text-slate-700">
              <Languages className="h-4 w-4 text-slate-400" />
              {t("nav_language")}
            </span>
            <div className="flex rounded-full bg-slate-100 p-0.5 text-xs font-semibold">
              {(["am", "en"] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  className={`rounded-full px-3 py-1.5 transition-all ${
                    locale === l ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  {l === "am" ? "አማርኛ" : "English"}
                </button>
              ))}
            </div>
          </div>

          {user && (
            <>
              <div className="mx-4 border-t border-slate-100" />
              <div className="px-2 py-2">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  {t("nav_signout")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Tab bar ────────────────────────────────────────── */}
      <nav
        data-bottom-nav
        data-hidden={hidden ? "" : undefined}
        aria-label="Main"
        className={`fixed inset-x-0 bottom-0 border-t border-slate-200/70 bg-white/90 backdrop-blur-xl backdrop-saturate-150 transition-transform duration-300 ease-out lg:hidden ${
          moreOpen ? "z-[57]" : "z-40"
        } ${hidden ? "translate-y-full" : "translate-y-0"}`}
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
          paddingLeft: "env(safe-area-inset-left)",
          paddingRight: "env(safe-area-inset-right)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-lg items-stretch">
          {tabs.map(tab => (
            <TabButton key={tab.href} href={tab.href} label={tab.label} icon={tab.icon} active={!moreOpen && tabActive(tab)} />
          ))}
          <TabButton
            label={t("nav_more")}
            icon={LayoutGrid}
            active={moreActive}
            onClick={() => setMoreOpen(!moreOpen)}
            expanded={moreOpen}
          />
        </div>
      </nav>
    </>
  )
}

function TabButton({
  href,
  label,
  icon: Icon,
  active,
  onClick,
  expanded,
}: {
  href?: string
  label: string
  icon: LucideIcon
  active: boolean
  onClick?: () => void
  expanded?: boolean
}) {
  const inner = (
    <>
      <span
        className={`flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
          active ? "bg-blue-100/80 text-blue-700" : "text-slate-500 group-active:bg-slate-100"
        }`}
      >
        <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.8} />
      </span>
      <span
        className={`whitespace-nowrap px-0.5 text-[11px] leading-none tracking-tight ${
          active ? "font-semibold text-blue-700" : "font-medium text-slate-500"
        }`}
      >
        {label}
      </span>
    </>
  )
  const cls = "group flex min-w-0 flex-1 flex-col items-center justify-center gap-1 select-none"
  if (href) {
    return (
      <Link href={href} className={cls} aria-current={active ? "page" : undefined}>
        {inner}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} className={cls} aria-expanded={expanded} aria-haspopup="dialog">
      {inner}
    </button>
  )
}
