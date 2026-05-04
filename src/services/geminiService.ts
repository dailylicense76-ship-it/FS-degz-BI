import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

const ai = getAIClient();

export async function analyzeFinancialCompliance(dataSummary: string) {
  if (!ai) return null;
  const prompt = `You are a Philippine BIR Tax Compliance Expert and CPA. 
  Analyze the following financial statement summary for BIR compliance (Quarterly reporting). 
  Look for common issues like:
  - Missing required disclosures
  - Inconsistent balances
  - Unusual expense patterns
  - Classification errors (e.g., CapEx vs OpEx)
  - Tax compliance risks specific to the Philippines
  
  Data Summary:
  ${dataSummary}
  
  Return the analysis in a structured JSON format.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            complianceScore: { type: Type.NUMBER, description: "Score from 0 to 100" },
            warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            anomalies: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["complianceScore", "warnings", "recommendations", "anomalies"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
}

export async function mapExcelColumns(headers: string[]) {
  if (!ai) return null;
  const prompt = `Given the following Excel headers from a financial file: [${headers.join(", ")}].
  Map them to standard accounting fields: 'Account Code', 'Account Name', 'Category', 'Amount/Balance'.
  Return a mapping object where keys are standard fields and values are the excel headers.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mapping: {
              type: Type.OBJECT,
              properties: {
                accountCode: { type: Type.STRING },
                accountName: { type: Type.STRING },
                category: { type: Type.STRING },
                balance: { type: Type.STRING },
              }
            }
          }
        },
      },
    });
    return JSON.parse(response.text || "{}").mapping;
  } catch (error) {
    console.error("Column mapping failed:", error);
    return null;
  }
}
