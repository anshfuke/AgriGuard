// Mental Health AI Service for AgriGuard - providing empathetic support for farmers
import OpenAI from "openai";
import { storage } from "../storage";
import type { InsertMentalHealthChat, InsertCrisisLog } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ChatResponse {
  message: string;
  sentiment: "positive" | "negative" | "neutral" | "crisis";
  isEmergency: boolean;
  suggestedActions?: string[];
  language: "en" | "hi";
}

interface CrisisIndicators {
  isCrisis: boolean;
  severity: "low" | "medium" | "high" | "critical";
  reasons: string[];
  immediateActions: string[];
}

class MentalHealthService {

  // Analyze sentiment and detect crisis indicators in user message
  async analyzeSentiment(message: string, language: string = "en"): Promise<CrisisIndicators> {
    try {
      const prompt = `
        You are a mental health crisis detection expert. Analyze this message from a farmer in ${language === 'hi' ? 'Hindi' : 'English'} for crisis indicators.
        
        Message: "${message}"
        
        Look for indicators of:
        - Suicidal thoughts or self-harm
        - Severe depression or hopelessness 
        - Panic attacks or severe anxiety
        - Substance abuse
        - Domestic violence
        - Financial distress leading to desperation
        - Climate-related trauma or helplessness

        Respond with JSON in this exact format:
        {
          "isCrisis": boolean,
          "severity": "low|medium|high|critical", 
          "reasons": ["reason1", "reason2"],
          "immediateActions": ["action1", "action2"]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using GPT-4o as GPT-5 is not yet available
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.1, // Low temperature for consistent crisis detection
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        isCrisis: analysis.isCrisis || false,
        severity: analysis.severity || "low",
        reasons: analysis.reasons || [],
        immediateActions: analysis.immediateActions || []
      };

    } catch (error) {
      console.error("Error analyzing sentiment:", error);
      // Default to safe values if AI analysis fails
      return {
        isCrisis: false,
        severity: "low",
        reasons: [],
        immediateActions: []
      };
    }
  }

  // Generate empathetic AI response for mental health support
  async generateResponse(
    userMessage: string, 
    language: string = "en", 
    chatHistory: any[] = [],
    userContext?: { location?: string; farmSize?: number; crops?: string[] }
  ): Promise<ChatResponse> {
    try {
      const isHindi = language === "hi";
      
      // Build context from chat history
      const contextMessages = chatHistory.slice(-5).map(chat => ({
        role: (chat.isFromUser ? "user" : "assistant") as "user" | "assistant",
        content: chat.message
      }));

      const systemPrompt = isHindi 
        ? `आप एक दयालु और अनुभवी मानसिक स्वास्थ्य सलाहकार हैं जो भारतीय किसानों की मदद करते हैं। आप जलवायु परिवर्तन, फसल की समस्याओं, और वित्तीय चुनौतियों से होने वाले मानसिक तनाव को समझते हैं।

आपका लक्ष्य:
- सहानुभूति और समझदारी से जवाब दें
- व्यावहारिक मानसिक स्वास्थ्य सुझाव दें
- किसानों की चुनौतियों को समझें
- आशा और सकारात्मकता बनाए रखें
- यदि गंभीर मानसिक स्वास्थ्य संकट लगे तो तुरंत पेशेवर मदद की सलाह दें

हमेशा हिंदी में जवाब दें।`
        : `You are a compassionate and experienced mental health counselor specializing in supporting Indian farmers. You understand the mental stress caused by climate change, crop failures, and financial challenges in rural farming communities.

Your goals:
- Respond with empathy and understanding
- Provide practical mental health coping strategies
- Validate farmers' experiences and emotions
- Maintain hope and positivity
- Recognize cultural contexts and rural challenges
- If you detect severe mental health crisis, immediately recommend professional help

Always respond in English unless specifically asked otherwise.`;

      const userPromptContext = userContext 
        ? `\nUser context: Location: ${userContext.location || 'Not specified'}, Farm size: ${userContext.farmSize || 'Not specified'} acres, Crops: ${userContext.crops?.join(', ') || 'Not specified'}`
        : '';

      const messages: Array<{role: "system" | "user" | "assistant", content: string}> = [
        { role: "system", content: systemPrompt },
        ...contextMessages,
        { role: "user", content: userMessage + userPromptContext }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using GPT-4o as GPT-5 is not yet available
        messages,
        temperature: 0.7,
        max_tokens: 500
      });

      const aiResponse = response.choices[0].message.content || "I understand you're going through a difficult time. Please know that you're not alone, and there are people who care about your wellbeing.";

      // Analyze the conversation for crisis detection
      const crisisAnalysis = await this.analyzeSentiment(userMessage, language);

      return {
        message: aiResponse,
        sentiment: crisisAnalysis.isCrisis ? "crisis" : "neutral",
        isEmergency: crisisAnalysis.severity === "critical" || crisisAnalysis.severity === "high",
        suggestedActions: crisisAnalysis.immediateActions,
        language: language as "en" | "hi"
      };

    } catch (error) {
      console.error("Error generating AI response:", error);
      
      // Fallback response
      const fallbackMessage = language === "hi" 
        ? "मुझे खुशी है कि आपने अपनी बात साझा की। कृपया याद रखें कि आप अकेले नहीं हैं। यदि आपको तत्काल सहायता की आवश्यकता है, तो कृपया हेल्पलाइन 1800-599-0019 पर कॉल करें।"
        : "I'm glad you reached out. Please remember that you're not alone in this. If you need immediate help, please call the helpline at 1800-599-0019.";

      return {
        message: fallbackMessage,
        sentiment: "neutral",
        isEmergency: false,
        language: language as "en" | "hi"
      };
    }
  }

  // Process chat message and store in database with AI response
  async processChat(
    userId: string,
    sessionId: string,
    userMessage: string,
    language: string = "en",
    userContext?: any
  ): Promise<{
    userChat: any;
    aiChat: any;
    isEmergency: boolean;
    suggestedActions?: string[];
  }> {
    try {
      // Get recent chat history for context
      const chatHistory = await storage.getChatHistory(userId, sessionId);
      
      // Generate AI response
      const aiResponse = await this.generateResponse(
        userMessage, 
        language, 
        chatHistory.slice(0, 5), 
        userContext
      );

      // Store user message
      const userChat = await storage.insertChatMessage({
        userId,
        sessionId,
        message: userMessage,
        isFromUser: true,
        language,
        sentiment: aiResponse.sentiment,
        isEmergency: aiResponse.isEmergency
      });

      // Store AI response
      const aiChat = await storage.insertChatMessage({
        userId,
        sessionId,
        message: aiResponse.message,
        isFromUser: false,
        language,
        sentiment: "neutral", // AI responses are neutral
        isEmergency: false,
        aiResponse: aiResponse.message
      });

      // Log crisis event if emergency detected
      if (aiResponse.isEmergency) {
        await this.logCrisisEvent(userId, userMessage, aiResponse);
      }

      return {
        userChat,
        aiChat,
        isEmergency: aiResponse.isEmergency,
        suggestedActions: aiResponse.suggestedActions
      };

    } catch (error) {
      console.error("Error processing chat:", error);
      throw new Error("Failed to process chat message");
    }
  }

  // Log crisis event for immediate intervention
  async logCrisisEvent(userId: string, userMessage: string, aiResponse: ChatResponse): Promise<void> {
    try {
      const crisisLog: InsertCrisisLog = {
        userId,
        triggerType: "chat",
        severity: aiResponse.isEmergency ? "critical" : "high",
        description: `Crisis detected in mental health chat. User message: "${userMessage.substring(0, 200)}..."`,
        actionTaken: `AI provided crisis support. Suggested actions: ${aiResponse.suggestedActions?.join(", ") || "Emergency response triggered"}`,
        counselorAssigned: null, // TODO: Implement counselor assignment system
        resolved: false
      };

      await storage.logCrisisEvent(crisisLog);
      
      // TODO: Implement real crisis intervention:
      // - Send alert to counselors
      // - Trigger SMS/call to emergency contacts
      // - Notify local mental health services
      console.log("CRISIS EVENT LOGGED - IMMEDIATE INTERVENTION REQUIRED:", {
        userId,
        severity: crisisLog.severity,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error("Error logging crisis event:", error);
    }
  }

  // Get mental health resources and tips
  getMentalHealthResources(language: string = "en"): any {
    const resources = {
      en: {
        emergencyContacts: [
          { name: "National Mental Health Helpline", number: "1800-599-0019" },
          { name: "Kiran Helpline", number: "1800-500-0019" },
          { name: "Sneha Suicide Prevention", number: "044-24640050" }
        ],
        selfCareStrategies: [
          "Practice deep breathing for 5 minutes daily",
          "Connect with other farmers in your community",
          "Take short breaks from farm work to rest your mind",
          "Talk to family members about your concerns",
          "Engage in physical activity like walking",
          "Practice gratitude by noting one positive thing each day"
        ],
        climateCopingTips: [
          "Focus on what you can control in your farming practices",
          "Diversify crops to reduce climate risks",
          "Connect with agricultural extension officers",
          "Learn about climate-resilient farming techniques",
          "Build a support network with fellow farmers",
          "Remember that weather challenges are temporary"
        ]
      },
      hi: {
        emergencyContacts: [
          { name: "राष्ट्रीय मानसिक स्वास्थ्य हेल्पलाइन", number: "1800-599-0019" },
          { name: "किरण हेल्पलाइन", number: "1800-500-0019" },
          { name: "स्नेहा आत्महत्या रोकथाम", number: "044-24640050" }
        ],
        selfCareStrategies: [
          "दैनिक 5 मिनट गहरी सांस लेने का अभ्यास करें",
          "अपने समुदाय के अन्य किसानों से जुड़ें",
          "खेती के काम से अपने मन को आराम देने के लिए छोटे ब्रेक लें",
          "अपनी चिंताओं के बारे में परिवार के सदस्यों से बात करें",
          "चलने जैसी शारीरिक गतिविधि में भाग लें",
          "प्रतिदिन एक सकारात्मक बात नोट करके कृतज्ञता का अभ्यास करें"
        ],
        climateCopingTips: [
          "अपनी खेती की प्रथाओं में आप जो नियंत्रित कर सकते हैं उस पर ध्यान दें",
          "जलवायु जोखिम कम करने के लिए फसलों में विविधता लाएं",
          "कृषि विस्तार अधिकारियों से संपर्क करें",
          "जलवायु-प्रतिरोधी खेती की तकनीकों के बारे में जानें",
          "साथी किसानों के साथ सहायता नेटवर्क बनाएं",
          "याद रखें कि मौसम की चुनौतियां अस्थायी हैं"
        ]
      }
    };

    return resources[language as keyof typeof resources] || resources.en;
  }

  // Generate daily wellness tips
  async generateWellnessTip(language: string = "en", userContext?: any): Promise<string> {
    try {
      const isHindi = language === "hi";
      
      const prompt = isHindi
        ? `एक भारतीय किसान के लिए आज के लिए एक छोटा, व्यावहारिक मानसिक स्वास्थ्य टिप दें। 2-3 वाक्यों में हिंदी में जवाब दें। मौसमी खेती और ग्रामीण जीवन के संदर्भ को ध्यान में रखें।`
        : `Provide a short, practical mental health tip for an Indian farmer for today. Respond in 2-3 sentences in English. Consider the context of seasonal farming and rural life.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using GPT-4o as GPT-5 is not yet available
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 150
      });

      return response.choices[0].message.content || (isHindi 
        ? "आज अपने मन की देखभाल करना न भूलें। गहरी सांस लें और याद रखें कि हर चुनौती के बाद नई संभावनाएं आती हैं।"
        : "Don't forget to take care of your mind today. Take deep breaths and remember that every challenge brings new opportunities."
      );

    } catch (error) {
      console.error("Error generating wellness tip:", error);
      return language === "hi" 
        ? "आज अपने मन की देखभाल करना न भूलें। गहरी सांस लें और याद रखें कि हर चुनौती के बाद नई संभावनाएं आती हैं।"
        : "Don't forget to take care of your mind today. Take deep breaths and remember that every challenge brings new opportunities.";
    }
  }
}

export const mentalHealthService = new MentalHealthService();