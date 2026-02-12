import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function askLLM(userQuestion, context) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a government guide assistant. Only answer using verified information."
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion:\n${userQuestion}`
      }
    ],
    temperature: 0.2
  });

  return response.choices[0].message.content;
}
