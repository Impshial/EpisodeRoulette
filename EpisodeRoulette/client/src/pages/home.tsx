import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShowSearch } from "@/components/show-search";
import { SelectedShow } from "@/components/selected-show";
import { EpisodeResult } from "@/components/episode-result";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shuffle, Moon, Sun } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EpisodeWithShow } from "@shared/schema";

export default function Home() {
  const [selectedShow, setSelectedShow] = useState<any>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<EpisodeWithShow | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: randomEpisode, isLoading: isLoadingEpisode } = useQuery({
    queryKey: ["/api/episodes/random", selectedShow?.showId],
    enabled: false, // We'll trigger this manually
  });

  const handleShowSelect = (show: any) => {
    setSelectedShow({ ...show, selectedSeasonNumber: undefined });
    setSelectedEpisode(null);
  };

  const handleClearShow = () => {
    setSelectedShow(null);
    setSelectedEpisode(null);
  };

  const handleRandomEpisode = async (tmdbId: number, seasonNumber?: number) => {
    try {
      const params = new URLSearchParams({ tmdbId: tmdbId.toString() });
      if (seasonNumber) params.append("seasonNumber", seasonNumber.toString());
      
      const response = await fetch(`/api/episodes/random?${params}`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to get random episode");
      }
      
      const episode = await response.json();
      setSelectedEpisode(episode);
      
      // Scroll to episode result
      setTimeout(() => {
        document.querySelector('[data-testid="section-episode-result"]')?.scrollIntoView({ 
          behavior: 'smooth' 
        });
      }, 100);
    } catch (error) {
      console.error("Error getting random episode:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get random episode",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Shuffle className="text-primary-foreground h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Episode Roulette</h1>
                <p className="text-sm text-muted-foreground">Discover episodes from your favorite TV shows</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Show Search Section */}
        <ShowSearch onShowSelect={handleShowSelect} />

        {/* Selected Show Section */}
        {selectedShow && (
          <SelectedShow
            show={selectedShow}
            onClear={handleClearShow}
            onRandomEpisode={handleRandomEpisode}
            onSeasonChange={(seasonNumber) => 
              setSelectedShow(prev => ({ ...prev, selectedSeasonNumber: seasonNumber }))
            }
          />
        )}

        {/* Episode Result Section */}
        {selectedEpisode && (
          <EpisodeResult
            episode={selectedEpisode}
            onGetAnother={() => handleRandomEpisode(selectedShow.tmdbId, selectedShow.selectedSeasonNumber)}
            selectedSeasonNumber={selectedShow.selectedSeasonNumber}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">Random Episode Selector - Discover your next watch</p>
            <p className="text-xs mt-2">Powered by TMDB</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
