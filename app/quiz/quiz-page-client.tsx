'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { QuizProgress } from '@/components/quiz/QuizProgress';
import { QuizQuestion } from '@/components/quiz/QuizQuestion';
import { QuizResults } from '@/components/quiz/QuizResults';
import { csrfHeaders, fetchCsrfToken } from '@/lib/csrf-client';
import { SmallLabel } from '@/components/matchbox/Matchbox';

interface QuizOption {
  value: string;
  label: string;
}

interface QuizQuestionData {
  id: string;
  visibleId: string;
  question: string;
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
  options: QuizOption[];
  orderIndex: number;
}

interface QuizProduct {
  id: string;
  title: string;
  description: string | null;
  price: number;
  salePrice: number | null;
  image: string;
  category: string;
  inventory: number;
}

type QuizState = 'intro' | 'questions' | 'loading' | 'results';

export function QuizPageClient() {
  const router = useRouter();
  const [state, setState] = useState<QuizState>('intro');
  const [questions, setQuestions] = useState<QuizQuestionData[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<{
    visibleId: string;
    products: QuizProduct[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch questions
  const fetchQuestions = useCallback(async () => {
    setIsLoadingQuestions(true);
    setError(null);

    try {
      const response = await fetch('/api/quiz/questions');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to load questions');
      }

      setQuestions(data.data.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz');
    } finally {
      setIsLoadingQuestions(false);
    }
  }, []);

  const handleStartQuiz = async () => {
    if (questions.length === 0) {
      await fetchQuestions();
    }
    setState('questions');
  };

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswer = (value: string | string[]) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.visibleId]: value,
    }));
  };

  const canProceed = () => {
    if (!currentQuestion) return false;
    const answer = answers[currentQuestion.visibleId];

    if (currentQuestion.questionType === 'SINGLE_CHOICE') {
      return !!answer;
    } else {
      return Array.isArray(answer) && answer.length > 0;
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    } else if (state === 'questions') {
      setState('intro');
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setState('loading');
    setError(null);

    try {
      // /api/quiz/submit validates the CSRF double-submit token (403 without it).
      const csrfToken = await fetchCsrfToken();
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: csrfHeaders(csrfToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ responses: answers }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to submit quiz');
      }

      setResults({
        visibleId: data.data.visibleId,
        products: data.data.recommendations,
      });
      setState('results');

      // Update URL to shareable results
      window.history.pushState({}, '', `/quiz/results/${data.data.visibleId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quiz');
      setState('questions');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetakeQuiz = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setResults(null);
    setState('intro');
    window.history.pushState({}, '', '/quiz');
  };

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="mx-auto w-full max-w-3xl pb-20 pt-4 sm:pt-10">
      {state === 'intro' && (
        <div className="grid items-center gap-8 sm:grid-cols-[1fr_16rem]">
          <div>
            <h1>What should you swap first?</h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Five questions about your home: which room to start with, what matters to you, and
              how many of you there are. Then we show the guides that fit your answers.
            </p>
            <Button
              size="lg"
              onClick={handleStartQuiz}
              disabled={isLoadingQuestions}
              className="mt-8"
            >
              {isLoadingQuestions ? 'Loading…' : 'Start the quiz'}
            </Button>
            <p className="mt-4 text-muted-foreground">
              It takes about two minutes, and you don&rsquo;t need an account.
            </p>
            {error && (
              <p className="mt-4 text-destructive" role="alert">{error}</p>
            )}
          </div>
          <SmallLabel art="match" tone="yellow" className="max-w-52 sm:max-w-none" />
        </div>
      )}

      {/* The questions did not arrive: say so, with a way to try again. */}
      {state === 'questions' && !currentQuestion && !isLoadingQuestions && (
        <div role="alert">
          <h1 className="text-section-title">The questions did not load</h1>
          <p className="mt-3 text-lg text-muted-foreground">{error ?? 'Please try again in a moment.'}</p>
          <Button onClick={fetchQuestions} className="mt-6">Try again</Button>
        </div>
      )}

      {state === 'questions' && currentQuestion && (
        <div>
          <QuizProgress currentStep={currentQuestionIndex + 1} totalSteps={questions.length} />

          <div className="mt-8">
            <QuizQuestion
              question={currentQuestion.question}
              options={currentQuestion.options}
              questionType={currentQuestion.questionType}
              selectedValue={answers[currentQuestion.visibleId] || null}
              onSelect={handleAnswer}
            />
          </div>

          {error && (
            <p className="mt-6 text-destructive" role="alert">{error}</p>
          )}

          <div className="mt-8 flex items-center justify-between gap-4">
            <Button variant="outline" size="lg" onClick={handleBack}>
              Back
            </Button>

            {isLastQuestion ? (
              <Button size="lg" onClick={handleSubmit} disabled={!canProceed() || isSubmitting}>
                {isSubmitting ? 'Finding your guides…' : 'See my guides'}
              </Button>
            ) : (
              <Button size="lg" onClick={handleNext} disabled={!canProceed()}>
                Next
              </Button>
            )}
          </div>
        </div>
      )}

      {state === 'loading' && (
        <div className="py-16 text-center" role="status">
          <span className="loading-spinner mx-auto block" />
          <p className="mt-6 text-lg font-bold">Finding your guides…</p>
        </div>
      )}

      {state === 'results' && results && (
        <QuizResults
          visibleId={results.visibleId}
          products={results.products}
          area={typeof answers.q1 === 'string' ? answers.q1 : undefined}
          onRetakeQuiz={handleRetakeQuiz}
        />
      )}
    </div>
  );
}
