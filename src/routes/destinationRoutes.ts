import { Router } from 'express';
import { TravelService } from '../services/travelService';
import { DestinationCreateSchema, DestinationUpdateSchema, RatingSchema } from '../models/destination.schema';

const router = Router();

// Listar e filtrar
router.get('/', async (req, res) => {
  try {
    const { type, location, minRating } = req.query;
    const destinations = await TravelService.listDestinations({
      type: type as string,
      location: location as string,
      minRating: minRating ? parseFloat(minRating as string) : undefined,
    });
    res.json(destinations);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar destinos' });
  }
});

// Criar
router.post('/', async (req, res) => {
  try {
    const validated = DestinationCreateSchema.parse(req.body);
    const destination = await TravelService.createDestination(validated);
    res.status(201).json(destination);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Detalhes
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const dest = await TravelService.getDestination(id);
    if (!dest) return res.status(404).json({ error: 'Destino não encontrado' });
    res.json(dest);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar destino' });
  }
});

// Atualizar
router.patch('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const validated = DestinationUpdateSchema.parse(req.body);
    const updated = await TravelService.updateDestination(id, validated);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Excluir
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await TravelService.deleteDestination(id);
    res.json({ message: 'Destino removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir destino' });
  }
});

// Avaliar
router.post('/:id/rate', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { stars } = RatingSchema.parse(req.body);
    const updated = await TravelService.rateDestination(id, stars);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.errors || error.message });
  }
});

// Alternar favorito
router.post('/:id/favorite', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updated = await TravelService.toggleFavorite(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar favorito' });
  }
});

// Sugestões IA
router.get('/suggestions/ai', async (req, res) => {
  try {
    const { type, minRating } = req.query;
    const suggestions = await TravelService.getAISuggestions({
      type: type as string,
      minRating: minRating ? parseFloat(minRating as string) : undefined,
    });
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter sugestões' });
  }
});

export default router;
