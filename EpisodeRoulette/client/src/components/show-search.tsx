import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Tv, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Show } from "@shared/schema";

interface ShowSearchProps {
  onShowSelect: (show: any) => void;
}

export function ShowSearch({ onShowSelect }: ShowSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showResults, setShowResults] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["/api/shows/search", { q: debouncedQuery }],
    enabled: debouncedQuery.length >= 2,
    queryFn: async ({ queryKey }) => {
      const [, params] = queryKey;
      const url = new URLSearchParams(params as Record<string, string>);
      const response = await fetch(`/api/shows/search?${url}`);
      if (!response.ok) throw new Error("Failed to search shows");
      return response.json();
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowResults(value.length >= 2);
  };

  const handleShowSelect = async (show: any) => {
    try {
      // Always use TMDB data directly, no need to import
      onShowSelect(show);
      setShowResults(false);
      setSearchQuery("");
    } catch (error) {
      console.error("Error selecting show:", error);
    }
  };

  return (
    <section className="mb-8">
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Search for a TV Show</h2>
          
          <div className="relative mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Type a show name (e.g., Breaking Bad, Friends, The Office...)"
                className="pl-10 pr-4 py-3"
                value={searchQuery}
                onChange={handleInputChange}
                data-testid="input-show-search"
              />
              {isLoading && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            
            {showResults && searchResults && searchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-80 overflow-y-auto">
                {searchResults.map((show: any, index: number) => (
                  <div
                    key={show.showId || show.tmdbId || index}
                    className="p-3 hover:bg-accent cursor-pointer border-b border-border last:border-b-0 transition-colors"
                    onClick={() => handleShowSelect(show)}
                    data-testid={`result-show-${index}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-16 bg-muted rounded flex items-center justify-center overflow-hidden">
                        {show.posterPath ? (
                          <img 
                            src={show.posterPath} 
                            alt={show.showName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Tv className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-popover-foreground">{show.showName}</h3>
                        {show.firstAirDate && (
                          <p className="text-sm text-muted-foreground">
                            ({new Date(show.firstAirDate).getFullYear()})
                          </p>
                        )}
                        {show.seasonCount && (
                          <p className="text-xs text-muted-foreground">
                            {show.seasonCount} seasons
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
