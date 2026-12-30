import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { ObjectId } from 'mongodb';
import { auth, db } from '@/lib/auth';

// Only an admin (verified from the DB, never the session claim alone) may
// create operator accounts. The account is created via Better Auth (secure
// password hashing) and then promoted server-side.
export async function POST(req) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const caller = session?.user;
    if (!caller) return NextResponse.json({ success: false, message: 'Authentication required' }, { status: 401 });
    let fresh = null;
    try { fresh = await db.collection('user').findOne({ _id: new ObjectId(String(caller.id)) }); } catch {}
    if (!fresh) fresh = await db.collection('user').findOne({ _id: String(caller.id) });
    if (!fresh || fresh.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin account required' }, { status: 403 });

    const { name, email, phone, password } = await req.json();
    if (!name || !email || !password) return NextResponse.json({ success: false, message: 'name, email and password are required' }, { status: 400 });
    if (String(password).length < 8) return NextResponse.json({ success: false, message: 'Password must be at least 8 characters' }, { status: 400 });
    const existing = await db.collection('user').findOne({ email: String(email).toLowerCase() });
    if (existing) return NextResponse.json({ success: false, message: 'An account with this email already exists' }, { status: 409 });

    const created = await auth.api.signUpEmail({ body: { name, email, password } });
    const userId = created?.user?.id;
    if (!userId) return NextResponse.json({ success: false, message: 'Could not create operator account' }, { status: 500 });
    let filter = { _id: String(userId) };
    try { filter = { _id: new ObjectId(String(userId)) }; } catch {}
    await db.collection('user').updateOne(filter, { $set: { role: 'operator', phone: phone || '', isActive: true } });
    const doc = await db.collection('user').findOne(filter);
    return NextResponse.json({ success: true, data: { id: String(doc._id), name: doc.name, email: doc.email, role: doc.role, phone: doc.phone || '' } }, { status: 201 });
  } catch (err) {
    const msg = /already|exists|duplicate/i.test(err?.message || '') ? 'An account with this email already exists' : (err.message || 'Failed to create operator');
    return NextResponse.json({ success: false, message: msg }, { status: err.statusCode || 500 });
  }
}
