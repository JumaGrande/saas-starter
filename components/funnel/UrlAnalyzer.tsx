"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { FormData } from "@/lib/funnel/form-data";

interface UrlAnalyzerProps {
  onSkip: () => void;
  onAnalyzed: (data: Partial<FormData>) => void;
}

export default function UrlAnalyzer({ onSkip, onAnalyzed }: UrlAnalyzerProps) {
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!url.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      // Add https if missing
      let normalizedUrl = url.trim();
      if (!normalizedUrl.startsWith("http://") && !normalizedUrl.startsWith("https://")) {
        normalizedUrl = "https://" + normalizedUrl;
      }

      const response = await fetch("/api/analyze-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to analyze URL");
      }

      const { analysis } = await response.json();

      // Convert analysis to FormData format (remove nulls)
      const formData: Partial<FormData> = {
        analyzed_url: normalizedUrl,
      };
      for (const [key, value] of Object.entries(analysis)) {
        if (value !== null) {
          formData[key] = value as string | string[];
        }
      }

      onAnalyzed(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error analyzing URL");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && url.trim() && !isAnalyzing) {
      handleAnalyze();
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 mb-4">
            <Sparkles className="h-8 w-8 text-orange-500" />
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Funnel Generator
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Enter your website URL and we'll analyze it to pre-fill the form, or skip to start from scratch.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="url"
                  placeholder="https://your-website.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="pl-10 h-12 text-base"
                  disabled={isAnalyzing}
                />
              </div>

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={onSkip}
                  disabled={isAnalyzing}
                >
                  Skip
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                  onClick={handleAnalyze}
                  disabled={!url.trim() || isAnalyzing}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Analyze & Pre-fill
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
