'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface QuizOption {
  value: string;
  label: string;
}

interface QuizQuestionProps {
  question: string;
  options: QuizOption[];
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
  selectedValue: string | string[] | null;
  onSelect: (value: string | string[]) => void;
}

export function QuizQuestion({
  question,
  options,
  questionType,
  selectedValue,
  onSelect,
}: QuizQuestionProps) {
  const handleOptionClick = (value: string) => {
    if (questionType === 'SINGLE_CHOICE') {
      onSelect(value);
    } else {
      // Multiple choice - toggle selection
      const currentSelection = Array.isArray(selectedValue) ? selectedValue : [];
      const isSelected = currentSelection.includes(value);

      if (isSelected) {
        onSelect(currentSelection.filter((v) => v !== value));
      } else {
        onSelect([...currentSelection, value]);
      }
    }
  };

  const isOptionSelected = (value: string): boolean => {
    if (questionType === 'SINGLE_CHOICE') {
      return selectedValue === value;
    }
    return Array.isArray(selectedValue) && selectedValue.includes(value);
  };

  return (
    <fieldset key={question}>
      <legend data-voice="display" className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-balance">
        {/* The hint below says it once, in every multiple-choice question. */}
        <h1 className="[font-size:inherit] leading-none">
          {question.replace(/ \(Select all that apply\)$/i, '')}
        </h1>
      </legend>

      {questionType === 'MULTIPLE_CHOICE' && (
        <p className="mt-3 text-lg text-muted-foreground">Pick as many as you like.</p>
      )}

      <div className="mt-6 grid gap-3">
        {options.map((option) => {
          const isSelected = isOptionSelected(option.value);

          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option.value)}
              className={cn(
                'flex min-h-14 w-full items-center gap-4 rounded-md border-2 px-4 py-3 text-left text-lg font-semibold transition-colors duration-100',
                isSelected
                  ? 'border-ink bg-sulphur text-ink'
                  : 'border-input bg-background hover:border-foreground hover:bg-accent'
              )}
              type="button"
              aria-pressed={isSelected}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center border-2',
                  questionType === 'SINGLE_CHOICE' ? 'rounded-full' : 'rounded-sm',
                  isSelected ? 'border-ink bg-ink text-white' : 'border-input'
                )}
              >
                {isSelected && <Check className="size-4" aria-hidden="true" strokeWidth={3} />}
              </span>
              {option.label.replace(' - ', ': ')}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
