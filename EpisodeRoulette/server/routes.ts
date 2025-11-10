import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { tmdbService } from "./services/tmdb";
import { z } from "zod";

const searchQuerySchema = z.object({
  q: z.string().min(1),
});

const randomEpisodeQuerySchema = z.object({
  tmdbId: z.string().transform(val => parseInt(val)),
  seasonNumber: z.string().optional().transform(val => val ? parseInt(val) : undefined),
});

const importShowSchema = z.object({
  tmdbId: z.number(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Search shows endpoint
  app.get("/api/shows/search", async (req, res) => {
    try {
      const { q } = searchQuerySchema.parse(req.query);
      
      // First search local database
      const localShows = await storage.searchShows(q);
      
      // If we have local results, return them
      if (localShows.length > 0) {
        return res.json(localShows);
      }
      
      // Otherwise, search TMDB
      const tmdbShows = await tmdbService.searchShows(q);
      res.json(tmdbShows);
    } catch (error) {
      console.error("Error searching shows:", error);
      res.status(500).json({ message: "Failed to search shows" });
    }
  });

  // Get show details with seasons from TMDB
  app.get("/api/shows/tmdb/:tmdbId", async (req, res) => {
    try {
      const tmdbId = parseInt(req.params.tmdbId);
      const showData = await tmdbService.getShowWithAllEpisodes(tmdbId);
      
      res.json(showData);
    } catch (error) {
      console.error("Error getting show from TMDB:", error);
      res.status(500).json({ message: "Failed to get show" });
    }
  });

  // Import show from TMDB
  app.post("/api/shows/import", async (req, res) => {
    try {
      const { tmdbId } = importShowSchema.parse(req.body);
      
      // Check if show already exists
      const existingShow = await storage.getShowByTmdbId(tmdbId);
      if (existingShow) {
        return res.json(existingShow);
      }
      
      // Import from TMDB
      const importedShow = await tmdbService.importShow(tmdbId);
      res.json(importedShow);
    } catch (error) {
      console.error("Error importing show:", error);
      res.status(500).json({ message: "Failed to import show" });
    }
  });

  // Get random episode directly from TMDB
  app.get("/api/episodes/random", async (req, res) => {
    try {
      const { tmdbId, seasonNumber } = randomEpisodeQuerySchema.parse(req.query);
      
      // Get show with all episodes from TMDB
      const showData = await tmdbService.getShowWithAllEpisodes(tmdbId);
      
      // Get random episode
      const episode = tmdbService.getRandomEpisode(showData.allEpisodes, seasonNumber);
      
      if (!episode) {
        return res.status(404).json({ message: "No episodes found for this show" });
      }
      
      res.json({
        ...episode,
        show: {
          tmdbId: showData.tmdbId,
          showName: showData.showName,
          overview: showData.overview,
          posterPath: showData.posterPath
        }
      });
    } catch (error) {
      console.error("Error getting random episode:", error);
      res.status(500).json({ message: "Failed to get random episode" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
