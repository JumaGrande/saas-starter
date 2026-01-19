"use client";

import { useState } from "react";
import UrlAnalyzer from "@/components/funnel/UrlAnalyzer";
import MultistepForm from "@/components/funnel/MultistepForm";
import FunnelResult from "@/components/funnel/FunnelResult";
import { funnelFormSteps, FormData } from "@/lib/funnel/form-data";
import { FunnelResponse } from "@/lib/funnel/types";

export default function FunnelGeneratorPage() {
  const [showForm, setShowForm] = useState(false);
  const [initialData, setInitialData] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<FunnelResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate funnel");
      }

      const data_response = await response.json();
      setResult(data_response.funnel);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error generating funnel. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setShowForm(false);
    setInitialData({});
  };

  if (result) {
    return <FunnelResult result={result} onReset={handleReset} />;
  }

  if (!showForm) {
    return (
      <UrlAnalyzer
        onSkip={() => setShowForm(true)}
        onAnalyzed={(data) => {
          setInitialData(data);
          setShowForm(true);
        }}
      />
    );
  }

  return (
    <>
      {error && (
        <div className="mx-4 lg:mx-8 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          {error}
        </div>
      )}

      <MultistepForm
        steps={funnelFormSteps}
        onSubmit={handleSubmit}
        onBack={() => setShowForm(false)}
        isSubmitting={isSubmitting}
        initialData={initialData}
      />
    </>
  );
}
