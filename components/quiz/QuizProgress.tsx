'use client';

interface QuizProgressProps {
  currentStep: number;
  totalSteps: number;
}

/** One match per question: struck up to and including the current one. */
export function QuizProgress({ currentStep, totalSteps }: QuizProgressProps) {
  return (
    <div
      role="progressbar"
      aria-valuenow={currentStep}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Question ${currentStep} of ${totalSteps}`}
      className="flex items-end gap-3"
    >
      <span className="mr-2 font-bold">
        Question {currentStep} of {totalSteps}
      </span>
      {Array.from({ length: totalSteps }, (_, i) => (
        <svg key={i} viewBox="0 0 12 40" className="h-9 w-3" aria-hidden="true">
          <rect x="4" y="10" width="4" height="30" className="fill-[hsl(43_45%_66%)] dark:fill-[hsl(43_52%_82%)]" />
          <rect
            x="1.5"
            y="1"
            width="9"
            height="14"
            rx="4.5"
            className={i < currentStep ? 'fill-match dark:fill-sulphur' : 'fill-input'}
          />
        </svg>
      ))}
    </div>
  );
}
