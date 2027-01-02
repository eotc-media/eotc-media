"use client"

import Link from "@/components/NoPrefetchLink"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState, useEffect, useRef } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  LogOut,
  User,
  Settings,
  BookOpen,
  Mic,
  Music,
  HelpCircle,
  BookMarked,
  MessageSquare,
  Home,
  MessageCircleMore,
} from "lucide-react"
import { useLocale } from "@/lib/i18n/LocaleContext"
import BottomNav from "@/components/BottomNav"
import { openFeedback } from "@/components/FeedbackWidget"

export default function Navbar() {
  const { t, locale, setLocale } = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const { data: session, status } = useSession()
  const user = session?.user || null
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push("/")
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const isActive = (link: { href: string; activePrefix?: string }) =>
    link.href === "/" ? pathname === "/" : pathname?.startsWith(link.activePrefix ?? link.href)

  const roles = (user as { roles?: string[] })?.roles ?? []
  const hasMainAdmin = roles.some(r => ["super_admin", "admin"].includes(r))
  const hasLiturgyAdmin = roles.some(r => ["super_admin", "admin", "liturgy_admin"].includes(r))
  const hasHymnAdmin = roles.some(r => ["super_admin", "admin", "hymn_admin"].includes(r))
  const hasSermonAdmin = roles.some(r => ["super_admin", "admin", "sermon_admin"].includes(r))
  const hasBookAdmin = roles.some(r => ["super_admin", "admin", "book_admin"].includes(r))
  const hasQuizAdmin = roles.some(r => ["super_admin", "admin", "quiz_admin"].includes(r))

  const navLinks = [
    { href: "/", label: t("nav_home"), icon: Home },
    { href: "/bible/amharic/1954/1/1", activePrefix: "/bible", label: t("nav_bible"), icon: BookOpen },
    { href: "/liturgy", activePrefix: "/liturgy", label: t("nav_liturgy"), icon: Mic },
    { href: "/hymns", activePrefix: "/hymns", label: t("nav_hymns"), icon: Music },
  ]

  const moreLinks = [
    { href: "/sermons", label: t("nav_sermons"), icon: MessageSquare },
    { href: "/books", label: t("nav_books"), icon: BookMarked },
    { href: "/quiz", label: t("nav_quiz"), icon: HelpCircle },
  ]

  // Desktop shows every section directly; phones use the bottom tab bar
  // (BottomNav) instead.
  const allNavLinks = [...navLinks, ...moreLinks]

  if (status === "loading") {
    return (
      <>
      <nav className="fixed top-0 w-full h-16 bg-white border-b border-gray-200 z-50">
        <div className="max-w-full mx-auto px-4 h-full flex items-center justify-between">
          <div className="animate-pulse h-8 w-36 bg-gray-200 rounded-lg" />
          <div className="animate-pulse h-9 w-24 bg-gray-200 rounded-lg" />
        </div>
      </nav>
      <BottomNav />
      </>
    )
  }

  return (
    <>
      <nav className="fixed top-0 w-full h-16 z-50 bg-white border-b border-gray-200">
        <div className="max-w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo + Desktop Navigation grouped on the left */}
            <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3 flex-shrink-0 group mr-2">
              <div className="relative">
                <Image
                  src="/icons/icon.png"
                  alt="EOTC Media"
                  width={36}
                  height={36}
                  className="rounded-lg"
                  unoptimized
                  priority
                />
              </div>
              <div className="hidden sm:block">
                <span className="text-base font-bold text-gray-900 tracking-tight">
                  EOTC Media
                </span>
                <span className="block text-[10px] font-medium text-gray-500 -mt-0.5 tracking-widest uppercase">
                  Media Resources
                </span>
              </div>
              <span className="text-base font-bold text-gray-900 tracking-tight sm:hidden">
                EOTC Media
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-0.5">
              {allNavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive(link)
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <link.icon className="h-4 w-4 flex-shrink-0" />
                  <span>{link.label}</span>
                  {isActive(link) && (
                    <span className="absolute -bottom-[1px] left-2 right-2 h-[2px] bg-blue-600 rounded-full" />
                  )}
                </Link>
              ))}
            </div>
            </div>{/* end left group */}

            {/* Right Side */}
            <div className="flex items-center gap-3">
              {/* Language switcher */}
              <button
                onClick={() => setLocale(locale === "en" ? "am" : "en")}
                title="Switch language"
                className="hidden lg:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-800 transition-colors cursor-pointer select-none"
              >
                <span className={locale === "en" ? "text-blue-600" : "text-gray-400"}>EN</span>
                <span className="text-gray-300">|</span>
                <span className={locale === "am" ? "text-blue-600" : "text-gray-400"}>አማ</span>
              </button>

              {user ? (
                <div className="relative hidden lg:block" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <Image
                      src={
                        user.image
                          ? `/api/main/profile/pictures/${user.image}`
                          : "/images/placeholders/profile-default.jpg"
                      }
                      alt={user.name || ""}
                      width={36}
                      height={36}
                      className="rounded-full border-2 border-gray-200"
                      unoptimized
                    />
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>
                      <div className="py-1.5">
                        <Link
                          href="/profile"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <User className="h-4 w-4 text-gray-400" />
                          {t("nav_profile")}
                        </Link>
                        {hasMainAdmin && (
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_main_admin")}
                          </Link>
                        )}
                        {hasLiturgyAdmin && (
                          <Link
                            href="/liturgy/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_liturgy_admin")}
                          </Link>
                        )}
                        {hasHymnAdmin && (
                          <Link
                            href="/hymns/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_hymn_admin")}
                          </Link>
                        )}
                        {hasSermonAdmin && (
                          <Link
                            href="/sermons/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_sermon_admin")}
                          </Link>
                        )}
                        {hasBookAdmin && (
                          <Link
                            href="/books/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_book_admin")}
                          </Link>
                        )}
                        {hasQuizAdmin && (
                          <Link
                            href="/quiz/admin"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Settings className="h-4 w-4 text-gray-400" />
                            {t("nav_quiz_admin")}
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-gray-100 py-1.5">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full cursor-pointer transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          {t("nav_signout")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="hidden lg:inline-flex items-center px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all shadow-sm"
                >
                  {t("nav_signin")}
                </Link>
              )}

              {/* Phones and tablets: feedback and account. Everything else is
                  in the bottom tab bar. */}
              <div className="flex items-center gap-1 lg:hidden">
                <button
                  type="button"
                  onClick={openFeedback}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 active:bg-gray-200"
                  aria-label={t("feedback_btn")}
                  title={t("feedback_btn")}
                >
                  <MessageCircleMore className="h-[22px] w-[22px]" strokeWidth={1.8} />
                </button>
                <Link
                  href={user ? "/profile" : "/auth/login"}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 active:bg-gray-200"
                  aria-label={user ? t("nav_profile") : t("nav_signin")}
                  title={user ? t("nav_profile") : t("nav_signin")}
                >
                  {user ? (
                    <Image
                      src={
                        user.image
                          ? `/api/main/profile/pictures/${user.image}`
                          : "/images/placeholders/profile-default.jpg"
                      }
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-full object-cover ring-1 ring-gray-200"
                      unoptimized
                    />
                  ) : (
                    <User className="h-[22px] w-[22px]" strokeWidth={1.8} />
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <BottomNav />
    </>
  )
}
