import { Router } from "express";
import Groq from "groq-sdk";

const router = Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

router.post("/replies/generate", async (req, res) => {
  const { customerMessage, messageType, tone, businessName } = req.body;

  if (!customerMessage || !messageType || !tone || !businessName) {
    res.status(400).json({ error: "Missing required fields: customerMessage, messageType, tone, businessName" });
    return;
  }

  const systemPrompt = `You are an expert customer support specialist for ${businessName}. You write clear, effective, and ${tone.toLowerCase()} customer support replies. Your replies are professional, empathetic where needed, and resolve customer concerns effectively. Always represent the business positively.`;

  const userPrompt = `Generate exactly 3 different customer support reply options for the following situation.

Business: ${businessName}
Message Type: ${messageType}
Desired Tone: ${tone}
Customer Message: "${customerMessage}"

Requirements:
- Each reply must have a different approach or emphasis while maintaining a ${tone.toLowerCase()} tone
- Replies should be complete and ready to send
- Vary the opening, structure, and closing of each reply
- Keep each reply concise but thorough (2-4 paragraphs max)
- Do not include placeholders like [name] or [date] — write complete replies
- Label each reply clearly

Respond with ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "replies": [
    { "id": "1", "label": "Option 1 — Direct & Clear", "text": "..." },
    { "id": "2", "label": "Option 2 — Empathetic Focus", "text": "..." },
    { "id": "3", "label": "Option 3 — Solution-Oriented", "text": "..." }
  ]
}`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 2048,
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      res.status(500).json({ error: "No response from AI model" });
      return;
    }

    let parsed: { replies: { id: string; label: string; text: string }[] };
    try {
      parsed = JSON.parse(content);
    } catch {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        req.log.error({ content }, "Failed to extract JSON from AI response");
        res.status(500).json({ error: "Failed to parse AI response" });
        return;
      }
      parsed = JSON.parse(jsonMatch[0]);
    }

    if (!parsed.replies || !Array.isArray(parsed.replies) || parsed.replies.length === 0) {
      res.status(500).json({ error: "Invalid reply format from AI model" });
      return;
    }

    res.json({ replies: parsed.replies });
  } catch (err) {
    req.log.error({ err }, "Error generating replies");
    res.status(500).json({ error: "Failed to generate replies. Please try again." });
  }
});

export default router;
