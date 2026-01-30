"use client";

import { useState } from "react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Search,
  Loader2,
  FileText,
  Calendar,
  Database,
  Copy,
  Check,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface SearchResult {
  id: string;
  score: number;
  source: {
    title: string;
    filename: string;
    content: string;
    uploadedAt: string;
  };
  highlight?: {
    content?: string[];
  };
}

export function SearchDocuments() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const response = await api.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(response.data);
    } catch (error) {
      console.error("Search failed", error);
      toast.error("Search failed. Please try again.");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyContent = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Content copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-md">
        <CardHeader>
          <CardTitle>Search in Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for drugs, diseases, symptoms..."
                className="pl-10 h-12 text-lg"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="px-8"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                "Search"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results Area */}
      {hasSearched && (
        <div className="space-y-4">
          {isLoading ? (
            // Loading Skeletons
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-48" />
              </div>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="border-primary/10">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 w-full">
                        <Skeleton className="h-10 w-10 rounded-lg" />
                        <div className="space-y-2 w-3/4">
                          <Skeleton className="h-6 w-1/3" />
                          <Skeleton className="h-4 w-1/4" />
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <Skeleton className="h-24 w-full rounded-md" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  {results.length} result{results.length !== 1 ? "s" : ""} found
                </h2>
                {results.length > 0 && (
                  <Badge variant="outline" className="text-muted-foreground">
                    Query: "{query}"
                  </Badge>
                )}
              </div>

              {results.length === 0 ? (
                <Card className="bg-muted/30 border-dashed">
                  <CardContent className="text-center py-12 text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">
                      No documents found matching your query.
                    </p>
                    <p className="text-sm">
                      Try using different keywords or broader terms.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {results.map((result) => (
                    <Card
                      key={result.id}
                      className="overflow-hidden transition-all hover:shadow-md border-l-4 border-l-primary/60"
                    >
                      <CardHeader className="pb-2 bg-muted/10">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                              <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg leading-tight text-primary">
                                {result.source.title || result.source.filename}
                              </h3>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                <span className="flex items-center gap-1">
                                  <Database className="h-3 w-3" />
                                  {result.source.filename}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(
                                    result.source.uploadedAt,
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Badge
                            variant={
                              result.score > 10 ? "default" : "secondary"
                            }
                            className="text-xs"
                          >
                            Relevance: {result.score.toFixed(2)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="bg-muted/30 p-4 rounded-md text-sm leading-relaxed border relative group">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity bg-background shadow-sm"
                            onClick={() =>
                              copyContent(result.source.content, result.id)
                            }
                            title="Copy full content"
                          >
                            {copiedId === result.id ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>

                          {result.highlight && result.highlight.content ? (
                            <div
                              className="prose dark:prose-invert max-w-none text-muted-foreground"
                              dangerouslySetInnerHTML={{
                                __html: result.highlight.content
                                  .join(" ... ")
                                  .replace(
                                    /<em>/g,
                                    '<span class="bg-yellow-200 dark:bg-yellow-900/60 text-foreground font-medium px-1 rounded">',
                                  )
                                  .replace(/<\/em>/g, "</span>"),
                              }}
                            />
                          ) : (
                            <div className="text-muted-foreground">
                              {result.source.content
                                ? result.source.content.substring(0, 300) +
                                  "..."
                                : "No content preview available."}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
