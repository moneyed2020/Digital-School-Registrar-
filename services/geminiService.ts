import { GoogleGenAI } from "@google/genai";
import { Student } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateRegisterInsights = async (students: Student[]): Promise<string> => {
  try {
    const ai = getAIClient();
    
    // Simplification of data to send to LLM to save tokens and privacy
    const simplifiedData = students.map(s => ({
      adm: s.admissionNumber,
      join: s.dateOfAdmission,
      age_approx: s.dateOfBirth,
      sex: s.sex,
      prev_school: s.lastSchool,
      tc_in: s.transferCertificateNo,
      left: s.dateOfLeaving ? 'Yes' : 'No',
      tc_out: s.leavingCertificateNo,
      remarks: s.remarks,
      middle_name_present: !!s.middleName
    }));

    const prompt = `
      Analyze the following school admission register data and provide a brief "Head of School" executive summary.
      Focus on:
      1. Demographics (Gender balance).
      2. Admission trends (dates).
      3. Attrition/Withdrawal analysis (if any have left).
      4. Any notable patterns in remarks or previous schools.
      
      Keep it professional, concise, and formatted in Markdown.
      
      Data:
      ${JSON.stringify(simplifiedData)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate insights at this time. Please check API Key configuration.";
  }
};