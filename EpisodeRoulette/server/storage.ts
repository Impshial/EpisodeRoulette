import { 
  shows, 
  seasons, 
  episodes, 
  type Show, 
  type Season, 
  type Episode, 
  type InsertShow, 
  type InsertSeason, 
  type InsertEpisode,
  type ShowWithSeasons,
  type EpisodeWithShow,
  type User,
  type InsertUser,
  users
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, sql, and, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods (keeping for compatibility)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Show methods
  searchShows(query: string): Promise<Show[]>;
  createShow(show: InsertShow): Promise<Show>;
  getShowById(showId: string): Promise<Show | undefined>;
  getShowWithSeasons(showId: string): Promise<ShowWithSeasons | undefined>;
  getShowByTmdbId(tmdbId: number): Promise<Show | undefined>;
  
  // Season methods
  createSeason(season: InsertSeason): Promise<Season>;
  getSeasonsByShowId(showId: string): Promise<Season[]>;
  getSeasonByTmdbId(tmdbId: number): Promise<Season | undefined>;
  
  // Episode methods
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  getRandomEpisodeFromShow(showId: string, seasonId?: string): Promise<EpisodeWithShow | undefined>;
  getEpisodesByShowId(showId: string): Promise<Episode[]>;
  getEpisodesBySeasonId(seasonId: string): Promise<Episode[]>;
  getEpisodeByTmdbId(tmdbId: number): Promise<Episode | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async searchShows(query: string): Promise<Show[]> {
    return await db
      .select()
      .from(shows)
      .where(ilike(shows.showName, `%${query}%`))
      .limit(10);
  }

  async createShow(show: InsertShow): Promise<Show> {
    const [createdShow] = await db
      .insert(shows)
      .values(show)
      .returning();
    return createdShow;
  }

  async getShowById(showId: string): Promise<Show | undefined> {
    const [show] = await db
      .select()
      .from(shows)
      .where(eq(shows.showId, showId));
    return show || undefined;
  }

  async getShowWithSeasons(showId: string): Promise<ShowWithSeasons | undefined> {
    const show = await this.getShowById(showId);
    if (!show) return undefined;

    const showSeasons = await this.getSeasonsByShowId(showId);
    return {
      ...show,
      seasons: showSeasons,
    };
  }

  async getShowByTmdbId(tmdbId: number): Promise<Show | undefined> {
    const [show] = await db
      .select()
      .from(shows)
      .where(eq(shows.tmdbId, tmdbId));
    return show || undefined;
  }

  async createSeason(season: InsertSeason): Promise<Season> {
    const [createdSeason] = await db
      .insert(seasons)
      .values(season)
      .returning();
    return createdSeason;
  }

  async getSeasonsByShowId(showId: string): Promise<Season[]> {
    return await db
      .select()
      .from(seasons)
      .where(eq(seasons.showId, showId))
      .orderBy(seasons.seasonNumber);
  }

  async getSeasonByTmdbId(tmdbId: number): Promise<Season | undefined> {
    const [season] = await db
      .select()
      .from(seasons)
      .where(eq(seasons.tmdbId, tmdbId));
    return season || undefined;
  }

  async createEpisode(episode: InsertEpisode): Promise<Episode> {
    const [createdEpisode] = await db
      .insert(episodes)
      .values(episode)
      .returning();
    return createdEpisode;
  }

  async getRandomEpisodeFromShow(showId: string, seasonId?: string): Promise<EpisodeWithShow | undefined> {
    const whereConditions = seasonId 
      ? and(eq(episodes.showId, showId), eq(episodes.seasonId, seasonId))
      : eq(episodes.showId, showId);

    const [episode] = await db
      .select({
        episodeId: episodes.episodeId,
        showId: episodes.showId,
        seasonId: episodes.seasonId,
        episodeNumberDisplay: episodes.episodeNumberDisplay,
        episodeSequence: episodes.episodeSequence,
        segmentOrder: episodes.segmentOrder,
        episodeTitle: episodes.episodeTitle,
        episodeSynopsis: episodes.episodeSynopsis,
        airDate: episodes.airDate,
        runtimeMinutes: episodes.runtimeMinutes,
        productionCode: episodes.productionCode,
        isSpecial: episodes.isSpecial,
        tmdbId: episodes.tmdbId,
        show: shows,
        season: seasons,
      })
      .from(episodes)
      .innerJoin(shows, eq(episodes.showId, shows.showId))
      .leftJoin(seasons, eq(episodes.seasonId, seasons.seasonId))
      .where(whereConditions)
      .orderBy(sql`RANDOM()`)
      .limit(1);

    if (!episode) return undefined;

    return {
      episodeId: episode.episodeId,
      showId: episode.showId,
      seasonId: episode.seasonId,
      episodeNumberDisplay: episode.episodeNumberDisplay,
      episodeSequence: episode.episodeSequence,
      segmentOrder: episode.segmentOrder,
      episodeTitle: episode.episodeTitle,
      episodeSynopsis: episode.episodeSynopsis,
      airDate: episode.airDate,
      runtimeMinutes: episode.runtimeMinutes,
      productionCode: episode.productionCode,
      isSpecial: episode.isSpecial,
      tmdbId: episode.tmdbId,
      show: episode.show,
      season: episode.season,
    };
  }

  async getEpisodesByShowId(showId: string): Promise<Episode[]> {
    return await db
      .select()
      .from(episodes)
      .where(eq(episodes.showId, showId))
      .orderBy(episodes.episodeSequence);
  }

  async getEpisodesBySeasonId(seasonId: string): Promise<Episode[]> {
    return await db
      .select()
      .from(episodes)
      .where(eq(episodes.seasonId, seasonId))
      .orderBy(episodes.episodeSequence);
  }

  async getEpisodeByTmdbId(tmdbId: number): Promise<Episode | undefined> {
    const [episode] = await db
      .select()
      .from(episodes)
      .where(eq(episodes.tmdbId, tmdbId));
    return episode || undefined;
  }
}

export const storage = new DatabaseStorage();
