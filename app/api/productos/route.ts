import { invalidate, TAGS } from '@/lib/store-data';
import { getDb } from '@/lib/mongodb';
import { requireAdmin, readJson } from '@/lib/api-auth';
import { parseProductInput } from '@/lib/product-input';

export async function GET() {
  const db = await getDb();
  const docs = await db.collection('products').find({}).sort({ position: 1, createdAt: -1 }).toArray();
  const products = docs.map(({ _id, ...rest }) => ({ ...rest, id: _id.toString() }));
  return Response.json(products);
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = parseProductInput(await readJson(request));
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  const db = await getDb();
  const now = new Date();
  const result = await db.collection('products').insertOne({
    ...parsed.value,
    createdAt: now,
    updatedAt: now,
  });

  invalidate(TAGS.products);
  return Response.json({ id: result.insertedId.toString() }, { status: 201 });
}
