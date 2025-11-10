import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, uuid, smallint, date, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const shows = pgTable("shows", {
  showId: uuid("show_id").primaryKey().default(sql`gen_random_uuid()`),
  showName: varchar("show_name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).unique(),
  tmdbId: integer("tmdb_id").unique(),
  overview: text("overview"),
  firstAirDate: date("first_air_date"),
  posterPath: varchar("poster_path", { length: 500 }),
});

export const seasons = pgTable("seasons", {
  seasonId: uuid("season_id").primaryKey().default(sql`gen_random_uuid()`),
  showId: uuid("show_id").notNull().references(() => shows.showId),
  seasonNumber: smallint("season_number").notNull(),
  seasonLabel: varchar("season_label", { length: 50 }),
  releaseYear: smallint("release_year"),
  tmdbId: integer("tmdb_id").unique(),
  episodeCount: integer("episode_count"),
});

export const episodes = pgTable("episodes", {
  episodeId: uuid("episode_id").primaryKey().default(sql`gen_random_uuid()`),
  showId: uuid("show_id").notNull().references(() => shows.showId),
  seasonId: uuid("season_id").references(() => seasons.seasonId),
  episodeNumberDisplay: varchar("episode_number_display", { length: 10 }).notNull(),
  episodeSequence: integer("episode_sequence").notNull(),
  segmentOrder: smallint("segment_order").default(0),
  episodeTitle: varchar("episode_title", { length: 255 }).notNull(),
  episodeSynopsis: text("episode_synopsis"),
  airDate: date("air_date"),
  runtimeMinutes: smallint("runtime_minutes"),
  productionCode: varchar("production_code", { length: 50 }),
  isSpecial: boolean("is_special").default(false),
  tmdbId: integer("tmdb_id").unique(),
});

export const showsRelations = relations(shows, ({ many }) => ({
  seasons: many(seasons),
  episodes: many(episodes),
}));

export const seasonsRelations = relations(seasons, ({ one, many }) => ({
  show: one(shows, {
    fields: [seasons.showId],
    references: [shows.showId],
  }),
  episodes: many(episodes),
}));

export const episodesRelations = relations(episodes, ({ one }) => ({
  show: one(shows, {
    fields: [episodes.showId],
    references: [shows.showId],
  }),
  season: one(seasons, {
    fields: [episodes.seasonId],
    references: [seasons.seasonId],
  }),
}));

export const insertShowSchema = createInsertSchema(shows).omit({
  showId: true,
});

export const insertSeasonSchema = createInsertSchema(seasons).omit({
  seasonId: true,
});

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  episodeId: true,
});

export const selectShowSchema = createSelectSchema(shows);
export const selectSeasonSchema = createSelectSchema(seasons);
export const selectEpisodeSchema = createSelectSchema(episodes);

export type InsertShow = z.infer<typeof insertShowSchema>;
export type InsertSeason = z.infer<typeof insertSeasonSchema>;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;

export type Show = typeof shows.$inferSelect;
export type Season = typeof seasons.$inferSelect;
export type Episode = typeof episodes.$inferSelect;

export type ShowWithSeasons = Show & {
  seasons: Season[];
};

export type ShowWithEpisodes = Show & {
  episodes: Episode[];
};

export type EpisodeWithShow = Episode & {
  show: Show;
  season: Season | null;
};

// Remove the old users table exports since we're not using them
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
