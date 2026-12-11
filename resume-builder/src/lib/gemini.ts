import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function generateAiContent(prompt: string) {
  console.log("gemini model ");
  const interaction = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });
  console.log("now returning");
   return interaction.text?.trim() ?? ""
}
