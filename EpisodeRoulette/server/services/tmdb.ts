import { storage } from "../storage";
import { type InsertShow, type InsertSeason, type InsertEpisode } from "@shared/schema";

const TMDB_API_KEY = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || "";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

interface TMDBShow {
  id: number;
  name: string;
  overview: string;
  first_air_date: string;
  poster_path: string | null;
  number_of_seasons: number;
}

interface TMDBSeason {
  id: number;
  season_number: number;
  name: string;
  air_date: string;
  episode_count: number;
  episodes?: TMDBEpisode[];
}

interface TMDBEpisode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  air_date: string;
  runtime: number | null;
  production_code: string | null;
}

interface TMDBSearchResult {
  results: TMDBShow[];
}

class TMDBService {
  private async fetchFromTMDB(endpoint: string): Promise<any> {
    if (!TMDB_API_KEY) {
      throw new Error("TMDB API key not configured");
    }

    const url = `${TMDB_BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${TMDB_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }

  async getShowWithAllEpisodes(tmdbId: number): Promise<any> {
    try {
      // Get show details
      const showData: TMDBShow = await this.fetchFromTMDB(`/tv/${tmdbId}`);
      
      // Get all seasons with episodes
      const seasons = [];
      const allEpisodes = [];
      
      for (let seasonNum = 1; seasonNum <= showData.number_of_seasons; seasonNum++) {
        try {
          const seasonData: TMDBSeason = await this.fetchFromTMDB(`/tv/${tmdbId}/season/${seasonNum}`);
          
          seasons.push({
            tmdbId: seasonData.id,
            seasonNumber: seasonData.season_number,
            seasonLabel: seasonData.name,
            releaseYear: seasonData.air_date ? new Date(seasonData.air_date).getFullYear() : null,
            episodeCount: seasonData.episode_count,
            episodes: seasonData.episodes || []
          });

          // Add episodes to the complete list
          if (seasonData.episodes) {
            seasonData.episodes.forEach(episode => {
              allEpisodes.push({
                tmdbId: episode.id,
                episodeNumber: episode.episode_number,
                episodeTitle: episode.name,
                episodeSynopsis: episode.overview,
                airDate: episode.air_date,
                runtimeMinutes: episode.runtime,
                productionCode: episode.production_code,
                seasonNumber: seasonData.season_number,
                seasonLabel: seasonData.name,
                showName: showData.name,
                showTmdbId: showData.id
              });
            });
          }
        } catch (seasonError) {
          console.error(`Error fetching season ${seasonNum} for show ${tmdbId}:`, seasonError);
          // Continue with other seasons
        }
      }
      
      return {
        tmdbId: showData.id,
        showName: showData.name,
        overview: showData.overview,
        firstAirDate: showData.first_air_date,
        posterPath: showData.poster_path ? `https://image.tmdb.org/t/p/w500${showData.poster_path}` : null,
        seasons,
        allEpisodes
      };
    } catch (error) {
      console.error("Error fetching show with episodes from TMDB:", error);
      throw error;
    }
  }

  getRandomEpisode(allEpisodes: any[], seasonNumber?: number): any {
    let episodesToChooseFrom = allEpisodes;
    
    if (seasonNumber) {
      episodesToChooseFrom = allEpisodes.filter(ep => ep.seasonNumber === seasonNumber);
    }
    
    if (episodesToChooseFrom.length === 0) {
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * episodesToChooseFrom.length);
    return episodesToChooseFrom[randomIndex];
  }

  async searchShows(query: string): Promise<any[]> {
    try {
      const data: TMDBSearchResult = await this.fetchFromTMDB(`/search/tv?query=${encodeURIComponent(query)}`);
      
      return data.results.map(show => ({
        tmdbId: show.id,
        showName: show.name,
        overview: show.overview,
        firstAirDate: show.first_air_date,
        posterPath: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : null,
        seasonCount: show.number_of_seasons,
      }));
    } catch (error) {
      console.error("Error searching TMDB:", error);
      return [];
    }
  }

  async importShow(tmdbId: number): Promise<any> {
    try {
      // Get show details
      const showData: TMDBShow = await this.fetchFromTMDB(`/tv/${tmdbId}`);
      
      // Create show
      const insertShow: InsertShow = {
        showName: showData.name,
        slug: showData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        tmdbId: showData.id,
        overview: showData.overview,
        firstAirDate: showData.first_air_date || null,
        posterPath: showData.poster_path ? `https://image.tmdb.org/t/p/w500${showData.poster_path}` : null,
      };
      
      const createdShow = await storage.createShow(insertShow);
      
      // Import seasons and episodes
      for (let seasonNum = 1; seasonNum <= showData.number_of_seasons; seasonNum++) {
        try {
          const seasonData: TMDBSeason = await this.fetchFromTMDB(`/tv/${tmdbId}/season/${seasonNum}`);
          
          const insertSeason: InsertSeason = {
            showId: createdShow.showId,
            seasonNumber: seasonData.season_number,
            seasonLabel: seasonData.name,
            releaseYear: seasonData.air_date ? new Date(seasonData.air_date).getFullYear() : null,
            tmdbId: seasonData.id,
            episodeCount: seasonData.episode_count,
          };
          
          const createdSeason = await storage.createSeason(insertSeason);
          
          // Import episodes for this season
          if (seasonData.episodes) {
            for (const episodeData of seasonData.episodes) {
              const insertEpisode: InsertEpisode = {
                showId: createdShow.showId,
                seasonId: createdSeason.seasonId,
                episodeNumberDisplay: episodeData.episode_number.toString(),
                episodeSequence: episodeData.episode_number,
                segmentOrder: 0,
                episodeTitle: episodeData.name,
                episodeSynopsis: episodeData.overview,
                airDate: episodeData.air_date || null,
                runtimeMinutes: episodeData.runtime,
                productionCode: episodeData.production_code,
                isSpecial: false,
                tmdbId: episodeData.id,
              };
              
              await storage.createEpisode(insertEpisode);
            }
          }
        } catch (seasonError) {
          console.error(`Error importing season ${seasonNum} for show ${tmdbId}:`, seasonError);
          // Continue with other seasons
        }
      }
      
      return createdShow;
    } catch (error) {
      console.error("Error importing show from TMDB:", error);
      throw error;
    }
  }
}

export const tmdbService = new TMDBService();
