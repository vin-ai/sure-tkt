import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

export class CaptchaSolver {
  private geminiClient: GoogleGenerativeAI | null = null;
  private openaiClient: OpenAI | null = null;

  constructor() {
    // Initialize Gemini (preferred - free and powerful)
    if (process.env.GEMINI_API_KEY) {
      this.geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      console.log('   ✓ Gemini AI initialized for captcha solving');
    }

    // Initialize OpenAI as fallback
    if (process.env.OPENAI_API_KEY) {
      this.openaiClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
      console.log('   ✓ OpenAI initialized as fallback');
    }

    if (!this.geminiClient && !this.openaiClient) {
      console.warn('   ⚠️  No AI API keys configured - captcha must be solved manually');
    }
  }

  /**
   * Solve captcha using Gemini Vision API (preferred method)
   */
  private async solveWithGemini(imageBase64: string): Promise<string> {
    if (!this.geminiClient) {
      throw new Error('Gemini API not initialized');
    }

    console.log('   🤖 Solving captcha with Gemini AI...');

    const model = this.geminiClient.getGenerativeModel({ 
      model: 'gemini-1.5-flash' // Fast and free
    });

    const prompt = `You are a captcha solver. Look at this captcha image and extract ONLY the text you see.
Rules:
- Return ONLY the text characters you see in the image
- Do not include any explanation, description, or additional text
- Be case-sensitive and exact
- If you see "L6Gf", return exactly: L6Gf
- Do not add punctuation or spaces unless they are in the image
- Just the captcha text, nothing else

What text do you see in this captcha?`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/png',
          data: imageBase64
        }
      }
    ]);

    const response = result.response;
    const text = response.text().trim();
    
    // Clean up the response - remove any extra explanation
    const cleanText = text
      .replace(/^(The captcha text is|I see|The text is|It says)[:\s]*/i, '')
      .replace(/['"]/g, '')
      .trim();

    console.log(`   ✓ Captcha solved: ${cleanText}`);
    return cleanText;
  }

  /**
   * Solve captcha using OpenAI Vision API (fallback method)
   */
  private async solveWithOpenAI(imageBase64: string): Promise<string> {
    if (!this.openaiClient) {
      throw new Error('OpenAI API not initialized');
    }

    console.log('   🤖 Solving captcha with OpenAI...');

    const response = await this.openaiClient.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract only the text from this captcha image. Return just the captcha text without any explanation or additional characters.'
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/png;base64,${imageBase64}`
              }
            }
          ]
        }
      ],
      max_tokens: 50
    });

    const text = response.choices[0]?.message?.content?.trim() || '';
    console.log(`   ✓ Captcha solved: ${text}`);
    return text;
  }

  /**
   * Main method to solve captcha - tries Gemini first, then OpenAI
   */
  async solveCaptcha(imageBase64: string): Promise<string> {
    try {
      // Try Gemini first (preferred - free and fast)
      if (this.geminiClient) {
        try {
          return await this.solveWithGemini(imageBase64);
        } catch (error) {
          console.warn('   ⚠️  Gemini failed, trying OpenAI fallback:', error);
        }
      }

      // Fallback to OpenAI
      if (this.openaiClient) {
        return await this.solveWithOpenAI(imageBase64);
      }

      throw new Error('No AI captcha solver available');
    } catch (error) {
      console.error('   ❌ Failed to solve captcha with AI:', error);
      throw error;
    }
  }

  /**
   * Check if AI captcha solving is available
   */
  isAvailable(): boolean {
    return !!(this.geminiClient || this.openaiClient);
  }

  /**
   * Get the name of the active solver
   */
  getActiveSolver(): string {
    if (this.geminiClient) return 'Gemini';
    if (this.openaiClient) return 'OpenAI';
    return 'None';
  }
}
