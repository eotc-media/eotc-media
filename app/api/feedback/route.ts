import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/** "iPhone · Safari", "Windows · Chrome"…: enough to picture the device. */
function deviceOf(ua: string): string | null {
  if (!ua) return null
  const os = /iPhone|iPad/.test(ua) ? (ua.includes('iPad') ? 'iPad' : 'iPhone')
    : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/.test(ua) ? 'Mac'
    : /Linux/.test(ua) ? 'Linux' : 'Other'
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome'
    : /FxiOS|Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : 'Other'
  return `${os} · ${browser}`
}

const short = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)

export async function POST(req: NextRequest) {
  const { message, name, email, phone, pageUrl, pageTitle, locale } = await req.json()

  if (!message?.trim()) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  }

  const session = await auth()
  const userId = session?.user?.id ? parseInt(session.user.id) : null
  // Only a path on this site, never an outside address.
  const path = short(pageUrl, 500)

  await prisma.contactUs.create({
    data: {
      message: message.trim(),
      name: name?.trim() || null,
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      pageUrl: path && path.startsWith('/') && !path.startsWith('//') ? path : null,
      pageTitle: short(pageTitle, 300),
      userId: Number.isInteger(userId) ? userId : null,
      locale: short(locale, 10),
      device: deviceOf(req.headers.get('user-agent') ?? ''),
    },
  })

  return NextResponse.json({ ok: true })
}
