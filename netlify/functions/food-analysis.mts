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
    const { image } = await req.json()

    if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
      return Response.json({ error: 'invalid_image' }, { status: 400 })
    }

    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      instructions: `Estimate food from a photo. Identify visible foods, give rough portions and an approximate calorie RANGE plus rough protein/carbohydrate/fat ranges when feasible. State uncertainty because photos cannot establish exact ingredients, portion weights, or cooking oils. Never suggest fasting, purging, punitive exercise, or extreme restriction to compensate for eating. If unclear, say what cannot be determined and ask for one useful detail.`,
      input: [
        {
          role: 'user',
          content: [
            { type: 'input_text', text: 'Analyze this meal photo. Give visible foods, rough portions, approximate calorie range, and rough macros.' },
            { type: 'input_image', image_url: image },
          ],
        },
      ],
    })

    return Response.json({ reply: response.output_text })
  } catch (err) {
    console.error(err)
    return Response.json({ error: 'food_analysis_unavailable' }, { status: 500 })
  }
}

export const config: Config = {
  path: '/api/food-analysis',
}
