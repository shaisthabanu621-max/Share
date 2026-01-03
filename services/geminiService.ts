
import { GoogleGenAI } from "@google/genai";
import { Category, Language, ImageStyle } from "../types";

export class GeminiService {
  static async generateStatus(params: {
    prompt: string;
    category: Category;
    language: Language;
    style: ImageStyle;
    uploadedImageBase64?: string;
  }) {
    // Guidelines: Create instance right before call with the latest key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const model = 'gemini-2.5-flash-image';

    let styleDescriptor = "";
    switch (params.style) {
      case ImageStyle.CARTOON:
        styleDescriptor = "Vibrant 3D animated cartoon style, stylized Pixar-inspired character design, bright cheerful educational theme, soft rounded shapes, high-quality rendered textures, playful school atmosphere.";
        break;
      case ImageStyle.ARTISTIC:
        styleDescriptor = "Modern digital painting illustration, stylized school poster aesthetic, creative vector art, elegant composition, inspiring textures, artistic educational mood.";
        break;
      default:
        styleDescriptor = "Hyper-realistic professional photography, authentic school environment, high-end DSLR quality, cinematic lighting, professional classroom or campus setting.";
    }

    const imagePrompt = `Vertical 9:16 high-definition status for a school ${params.category}. 
    Scene: ${params.prompt}. 
    Visual Style: ${styleDescriptor} 
    Focus: Professional school branding, positive vibes, no distorted text. Composition should leave room for a caption at the bottom.`;

    const parts: any[] = [{ text: imagePrompt }];
    if (params.uploadedImageBase64) {
      parts.unshift({
        inlineData: {
          data: params.uploadedImageBase64,
          mimeType: 'image/jpeg'
        }
      });
    }

    const imageResponse = await ai.models.generateContent({
      model: model,
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: "9:16"
        }
      }
    });

    let imageUrl = '';
    for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) throw new Error("Image generation engine returned no data.");

    // Generate Caption
    let languageInstruction = "";
    if (params.language === Language.HINDI) {
      languageInstruction = "Write in poetic, professional Hindi script (Devanagari). Focus on school pride and student joy.";
    } else if (params.language === Language.KANNADA) {
      languageInstruction = "Write in formal and respectful Kannada script. Use traditional yet modern educational tone.";
    } else {
      languageInstruction = "Write a catchy, professional school status caption in English. Keep it modern and energetic.";
    }

    const captionResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short school status caption for ${params.category}. 
      Event: ${params.prompt}. 
      Language: ${params.language}. 
      Visual Style: ${params.style}.
      Instructions: ${languageInstruction} 
      Constraints: Max 18 words, include 2 matching emojis.`,
      config: { temperature: 0.9 }
    });

    return {
      imageUrl,
      caption: captionResponse.text?.trim() || "Empowering students for a brighter future!"
    };
  }

  static async speakCaption(text: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Read with professional clarity: ${text}` }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error) {
      console.error("TTS engine error", error);
      return null;
    }
  }
}
