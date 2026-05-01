import prisma from '../lib/prisma';
import { DestinationCreate, DestinationUpdate } from '../models/destination.schema';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export class TravelService {
  static async createDestination(data: DestinationCreate) {
    return prisma.destination.create({ data });
  }

  static async listDestinations(filters: { type?: string; location?: string; minRating?: number }) {
    const { type, location, minRating } = filters;
    return prisma.destination.findMany({
      where: {
        AND: [
          type ? { type } : {},
          location ? { location: { contains: location } } : {},
          minRating ? { averageRating: { gte: minRating } } : {},
        ],
      },
    });
  }

  static async getDestination(id: number) {
    return prisma.destination.findUnique({ where: { id } });
  }

  static async updateDestination(id: number, data: DestinationUpdate) {
    return prisma.destination.update({
      where: { id },
      data,
    });
  }

  static async deleteDestination(id: number) {
    return prisma.destination.delete({ where: { id } });
  }

  static async rateDestination(id: number, stars: number) {
    const dest = await prisma.destination.findUnique({ where: { id } });
    if (!dest) throw new Error('Destino não encontrado');

    const totalStars = (dest.averageRating || 0) * (dest.numberOfReviews || 0);
    const newCount = (dest.numberOfReviews || 0) + 1;
    const newAverage = (totalStars + stars) / newCount;

    return prisma.destination.update({
      where: { id },
      data: {
        averageRating: newAverage,
        numberOfReviews: newCount,
      },
    });
  }

  static async toggleFavorite(id: number) {
    const dest = await prisma.destination.findUnique({ where: { id } });
    if (!dest) throw new Error('Destino não encontrado');

    return prisma.destination.update({
      where: { id },
      data: { isFavorite: !dest.isFavorite },
    });
  }

  static async getAISuggestions(preferences: { type?: string; minRating?: number }) {
    const destinations = await prisma.destination.findMany({
      where: {
        AND: [
          preferences.type ? { type: preferences.type } : {},
          { averageRating: { gte: preferences.minRating || 0 } }
        ]
      },
      take: 5
    });

    if (destinations.length === 0) {
      return { 
        suggestions: [], 
        aiMessage: "Desculpe, não encontrei destinos no banco de dados que correspondam às suas preferências ainda." 
      };
    }

    const destString = destinations.map(d => `${d.name} (${d.type}) em ${d.location}: ${d.description}`).join('\n');
    
    const prompt = `Com base nestes destinos turísticos:
${destString}

Sugira os 3 melhores para alguém que gosta de "${preferences.type || 'qualquer coisa'}" e quer algo com avaliação mínima de ${preferences.minRating || 4}.
Responda de forma curta e inspiradora em Português do Brasil.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      const aiMessage = response.text || "Aqui estão alguns destinos que você pode gostar!";
      return { suggestions: destinations, aiMessage };
    } catch (error) {
      console.error('Gemini Error:', error);
      return { suggestions: destinations, aiMessage: "Aqui estão alguns destinos que você pode gostar!" };
    }
  }
}
