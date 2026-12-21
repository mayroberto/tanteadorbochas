import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import type { LanguageCode } from '../../shared/types.ts';
import {
  COUNTRIES,
  findExactCountry,
  getCountryName,
  searchCountries,
} from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { CountryFlag } from './CountryFlag.tsx';

interface CountryAutocompleteProps {
  label: string;
  value: string;
  lang: LanguageCode;
  onChange: (code: string) => void;
}

export function CountryAutocomplete({
  label,
  value,
  lang,
  onChange,
}: CountryAutocompleteProps) {
  const t = TRANSLATIONS[lang];
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState<string>(() => (value ? getCountryName(value, lang) : ''));
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setQuery(value ? getCountryName(value, lang) : '');
  }, [value, lang]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        const exact = findExactCountry(query, lang);
        if (exact) {
          if (exact.code !== value) onChange(exact.code);
          setQuery(exact[lang]);
        } else if (!query.trim()) {
          if (value !== '') onChange('');
        } else {
          setQuery(value ? getCountryName(value, lang) : '');
        }
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [query, lang, value, onChange]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return [...COUNTRIES]
        .sort((a, b) => a[lang].localeCompare(b[lang], lang))
        .slice(0, 10);
    }
    return searchCountries(query, lang, 10);
  }, [query, lang]);

  const selectCountry = (code: string) => {
    const labelText = code ? getCountryName(code, lang) : '';
    setQuery(labelText);
    setIsOpen(false);
    setActiveIndex(0);
    onChange(code);
  };

  const handleInputChange = (nextText: string) => {
    setQuery(nextText);
    setIsOpen(true);
    setActiveIndex(0);

    if (!nextText.trim()) {
      onChange('');
      return;
    }

    const exact = findExactCountry(nextText, lang);
    if (exact && exact.code !== value) {
      onChange(exact.code);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, results.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const exact = findExactCountry(query, lang);
      if (exact) {
        selectCountry(exact.code);
      } else if (results[activeIndex]) {
        selectCountry(results[activeIndex].code);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery(value ? getCountryName(value, lang) : '');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={inputId}
        className="block text-xs font-medium text-slate-400 mb-2 tracking-wide"
      >
        {label}
      </label>

      <div className="relative flex items-center bg-[#081220] border border-white/15 focus-within:border-sky-400 rounded-lg transition-colors">
        <div className="pl-3 pr-2.5 flex items-center shrink-0">
          <CountryFlag
            code={value}
            alt={value ? getCountryName(value, lang) : t.noCountrySelected}
            className="w-8 h-6 rounded-sm"
          />
        </div>

        <input
          id={inputId}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.searchCountryPlaceholder}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          className="w-full h-11 bg-transparent text-sm sm:text-base font-medium text-white placeholder:text-slate-500 focus:outline-none pr-16"
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {query && (
            <button
              type="button"
              onClick={() => selectCountry('')}
              aria-label={t.clear}
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={t.selectCountry}
            className="p-2 text-slate-400 hover:text-white transition-colors rounded-md"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isOpen && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 w-full max-h-64 overflow-y-auto bg-[#0c1a2e] border border-white/15 rounded-lg shadow-2xl divide-y divide-white/5"
        >
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-400">{t.noMatchesFound}</li>
          ) : (
            results.map((country, idx) => {
              const isSelected = country.code === value;
              const isActive = idx === activeIndex;
              return (
                <li key={country.code} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectCountry(country.code);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-sky-500/20 text-white'
                        : isSelected
                          ? 'bg-white/5 text-sky-300'
                          : 'text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <CountryFlag
                      code={country.code}
                      alt={country[lang]}
                      className="w-7 h-5 rounded-[3px] shrink-0"
                    />
                    <span className="truncate font-medium">{country[lang]}</span>
                    <span className="ml-auto text-xs font-mono-tabular text-slate-500 uppercase">
                      {country.code}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
