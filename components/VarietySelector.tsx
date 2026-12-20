import React, { useState } from 'react';
import { Plus, Check, List } from 'lucide-react';
import { Language } from '../types';
import { translateVariety } from '../data/cropVarieties';

interface VarietySelectorProps {
  id?: string;
  lang: Language;
  cropName: string;
  value: string;
  varieties: string[];
  onChange: (varietyName: string) => void;
  onAddCustomVariety: (cropName: string, varietyName: string) => void;
  disabled?: boolean;
}

export const VarietySelector: React.FC<VarietySelectorProps> = ({
  id,
  lang,
  cropName,
  value,
  varieties,
  onChange,
  onAddCustomVariety,
  disabled = false,
}) => {
  const [isCustomMode, setIsCustomMode] = useState(false);

  const mergedVarieties = React.useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    const addUnique = (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(trimmed);
      }
    };
    varieties.forEach(addUnique);
    if (value && value.trim()) {
      addUnique(value);
    }
    return list;
  }, [varieties, value]);

  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const handleConfirmCustom = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onAddCustomVariety(cropName, trimmed);
    onChange(trimmed);
    setIsCustomMode(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleConfirmCustom();
    }
  };

  if (isCustomMode || mergedVarieties.length === 0) {
    return (
      <div className="flex items-center gap-1.5 w-full">
        <input
          id={id}
          type="text"
          autoFocus={isCustomMode}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tr(
            'Type new variety...',
            'కొత్త రకం పేరు...',
            'नई किस्म लिखें...'
          )}
          className="w-full h-10 px-3 text-xs rm-input rounded-lg min-w-0"
        />
        <button
          type="button"
          onClick={handleConfirmCustom}
          title={tr('Add Variety', 'రకం జోడించండి', 'किस्म जोड़ें')}
          className="h-10 px-2.5 bg-[#0F3D2A] hover:bg-[#155239] text-white rounded-lg flex items-center justify-center gap-1 text-xs font-semibold shrink-0 cursor-pointer transition-colors"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{tr('Add', 'జోడించు', 'जोड़ें')}</span>
        </button>
        {mergedVarieties.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (!value.trim() && mergedVarieties.length > 0) {
                onChange(mergedVarieties[0]);
              }
              setIsCustomMode(false);
            }}
            title={tr('Back to list', 'జాబితాకు వెళ్ళండి', 'सूची पर लौटें')}
            className="h-10 px-2.5 bg-[#F1EDE2] hover:bg-[#E4DEC9] text-[#36443B] rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 w-full">
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.value === '__ADD_NEW_VARIETY__') {
            onChange('');
            setIsCustomMode(true);
          } else {
            onChange(e.target.value);
          }
        }}
        className="w-full h-10 px-3 text-xs rm-input rounded-lg min-w-0"
      >
        {mergedVarieties.map((v) => (
          <option key={v} value={v}>
            {translateVariety(v, lang)}
          </option>
        ))}
        <option value="__ADD_NEW_VARIETY__" className="font-bold text-[#0F3D2A]">
          {tr('+ Add More Variety...', '+ మరిన్ని రకాలు జోడించండి...', '+ नई किस्म जोड़ें...')}
        </option>
      </select>
      {!disabled && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setIsCustomMode(true);
          }}
          title={tr(
            'Add a new crop variety',
            'కొత్త పంట రకాన్ని జోడించండి',
            'नई फसल किस्म जोड़ें'
          )}
          className="h-10 px-2 bg-[#F1EDE2] hover:bg-[#0F3D2A] text-[#0F3D2A] hover:text-white border border-[#DFD7C2] rounded-lg flex items-center justify-center gap-1 text-xs font-bold shrink-0 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="sr-only sm:not-sr-only">{tr('Add', 'జోడించు', 'जोड़ें')}</span>
        </button>
      )}
    </div>
  );
};
