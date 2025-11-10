import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shuffle, X, Tv } from "lucide-react";
import type { ShowWithSeasons } from "@shared/schema";

interface SelectedShowProps {
  show: any;
  onClear: () => void;
  onRandomEpisode: (tmdbId: number, seasonNumber?: number) => void;
  onSeasonChange?: (seasonNumber?: number) => void;
}

export function SelectedShow({ show, onClear, onRandomEpisode, onSeasonChange }: SelectedShowProps) {
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number | undefined>();

  const { data: showWithSeasons } = useQuery({
    queryKey: ["/api/shows/tmdb", show.tmdbId],
    enabled: !!show.tmdbId,
  });

  const handleRandomEpisode = () => {
    onRandomEpisode(show.tmdbId, selectedSeasonNumber);
  };

  const handleSeasonFilter = (seasonNumber?: number) => {
    setSelectedSeasonNumber(seasonNumber);
    onSeasonChange?.(seasonNumber);
  };

  const seasons = (showWithSeasons as ShowWithSeasons)?.seasons || [];

  return (
    <section className="mb-8">
      <Card>
        <CardContent className="p-6 fade-in">
          <div className="relative mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              className="absolute top-0 right-0"
              data-testid="button-clear-show"
            >
              <X className="h-4 w-4" />
            </Button>
            
            <div className="flex flex-col items-center space-y-4 pt-8">
              <div className="w-32 h-48 bg-muted rounded-md shadow-md overflow-hidden flex items-center justify-center">
                {show.posterPath ? (
                  <img 
                    src={show.posterPath} 
                    alt={`${show.showName} poster`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Tv className="h-12 w-12 text-muted-foreground" />
                )}
              </div>
              <div className="text-center w-full">
                <h2 className="text-2xl font-bold text-foreground" data-testid="text-show-title">
                  {show.showName}
                </h2>
                {show.overview && (
                  <p className="text-muted-foreground mt-1 text-center" data-testid="text-show-description">
                    {show.overview}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                  {show.firstAirDate && (
                    <span data-testid="text-show-year">
                      {new Date(show.firstAirDate).getFullYear()}
                    </span>
                  )}
                  {seasons.length > 0 && (
                    <span data-testid="text-show-seasons">
                      {seasons.length} seasons
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <Button
              onClick={handleRandomEpisode}
              className="inline-flex items-center px-8 py-4 text-lg font-semibold shadow-lg hover:scale-105 transition-all"
              data-testid="button-random-episode"
            >
              <Shuffle className="mr-3 h-5 w-5" />
              Get Random Episode
            </Button>
          </div>

          {seasons.length > 0 && (
            <div className="border-t border-border pt-6">
              <h3 className="text-sm font-medium text-foreground mb-3">Filter by Season (Optional)</h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedSeasonNumber === undefined ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSeasonFilter()}
                  data-testid="button-filter-all"
                >
                  All Episodes
                </Button>
                {seasons.map((season: any) => (
                  <Button
                    key={season.seasonNumber}
                    variant={selectedSeasonNumber === season.seasonNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSeasonFilter(season.seasonNumber)}
                    data-testid={`button-filter-season-${season.seasonNumber}`}
                  >
                    {season.seasonLabel || `Season ${season.seasonNumber}`}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
