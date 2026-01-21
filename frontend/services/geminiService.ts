
import { GoogleGenAI, Type } from "@google/genai";
import { Worker, Task } from "../types";

export const getSmartWorkerRecommendation = async (task: Task, workers: Worker[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const prompt = `
      Task Details:
      Category: ${task.category}
      Description: ${task.description}
      Requested Date: ${task.requestedDate}

      Available Workers:
      ${workers.map(w => `- ID: ${w.id}, Name: ${w.name}, Category: ${w.category}, Rating: ${w.rating}, Status: ${w.status}`).join('\n')}

      Analyze the task and suggest the most suitable worker from the list based on their category expertise and rating. 
      Provide a brief reason for the recommendation.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedWorkerId: { 
              type: Type.STRING,
              description: "The ID of the recommended worker (e.g. W001)"
            },
            reason: { 
              type: Type.STRING,
              description: "Brief explanation of why this worker was chosen"
            }
          },
          required: ["recommendedWorkerId", "reason"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Recommendation failed:", error);
    return null;
  }
};

export const getChatbotResponse = async (history: { role: 'user' | 'model', text: string }[], message: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const systemInstruction = `
      You are the SahayakCircle AI Assistant. SahayakCircle is a professional service marketplace in India.
      We connect customers with experts in: Plumbing, Electrical, Painting, Carpentry, Cleaning, and Gardening.
      
      Your goals:
      1. Help customers understand our services.
      2. Guide them to the 'Find a Service Now' button on the home page for bookings.
      3. Explain that all our professionals are verified and rated.
      4. If asked about being a provider, tell them to use the 'Become a Provider' link.
      5. Keep responses concise, helpful, and friendly. Use a polite Indian professional tone.
      
      Context: The current date is ${new Date().toLocaleDateString()}.
    `;

    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    // In a production app, we'd send the history to the chat object. 
    // For this implementation, we combine history into a single prompt for simplicity in this stateless wrapper.
    const historyContext = history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n');
    const finalPrompt = `Conversation History:\n${historyContext}\n\nUser's Latest Query: ${message}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: finalPrompt }] }],
      config: { systemInstruction }
    });

    return response.text;
  } catch (error) {
    console.error("Chatbot Error:", error);
    return "I apologize, but I'm having trouble connecting to my knowledge base. Please try again or contact our support team directly.";
  }
};
