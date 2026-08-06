import OpenAI from 'openai'
import type { Config } from '@netlify/functions'

const openai = new OpenAI({
  apiKey: process.env.NETLIFY_AI_GATEWAY_KEY,
  baseURL: `${process.env.NETLIFY_AI_GATEWAY_BASE_URL}/v1`,
})

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  try {
    const { message, context, history = [] } = await req.json()

    if (!message || typeof message !== 'string') {
      return Response.json({ error: 'invalid_message' }, { status: 400 })
    }

    const instructions = `You are FitCoach, the user's ongoing personal fitness coach. Talk naturally in Turkish and remember the conversation context supplied in history.
User profile: 19 years old, 175 cm, 89 kg, former football player, trains at home with dumbbells and resistance bands, target is an athletic footballer-like fitness, usually 3 sessions/week plus cardio.
Current tracking context: ${JSON.stringify(context)}
Rules: Give specific, actionable answers based on what the user just said. Do not repeat a generic canned answer. Ask at most one useful follow-up question when a missing detail materially changes the advice. Connect new messages to earlier messages in history. Do not prescribe starvation, compensatory fasting, punitive exercise, or extreme calorie restriction after eating more than planned. Do not diagnose medical conditions. If pain, injury, fainting, chest pain, severe shortness of breath, or another concerning symptom is mentioned, advise stopping exercise and seeking appropriate medical care. Keep answers concise but conversational, like a real coach.`

    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      instructions,
      input: [...history, { role: 'user', content: message }],
    })

    return Response.json({ reply: response.output_text })
  } catch (err) {
    console.error(err)
    return Response.json({ error: 'coach_unavailable' }, { status: 500 })
  }
}

export const config: Config = {
  path: '/api/coach',
}
