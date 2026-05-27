export async function POST(request) {
  const { question, summary } = await request.json();

  if (!question || typeof question !== "string") {
    return Response.json({ error: "Question is required." }, { status: 400 });
  }

  if (!process.env.MISTRAL_API_KEY) {
    return Response.json({
      answer:
        "AI mode is ready, but MISTRAL_API_KEY is not configured yet. Based on your dashboard, compare this month against last month, reduce the largest expense category first, keep recurring payments below predictable income, and move surplus into the highest-priority savings goal."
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
