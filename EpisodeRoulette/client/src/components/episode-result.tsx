import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shuffle, Calendar, Clock } from "lucide-react";
import type { EpisodeWithShow } from "@shared/schema";

interface EpisodeResultProps {
  episode: any; // Using any since we're now getting TMDB data structure
  onGetAnother: () => void;
  selectedSeasonNumber?: number;
}

export function EpisodeResult({ episode, onGetAnother, selectedSeasonNumber }: EpisodeResultProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Unknown";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatRuntime = (minutes: number | null) => {
    if (!minutes) return "Unknown";
    return `${minutes} minutes`;
  };

  const seasonDisplay = episode.seasonNumber 
    ? `Season ${episode.seasonNumber}, Episode ${episode.episodeNumber}`
    : `Episode ${episode.episodeNumber}`;

  const episodeNumber = episode.seasonNumber 
    ? `S${episode.seasonNumber}E${episode.episodeNumber}`
    : `E${episode.episodeNumber}`;

  return (
    <section className="mb-8" data-testid="section-episode-result">
      <Card className="overflow-hidden episode-card fade-in">
        {/* Episode Header */}
        <div className="bg-primary p-6 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2" data-testid="text-episode-title">
                {episode.episodeTitle}
              </h2>
              <div className="flex items-center space-x-4 text-primary-foreground/90">
                <span className="flex items-center" data-testid="text-episode-air-date">
                  <Calendar className="mr-2 h-4 w-4" />
                  {formatDate(episode.airDate)}
                </span>
                <span className="flex items-center" data-testid="text-episode-runtime">
                  <Clock className="mr-2 h-4 w-4" />
                  {formatRuntime(episode.runtimeMinutes)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold" data-testid="text-episode-number">
                {episodeNumber}
              </div>
              <div className="text-sm opacity-90" data-testid="text-episode-season">
                {episode.seasonLabel ? `${episode.seasonLabel}, Episode ${episode.episodeNumber}` : seasonDisplay}
              </div>
            </div>
          </div>
        </div>

        {/* Episode Content */}
        <CardContent className="p-6">
          {/* Synopsis */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 text-foreground">Synopsis</h3>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-episode-synopsis">
              {episode.episodeSynopsis || "No synopsis available for this episode."}
            </p>
          </div>

          {/* Episode Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-muted rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">Production Code</div>
              <div className="font-medium" data-testid="text-production-code">
                {episode.productionCode || "N/A"}
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">Episode Type</div>
              <div className="font-medium" data-testid="text-episode-type">
                {episode.isSpecial ? "Special Episode" : "Regular Episode"}
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">Show</div>
              <div className="font-medium" data-testid="text-show-name">
                {episode.show?.showName || episode.showName}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center pt-4 border-t border-border">
            <Button
              onClick={onGetAnother}
              variant="secondary"
              data-testid="button-get-another"
            >
              <Shuffle className="mr-2 h-4 w-4" />
              Get Another Episode
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
