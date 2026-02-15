import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ModelType, ImageConfigOptions } from "../types";
import { base64ToUint8Array, decodeAudioData } from "../utils/audioUtils";

export const generateText = async (
  prompt: string,
  model: string,
  systemInstruction?: string
) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        ...(model === ModelType.FAST ? { temperature: 0.3 } : {}),
      },
    });
    return response.text;
  } catch (error) {
    console.error(`Text generation error with model ${model}:`, error);
    throw error;
  }
};

export const generateThinkingText = async (prompt: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Removing explicit thinkingBudget to increase stability for preview models.
    // The model will use its default thinking behavior.
    const response = await ai.models.generateContent({
      model: ModelType.THINKING,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error: any) {
    console.error("Thinking mode error (Attempting fallback):", error);
    // If thinking fails with 500 or 504, attempt fallback to Flash
    try {
      return await generateText(prompt, ModelType.SEARCH);
    } catch (fallbackError) {
      throw error;
    }
  }
};

export const generateWithSearch = async (prompt: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: ModelType.SEARCH,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const sources = groundingChunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web)
      .map((web: any) => ({ title: web.title, uri: web.uri }));

    return { text, sources };
  } catch (error) {
    console.error("Search grounding error (Grounded Search):", error);
    throw error;
  }
};

export const generateImage = async (
  prompt: string,
  config: ImageConfigOptions
) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: ModelType.IMAGE_GEN,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          imageSize: config.size,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};

export const analyzeImage = async (base64Data: string, mimeType: string, prompt: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: ModelType.VISION,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });
    return response.text;
  } catch (error) {
    console.error("Image analysis error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: ModelType.TTS,
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No audio generated");
        
        return base64Audio;
    } catch (error) {
        console.error("TTS Error", error);
        throw error;
    }
}