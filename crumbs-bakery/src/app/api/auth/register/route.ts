import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json()
  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { name, email, password: hashed, role: 'CUSTOMER' } })
  const token = await signToken({ id: user.id, email: user.email, role: user.role, name: user.name })
  const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  res.cookies.set('token', token, { httpOnly: true, maxAge: 604800, path: '/' })
  return res
}
