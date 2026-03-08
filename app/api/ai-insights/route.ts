import Anthropic from "@anthropic-ai/sdk";

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 503 });
  }

  const { columns, rows, xAxis, yAxis, chartType } = await req.json();
  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Analyse this dataset and return 2-3 concise, specific data insights as a JSON array of strings.

Schema: ${JSON.stringify(columns)}
Chart type: ${chartType}
X-axis: ${xAxis ?? "none"}, Y-axis: ${yAxis ?? "none"}
Sample data (up to 50 rows): ${JSON.stringify(rows.slice(0, 50))}

Rules:
- Reference actual values or column names from the data
- Be specific (e.g. "2023 shows a 47% spike — the highest in the dataset")
- Return ONLY a JSON array like: ["insight 1", "insight 2"]
- No preamble, no explanation, just the JSON array`,
      },
    ],
  });

  const text = (message.content[0] as { text: string }).text;
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return Response.json({ insights: [] });

  try {
    const insights = JSON.parse(match[0]);
    return Response.json({ insights });
  } catch {
    return Response.json({ insights: [] });
  }
}
