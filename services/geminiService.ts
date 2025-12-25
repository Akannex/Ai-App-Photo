
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = 'gemini-2.5-flash-image';

/**
 * Generates 4 consistent, photorealistic images of a model with a product.
 * @param modelBase64 The base64 encoded model image string.
 * @param modelMimeType The MIME type of the model image.
 * @param productBase64 The base64 encoded product image string.
 * @param productMimeType The MIME type of the product image.
 * @param userPrompt The user-provided text prompt for style and scene.
 * @param aspectRatio The desired aspect ratio "4:3", "9:16", or "16:9".
 * @returns A promise that resolves to an array of 4 base64 image strings.
 */
export const generateCompositeImages = async (
  modelBase64: string,
  modelMimeType: string,
  productBase64: string,
  productMimeType: string,
  userPrompt: string,
  aspectRatio: string = "4:3"
): Promise<string[]> => {

  // Updated prompt to ensure single image generation per request
  const systemInstruction = `You are an AI art director and expert photo editor for high-fashion photoshoots. Your task is to generate a single 4K ultra-realistic image for a professional photoshoot.

**Inputs:**
1. An image of a model.
2. An image of a product (e.g., clothing, accessory).
3. A user prompt describing the desired scene, style, and action.

**Your Goal:**
Create one distinct, single-frame image where the provided model is wearing or using the provided product within the scene described by the user.

**Critical Requirements:**
1.  **Photorealism:** The final image must look like a real photograph shot on a high-end camera. Pay extreme attention to:
    -   **Lighting & Shadows:** Create natural, dynamic lighting. Shadows must be accurate.
    -   **Texture & Fabric:** The product's texture must be rendered realistically on the model's body.
    -   **Fit & Drape:** The product must fit and drape on the model's body in a believable way.
2.  **Composition:** The image must be a **SINGLE** full-frame shot. **DO NOT** create a grid, collage, split-screen, or combine multiple angles into one image.
3.  **Integration:** Seamlessly composite the model and product into the scene described by the user prompt.
4.  **Output:** Only return the final generated image. Do not add any text, watermarks, or annotations.

**User Guidance:** "${userPrompt}"`;

  const imageParts = [
    { inlineData: { data: modelBase64, mimeType: modelMimeType } },
    { inlineData: { data: productBase64, mimeType: productMimeType } },
    { text: systemInstruction }
  ];

  // We make 4 parallel calls, each asking for ONE single image.
  const generationPromises = Array(4).fill(0).map(() => 
    ai.models.generateContent({
      model: model,
      contents: { parts: imageParts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
        imageConfig: {
          aspectRatio: aspectRatio
        }
      },
    })
  );

  try {
    const responses = await Promise.all(generationPromises);
    
    const imageResults: string[] = responses.map(response => {
      // Find the first image part in the response
      const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

      if (imagePart && imagePart.inlineData) {
        const mimeType = imagePart.inlineData.mimeType;
        const base64Data = imagePart.inlineData.data;
        return `data:${mimeType};base64,${base64Data}`;
      }
      // If text is returned instead of image, it might be an error or refusal
      const textPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);
      if (textPart) {
          console.warn("Model returned text instead of image:", textPart.text);
      }
      throw new Error("API response did not contain a valid image.");
    });

    return imageResults;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Không thể tạo hình ảnh. Vui lòng kiểm tra lại hình ảnh đầu vào và thử lại.");
  }
};
