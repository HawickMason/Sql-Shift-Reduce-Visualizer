import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ParsingResult, ParserStep, ActionType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parserSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepId: { type: Type.INTEGER },
          stack: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "The current state of the parser stack"
          },
          buffer: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "The remaining tokens in the input buffer"
          },
          actionType: { 
            type: Type.STRING, 
            enum: ["INIT", "SHIFT", "REDUCE", "ACCEPT", "ERROR"] 
          },
          ruleApplied: { 
            type: Type.STRING,
            description: "The grammar rule used if action is REDUCE, e.g., 'Column -> id'" 
          },
          explanation: { 
            type: Type.STRING,
            description: "Short description of what happened in this step" 
          }
        },
        required: ["stepId", "stack", "buffer", "actionType", "explanation"]
      }
    },
    success: { type: Type.BOOLEAN },
    error: { type: Type.STRING }
  },
  required: ["steps", "success"]
};

export const parseSqlWithGemini = async (sql: string): Promise<ParsingResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Perform a simulation of a Shift-Reduce Parser (Bottom-Up Parsing) for the following SQL query: "${sql}".
      
      Treat the SQL keywords (SELECT, FROM, WHERE, etc.) and identifiers as tokens.
      Break down the process step-by-step.
      
      Rules of the simulation:
      1. Start with an empty stack and the full tokenized query in the buffer.
      2. SHIFT: Move a token from Buffer to Stack.
      3. REDUCE: Replace symbols on top of the Stack with a Non-Terminal based on standard SQL Grammar rules (simplify if needed, e.g., 'id' -> 'ColumnName', 'ColumnName, ColumnName' -> 'ColumnList').
      4. ACCEPT: When the stack contains only the Start Symbol (e.g., 'Statement') and buffer is empty.
      
      Provide a logical sequence that visually demonstrates the parsing.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: parserSchema,
        systemInstruction: "You are a compiler design expert visualizing a Shift-Reduce parser for SQL."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const result = JSON.parse(text) as ParsingResult;
    return result;

  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    return {
      success: false,
      steps: [],
      error: "Failed to parse SQL. Please try again."
    };
  }
};