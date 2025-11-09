
import { GoogleGenAI, Type } from "@google/genai";
import type { Airport, FlightData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const flightDataSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      departure_city: {
        type: Type.STRING,
        description: 'The name of the departure city.',
      },
      departure_country: {
        type: Type.STRING,
        description: 'The name of the departure country.',
      },
      latitude: {
        type: Type.NUMBER,
        description: 'The latitude of the departure city.',
      },
      longitude: {
        type: Type.NUMBER,
        description: 'The longitude of the departure city.',
      },
      flight_count: {
        type: Type.INTEGER,
        description: 'The number of flights from this city within the specified date range.',
      },
    },
    required: ['departure_city', 'departure_country', 'latitude', 'longitude', 'flight_count'],
  },
};

export const generateFlightData = async (
  arrivalAirport: Airport,
  startDate: string,
  endDate: string
): Promise<FlightData[]> => {
  const prompt = `
    You are an expert aviation data analyst.
    For a flight visualization tool, generate a realistic JSON array of international inbound flights to ${arrivalAirport.name} (${arrivalAirport.code}), South Korea.
    The data should be for the period between ${startDate} and ${endDate}.
    Generate between 25 and 40 flight origin points from various countries around the world, with a realistic distribution of flight counts. Prioritize major international hubs and cities with significant traffic to South Korea.
    The 'flight_count' should be a random integer between 5 and 150, representing the total number of flights from that origin during the given date range.
    The JSON array must conform to the provided schema. Do not include any markdown formatting like \`\`\`json.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: flightDataSchema,
    },
  });

  const text = response.text.trim();
  
  try {
    const data = JSON.parse(text);
    // Basic validation to ensure we have an array
    if (Array.isArray(data)) {
        return data as FlightData[];
    }
    console.error("Parsed response is not an array:", data);
    return [];
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON:", text);
    throw new Error("The AI returned data in an invalid format.");
  }
};
