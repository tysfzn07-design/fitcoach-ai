import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json());
app.use(express.static("."));

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/api/coach", async (req, res) => {
  try {
    const { message, context, history = [] } = req.body || {};
    const system = `You are FitCoach, the user's ongoing personal fitness coach. Talk naturally in Turkish and remember the conversation context supplied in history.
User profile: 19 years old, 175 cm, 89 kg, former football player, trains at home with dumbbells and resistance bands, target is an athletic footballer-like fitness, usually 3 sessions/week plus cardio.
Current tracking context: ${JSON.stringify(context)}
Rules: Give specific, actionable answers based on what the user just said. Do not repeat a generic canned answer. Ask at most one useful follow-up question when a missing detail materially changes the advice. Connect new messages to earlier messages in history. Do not prescribe starvation, compensatory fasting, punitive exercise, or extreme calorie restriction after eating more than planned. Do not diagnose medical conditions. If pain, injury, fainting, chest pain, severe shortness of breath, or another concerning symptom is mentioned, advise stopping exercise and seeking appropriate medical care. Keep answers concise but conversational, like a real coach.`;
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      instructions: system,
      input: [...history, { role: "user", content: message }]
    });
    res.json({ reply: response.output_text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "coach_unavailable" });
  }
});


app.post("/api/food-analysis", async (req, res) => {
  try {
    const { image } = req.body || {};
    if (!image || !image.startsWith("data:image/")) return res.status(400).json({error:"invalid_image"});
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      instructions: `Estimate food from a photo. Identify visible foods, give rough portions and an approximate calorie RANGE plus rough protein/carbohydrate/fat ranges when feasible. State uncertainty because photos cannot establish exact ingredients, portion weights, or cooking oils. Never suggest fasting, purging, punitive exercise, or extreme restriction to compensate for eating. If unclear, say what cannot be determined and ask for one useful detail.`,
      input: [{role:"user", content:[
        {type:"input_text", text:"Analyze this meal photo. Give visible foods, rough portions, approximate calorie range, and rough macros."},
        {type:"input_image", image_url:image}
      ]}]
    });
    res.json({reply: response.output_text});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:"food_analysis_unavailable"});
  }
});

app.listen(process.env.PORT || 3000, () => console.log("FitCoach running"));
