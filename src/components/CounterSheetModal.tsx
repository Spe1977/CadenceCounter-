import { useEffect, useRef, useState } from 'react';
import type { Counter, CounterCategory, CounterColor, CounterDraft } from '../types/cadence';
import {
  COUNTER_COLOR_THEMES,
  COUNTER_COLORS,
  getDefaultColorForCategory,
  isValidCounterColor,
  resolveCounterColor,
} from '../utils/counterColors';
import { getDisplaySubtitle, MAX_COUNTER_GOAL, validateCounterDraft } from '../utils/counterLogic';
import type { Translations } from '../utils/i18n';
import { clearModalDraft, loadModalDraft, saveModalDraft } from '../utils/storage';

interface CounterSheetModalProps {
  isOpen: boolean;
  editingCounter: Counter | null;
  initialPreset?: Partial<CounterDraft> | null;
  t: Translations;
  onClose: () => void;
  onSubmit: (draft: CounterDraft) => void;
}

const CATEGORIES: CounterCategory[] = [
  'hydration',
  'reading',
  'fitness',
  'mindfulness',
  'custom',
];

const STEP_PRESETS = [1, 5, 10];

function resolveInitialFormState(
  editingCounter: Counter | null,
  initialPreset?: Partial<CounterDraft> | null,
) {
  if (editingCounter) {
    return {
      name: editingCounter.name,
      subtitle: getDisplaySubtitle(editingCounter.subtitle),
      category: editingCounter.category,
      color: resolveCounterColor(editingCounter),
      hasCustomColor: true,
      step: editingCounter.step,
      goalInput: editingCounter.goal !== null ? String(editingCounter.goal) : '',
      unit: editingCounter.unit,
      multiStep: Boolean(editingCounter.multiStep),
    };
  }
  if (initialPreset) {
    const presetCategory = initialPreset.category ?? ('hydration' as CounterCategory);
    const presetColor = isValidCounterColor(initialPreset.color)
      ? initialPreset.color
      : getDefaultColorForCategory(presetCategory);
    return {
      name: initialPreset.name ?? '',
      subtitle: initialPreset.subtitle ?? '',
      category: presetCategory,
      color: presetColor,
      hasCustomColor: isValidCounterColor(initialPreset.color),
      step: initialPreset.step ?? 1,
      goalInput:
        initialPreset.goal !== undefined && initialPreset.goal !== null
          ? String(initialPreset.goal)
          : '',
      unit: initialPreset.unit ?? '',
      multiStep: Boolean(initialPreset.multiStep),
    };
  }
  const savedDraft = loadModalDraft();
  if (savedDraft) {
    const defaultForDraftCat = getDefaultColorForCategory(savedDraft.category);
    const draftColor = isValidCounterColor(savedDraft.color)
      ? savedDraft.color
      : defaultForDraftCat;
    return {
      ...savedDraft,
      color: draftColor,
      hasCustomColor: draftColor !== defaultForDraftCat,
    };
  }
  return {
    name: '',
    subtitle: '',
    category: 'hydration' as CounterCategory,
    color: getDefaultColorForCategory('hydration'),
    hasCustomColor: false,
    step: 1,
    goalInput: '',
    unit: '',
    multiStep: false,
  };
}

export function CounterSheetModal({
  isOpen,
  editingCounter,
  initialPreset,
  t,
  onClose,
  onSubmit,
}: CounterSheetModalProps) {
  const [initial] = useState(() => resolveInitialFormState(editingCounter, initialPreset));
  const [name, setName] = useState(initial.name);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [category, setCategory] = useState<CounterCategory>(initial.category);
  const [color, setColor] = useState<CounterColor>(initial.color);
  const [hasCustomColor, setHasCustomColor] = useState<boolean>(initial.hasCustomColor);
  const [step, setStep] = useState<number>(initial.step);
  const [goalInput, setGoalInput] = useState(initial.goalInput);
  const [unit, setUnit] = useState(initial.unit);
  const [multiStep, setMultiStep] = useState(initial.multiStep);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    const next = resolveInitialFormState(editingCounter, initialPreset);
    setName(next.name);
    setSubtitle(next.subtitle);
    setCategory(next.category);
    setColor(next.color);
    setHasCustomColor(next.hasCustomColor);
    setStep(next.step);
    setGoalInput(next.goalInput);
    setUnit(next.unit);
    setMultiStep(next.multiStep);

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingCounter, initialPreset]);

  // Persist unsaved blank-create draft across accidental tab reloads (never pollute with quick presets or edits)
  useEffect(() => {
    if (!isOpen || editingCounter || initialPreset) return;
    const defaultColor = getDefaultColorForCategory(category);
    const hasContent = Boolean(
      name.trim() ||
        subtitle.trim() ||
        goalInput.trim() ||
        unit.trim() ||
        step !== 1 ||
        multiStep ||
        color !== defaultColor,
    );
    if (hasContent) {
      saveModalDraft({ name, subtitle, category, color, step, goalInput, unit, multiStep });
    } else {
      clearModalDraft();
    }
  }, [
    isOpen,
    editingCounter,
    initialPreset,
    name,
    subtitle,
    category,
    color,
    step,
    goalInput,
    unit,
    multiStep,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = goalInput.trim() === '' ? null : Number(goalInput.trim());

    const draft: CounterDraft = {
      name,
      subtitle,
      category,
      color,
      step,
      goal: parsedGoal,
      unit,
      multiStep,
    };

    const validation = validateCounterDraft(draft);
    if (!validation.valid) {
      if (validation.errorKey === 'nameRequired') {
        setErrorMessage(t.validationNameRequired);
      } else if (validation.errorKey === 'stepInvalid') {
        setErrorMessage(t.validationStepInvalid);
      } else {
        setErrorMessage(t.validationGoalInvalid);
      }
      return;
    }

    if (!editingCounter) {
      clearModalDraft();
    }
    onSubmit(draft);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="counter-sheet-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-[#040810]/80 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        noValidate
        className="w-full sm:max-w-lg bg-white dark:bg-[#090e19] border-t-2 sm:border border-[#0284c7] dark:border-[#00f2fe]/70 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 flex flex-col shadow-2xl relative max-h-[92vh] overflow-y-auto no-scrollbar"
      >
        <div className="absolute top-2.5 left-4 font-mono text-[9px] text-[#0284c7] dark:text-[#00f2fe] font-bold tracking-widest uppercase">
          SYS//CONF_MODAL
        </div>

        <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5 mt-2 sm:mt-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-cyan-950/50 border border-sky-200 dark:border-[#00f2fe]/40 flex items-center justify-center text-[#0284c7] dark:text-[#00f2fe]">
              <svg
                className="w-4.5 h-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <rect x="9" y="9" width="6" height="6" />
                <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
              </svg>
            </div>
            <h2
              id="counter-sheet-title"
              className="font-display text-lg text-slate-900 dark:text-[#dbfcff] font-bold tracking-wide uppercase"
            >
              {editingCounter ? t.sheetEditTitle : t.sheetCreateTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.sheetCloseAria}
            className="min-w-[44px] min-h-[44px] rounded-lg bg-slate-100 dark:bg-[#171d2b] border border-slate-200 dark:border-slate-700/70 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Name Input */}
        <label
          htmlFor="counterNameInput"
          className="font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#0284c7] dark:bg-[#00f2fe]" />
          {t.sheetNameLabel}
        </label>
        <input
          ref={inputRef}
          id="counterNameInput"
          type="text"
          maxLength={160}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errorMessage) setErrorMessage(null);
          }}
          placeholder={t.sheetNamePlaceholder}
          className="w-full shrink-0 min-h-[48px] py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f2fe] focus:ring-1 focus:ring-[#0284c7] dark:focus:ring-[#00f2fe] transition-all mb-4 placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />

        {/* Category Selector */}
        <span className="font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-[#00ffa3]" />
          {t.sheetCategoryLabel}
        </span>
        <div className="flex flex-wrap gap-2 mb-4">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  if (!hasCustomColor && !editingCounter) {
                    setColor(getDefaultColorForCategory(cat));
                  }
                }}
                aria-pressed={active}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg font-mono text-xs transition cursor-pointer ${
                  active
                    ? 'border-2 border-[#0284c7] dark:border dark:border-[#00f2fe] bg-sky-50 dark:bg-[#00f2fe]/15 text-[#0284c7] dark:text-[#00f2fe] font-bold'
                    : 'border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#171d2b] text-slate-600 dark:text-slate-400 hover:border-sky-300 dark:hover:border-slate-600'
                }`}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Color Accent Selector (8 dual-theme options) */}
        <span
          id="counterColorGroupLabel"
          className="font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${COUNTER_COLOR_THEMES[color].swatchDot}`} />
          {t.sheetColorLabel}
        </span>
        <div
          role="group"
          aria-labelledby="counterColorGroupLabel"
          className="flex flex-wrap gap-2 mb-4"
        >
          {COUNTER_COLORS.map((colorOption) => {
            const active = color === colorOption;
            const palette = COUNTER_COLOR_THEMES[colorOption];
            return (
              <button
                key={colorOption}
                type="button"
                onClick={() => {
                  setColor(colorOption);
                  setHasCustomColor(true);
                }}
                aria-pressed={active}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? palette.swatchActive
                    : 'border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#171d2b] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${palette.swatchDot}`} />
                <span>{t.colors[colorOption]}</span>
              </button>
            );
          })}
        </div>

        {/* Step Increment Chips */}
        <span className="font-mono text-[10px] text-slate-600 dark:text-[#00dbe9] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-[#c0c1ff]" />
          {t.sheetStepLabel}
        </span>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {STEP_PRESETS.map((preset) => {
            const active = step === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setStep(preset)}
                aria-pressed={active}
                className={`min-h-[42px] px-3 py-2 rounded-lg font-mono text-xs transition cursor-pointer tabular-nums ${
                  active
                    ? 'border-2 border-[#0284c7] dark:border dark:border-[#00f2fe] bg-sky-50 dark:bg-[#00f2fe]/20 text-[#0284c7] dark:text-[#00f2fe] font-bold shadow-xs dark:shadow-[0_0_8px_rgba(0,240,255,0.25)]'
                    : 'border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#171d2b] text-slate-700 dark:text-slate-300 hover:border-sky-300 dark:hover:border-slate-600'
                }`}
              >
                +{preset} DELTA
              </button>
            );
          })}
        </div>

        {/* Optional Goal + Unit */}
        <div className="grid grid-cols-2 gap-3 items-end mb-4">
          <div>
            <label
              htmlFor="counterGoalInput"
              className="block font-mono text-[10px] text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider mb-1.5"
            >
              {t.sheetGoalLabel}
            </label>
            <input
              id="counterGoalInput"
              type="number"
              min="1"
              max={MAX_COUNTER_GOAL}
              inputMode="numeric"
              value={goalInput}
              onChange={(e) => {
                setGoalInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={t.sheetGoalPlaceholder}
              className="w-full min-h-[44px] py-2 px-3.5 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-sm tabular-nums focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f2fe]"
            />
          </div>

          <div>
            <label
              htmlFor="counterUnitInput"
              className="block font-mono text-[10px] text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider mb-1.5"
            >
              {t.sheetUnitLabel}
            </label>
            <input
              id="counterUnitInput"
              type="text"
              maxLength={32}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder={t.sheetUnitPlaceholder}
              className="w-full min-h-[44px] py-2 px-3.5 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f2fe]"
            />
          </div>
        </div>

        {/* Optional Subtitle */}
        <label
          htmlFor="counterSubtitleInput"
          className="block font-mono text-[10px] text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider mb-1.5"
        >
          {t.sheetSubtitleLabel}
        </label>
        <input
          id="counterSubtitleInput"
          type="text"
          maxLength={200}
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder={t.sheetSubtitlePlaceholder}
          className="w-full shrink-0 min-h-[44px] py-2 px-3.5 rounded-xl bg-slate-50 dark:bg-[#171d2b] border border-slate-300 dark:border-slate-700/70 text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:border-[#0284c7] dark:focus:border-[#00f2fe] mb-4"
        />

        {/* Multi-step toggle */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#111724] border border-slate-200 dark:border-slate-800 mb-5">
          <div>
            <p className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              {t.sheetMultiStepLabel}
            </p>
            <p className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
              {t.sheetMultiStepHint}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={multiStep}
            aria-label={t.sheetMultiStepLabel}
            onClick={() => setMultiStep((prev) => !prev)}
            className={`w-12 h-6 rounded-full p-0.5 flex items-center transition-all duration-200 shrink-0 cursor-pointer border ${
              multiStep
                ? 'justify-end bg-[#0284c7] dark:bg-[#00f2fe]/20 border-sky-400 dark:border-[#00f2fe]'
                : 'justify-start bg-slate-200 dark:bg-[#1f2637] border-slate-300 dark:border-slate-600'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full transition-all ${
                multiStep
                  ? 'bg-white dark:bg-[#00f2fe]'
                  : 'bg-white dark:bg-slate-400'
              }`}
            />
          </button>
        </div>

        {/* Inline Validation Error */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-medium"
          >
            {errorMessage}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full shrink-0 min-h-[48px] py-3 px-4 bg-[#0284c7] hover:bg-sky-600 dark:bg-[#00f2fe] dark:hover:brightness-110 text-white dark:text-[#030d17] font-display text-sm font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_4px_16px_rgba(2,132,199,0.35)] dark:shadow-[0_0_18px_rgba(0,240,255,0.4)] cursor-pointer"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{editingCounter ? t.sheetEditSubmit : t.sheetCreateSubmit}</span>
        </button>
      </form>
    </div>
  );
}
