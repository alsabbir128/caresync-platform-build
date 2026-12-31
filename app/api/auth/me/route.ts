import { cookies } from 'next/headers'
import { COLLECTIONS, getDb } from '@/lib/server/mongodb'
import { SESSION_COOKIE, getSessionUser, verifySessionToken } from '@/lib/server/auth'
import { ok } from '@/lib/server/http'
import { serializeUser } from '@/lib/server/serializers'
import type { DoctorDoc, UserDoc } from '@/lib/server/documents'
import { ObjectId } from 'mongodb'

export async function GET() {
  const session = await getSessionUser()
  if (!session) {
    return ok({ user: null })
  }

  const db = await getDb()
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  const payload = token ? await verifySessionToken(token) : null
  if (!payload || !ObjectId.isValid(payload.userId)) {
    return ok({ user: null })
  }

  const user = await db.collection<UserDoc>(COLLECTIONS.users).findOne({ _id: new ObjectId(payload.userId) })
  if (!user) return ok({ user: null })

  const doctor =
    user.role === 'operator'
      ? await db.collection<DoctorDoc>(COLLECTIONS.doctors).findOne({ userId: user._id })
      : null

  return ok({
    user: serializeUser(user),
    doctor: doctor
      ? {
          id: doctor._id.toString(),
          department: doctor.department,
          verificationStatus: doctor.verificationStatus,
          verified: doctor.verified,
        }
      : null,
  })
}
