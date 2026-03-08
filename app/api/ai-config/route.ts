import Anthropic from "@anthropic-ai/sdk";

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 503 });
  }

  const { columns, prompt } = await req.json();
  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 400,
    messages: [
      {
        role: "user",
        content: `You are a data visualization configurator. Given a dataset schema and a user's chart description, return a JSON configuration object.

Dataset columns: ${JSON.stringify(columns)}

User request: "${prompt}"

Return ONLY a valid JSON object with these exact fields (use null for fields that don't apply):
{
  "chartType": "bar"|"line"|"pie"|"donut"|"area"|"scatter"|"bubble"|"heatmap"|"treemap",
  "xAxis": "column_name"|null,
  "yAxis": "column_name"|null,
  "groupBy": "column_name"|null,
  "labelAxis": "column_name"|null,
  "valueAxis": "column_name"|null,
  "colorScheme": "cyan-purple"|"ocean"|"fire"|"matrix"|"neon"|"mono",
  "title": "a short descriptive title"
}

Use only column names that exist in the schema. Return nothing except the JSON object.`,
      },
    ],
  });

  const text = (message.content[0] as { text: string }).text;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return Response.json({ error: "Invalid AI response" }, { status: 500 });

  try {
    const config = JSON.parse(match[0]);
    return Response.json(config);
  } catch {
    return Response.json({ error: "Failed to parse AI response" }, { status: 500 });
  }
}
