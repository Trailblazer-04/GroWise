import { getCurrentUser } from "../../../lib/auth";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { question, summary } = await request.json();

  if (!question || typeof question !== "string" || question.trim().length > 1000) {
    return Response.json({ error: "A valid question (max 1000 chars) is required." }, { status: 400 });
  }

  const isFinanceQuestion = (text) => {
    if (!text) return false;
    const q = text.toLowerCase();
    const keywords = [
      "budget", "transaction", "transactions", "expense", "expenses", "income", "salary",
      "saving", "savings", "recurring", "recurrence", "subscription", "bill", "bills",
      "category", "categories", "report", "insight", "balance", "net", "cashflow", "cash flow",
      "spend", "spent", "pay", "payment", "payments", "invoice", "budgeting", "invest", "investment"
    ];
    return keywords.some(k => q.includes(k));
  };

  if (!isFinanceQuestion(question)) {
    return Response.json({ answer: "I'm GroWise — a personal finance assistant. I can only answer finance-related questions (transactions, budgets, savings, recurring payments, categories, reports). Please ask a finance question." });
  }

  if (!process.env.MISTRAL_API_KEY) {
    return Response.json({
      answer:
        "AI mode is ready, but MISTRAL_API_KEY is not configured yet. Ask finance questions like: Compare this month with last month, suggest budgets, create a transaction, or review recurring payments."
    });
  }

  try {
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.MISTRAL_MODEL || "mistral-small-latest",
        messages: [
          {
            role: "system",
            content:
              "You are GroWise, a practical personal finance advisor. Use the supplied finance summary to compare expense periods, category spending, budgets, savings, and recurring commitments. Give specific, concise guidance. Do not provide legal, tax, or guaranteed investment advice.",
          },
          {
            role: "user",
            content: `Finance summary:\n${JSON.stringify(summary, null, 2)}\n\nQuestion: ${question}`,
          },
        ],
        max_tokens: 600,
        temperature: 0.4,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.message || data?.error?.message || "Mistral request failed");
    }

    return Response.json({
      answer: data?.choices?.[0]?.message?.content || "I could not generate an answer yet.",
    });
  } catch (error) {
    return Response.json(
      {
        error:
          "I'm your Finance Assistant. Ask me for budget comparisons, savings ideas, recurring payment reviews, expense tracking, financial planning, or personal finance guidance.",
        detail: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
