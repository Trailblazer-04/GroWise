import { ObjectId } from "mongodb";
import { getCurrentUser } from "../../../lib/auth";
import { getDb } from "../../../lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const userId = new ObjectId(String(user._id));
  let financeData = await db.collection("financeData").findOne({ userId });

  if (!financeData) {
    await db.collection("financeData").insertOne({
      userId,
      categories: [],
      transactions: [],
      budgets: [],
      savings: [],
      recurring: [],
      updatedAt: new Date()
    });
    financeData = {};
  }

  return Response.json({
    categories:   financeData.categories   || [],
    transactions: financeData.transactions || [],
    budgets:      financeData.budgets      || [],
    savings:      financeData.savings      || [],
    recurring:    financeData.recurring    || []
  });
}

export async function PUT(request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Payload must be an object." }, { status: 400 });
  }

  const keys = ["categories", "transactions", "budgets", "savings", "recurring"];
  for (const key of keys) {
    if (body[key] !== undefined && !Array.isArray(body[key])) {
      return Response.json({ error: `Field '${key}' must be an array.` }, { status: 400 });
    }
  }

  const db = await getDb();

  await db.collection("financeData").updateOne(
    { userId: new ObjectId(String(user._id)) },
    {
      $set: {
        categories:   body.categories   || [],
        transactions: body.transactions || [],
        budgets:      body.budgets      || [],
        savings:      body.savings      || [],
        recurring:    body.recurring    || [],
        updatedAt:    new Date()
      }
    },
    { upsert: true }
  );

  return Response.json({ ok: true });
}