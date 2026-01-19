"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Step, Question, FormData } from "@/lib/funnel/form-data";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface MultistepFormProps {
  steps: Step[];
  onSubmit: (data: FormData) => void;
  onBack?: () => void;
  isSubmitting?: boolean;
  initialData?: Partial<FormData>;
}

export default function MultistepForm({
  steps,
  onSubmit,
  onBack,
  isSubmitting = false,
  initialData = {},
}: MultistepFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(initialData as FormData);

  const step = steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const updateField = (questionId: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleMultiselect = (questionId: string, option: string) => {
    const current = (formData[questionId] as string[]) || [];
    const updated = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    updateField(questionId, updated);
  };

  const isStepValid = () => {
    return step.questions.every((q) => {
      if (!q.required) return true;
      const value = formData[q.id];
      if (Array.isArray(value)) return value.length > 0;
      return value && value.trim() !== "";
    });
  };

  const handleNext = () => {
    if (isLastStep) {
      onSubmit(formData);
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (isFirstStep && onBack) {
      onBack();
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const renderQuestion = (question: Question) => {
    const value = formData[question.id];

    switch (question.type) {
      case "textarea":
        return (
          <textarea
            id={question.id}
            value={(value as string) || ""}
            onChange={(e) => updateField(question.id, e.target.value)}
            placeholder={question.placeholder}
            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        );

      case "select":
        return (
          <div className="grid grid-cols-1 gap-2">
            {question.options?.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => updateField(question.id, option)}
                className={cn(
                  "px-4 py-3 text-left border rounded-md transition-colors text-sm",
                  value === option
                    ? "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                    : "border-input hover:border-gray-300 dark:hover:border-gray-600"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        );

      case "multiselect":
        const selectedValues = (value as string[]) || [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {question.options?.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => toggleMultiselect(question.id, option)}
                className={cn(
                  "px-4 py-3 text-left border rounded-md transition-colors text-sm",
                  selectedValues.includes(option)
                    ? "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                    : "border-input hover:border-gray-300 dark:hover:border-gray-600"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Funnel Generator
      </h1>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>
            Step {currentStep + 1} of {steps.length}
          </span>
          <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700">
          <div
            className="h-2 bg-orange-500 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{step.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{step.description}</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {step.questions.map((question) => (
              <div key={question.id}>
                <Label htmlFor={question.id} className="mb-2">
                  {question.label}
                  {question.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                {renderQuestion(question)}
              </div>
            ))}

            {/* Navigation */}
            <div className="flex justify-between pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={isFirstStep && !onBack}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back
              </Button>

              <Button
                type="button"
                onClick={handleNext}
                disabled={!isStepValid() || isSubmitting}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : isLastStep ? (
                  "Generate Funnel"
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
