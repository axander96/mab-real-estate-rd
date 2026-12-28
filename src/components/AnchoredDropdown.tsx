import { ChevronDown } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export interface AnchoredDropdownOption {
  value: string;
  label: string;
}

interface AnchoredDropdownProps {
  ariaLabel: string;
  allowCustom?: boolean;
  disabled?: boolean;
  isCustomValueAllowed?: (value: string) => boolean;
  maxLength?: number;
  onChange: (value: string) => void;
  options: readonly AnchoredDropdownOption[];
  placeholder: string;
  required?: boolean;
  value: string;
}

interface PopupPosition {
  left: number;
  maxHeight: number;
  top: number;
  width: number;
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
}

export function AnchoredDropdown({
  ariaLabel,
  allowCustom = false,
  disabled = false,
  isCustomValueAllowed = () => true,
  maxLength,
  onChange,
  options,
  placeholder,
  required = false,
  value,
}: AnchoredDropdownProps) {
  const listId = `anchored-dropdown-${useId().replace(/:/g, '')}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [popupPosition, setPopupPosition] = useState<PopupPosition | null>(null);

  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;
  const displayedValue = isOpen && query !== null ? query : selectedLabel;
  const filteredOptions = useMemo(() => {
    const needle = normalize(query ?? '');
    if (!needle) return options;
    return options.filter((option) => normalize(`${option.label} ${option.value}`).includes(needle));
  }, [options, query]);
  const trimmedQuery = query?.trim() ?? '';
  const exactOption = options.find((option) => (
    normalize(option.value) === normalize(trimmedQuery)
    || normalize(option.label) === normalize(trimmedQuery)
  ));
  const canUseCustom = allowCustom && Boolean(trimmedQuery) && !exactOption && isCustomValueAllowed(trimmedQuery);

  const measurePopup = useCallback(() => {
    const bounds = triggerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setPopupPosition({
      left: bounds.left,
      top: bounds.bottom + 4,
      width: bounds.width,
      maxHeight: Math.max(120, Math.min(260, window.innerHeight - bounds.bottom - 8)),
    });
  }, []);

  const openMenu = () => {
    if (disabled) return;
    measurePopup();
    setQuery(null);
    setIsOpen(true);
  };

  const finish = (commitQuery: boolean, restoreFocus: boolean) => {
    if (commitQuery && query !== null) {
      if (exactOption) onChange(exactOption.value);
      else if (allowCustom && trimmedQuery) onChange(trimmedQuery);
    }
    setIsOpen(false);
    setQuery(null);
    setPopupPosition(null);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const chooseOption = (option: AnchoredDropdownOption) => {
    onChange(option.value);
    finish(false, true);
  };

  const chooseCustomValue = () => {
    if (!trimmedQuery) return;
    onChange(trimmedQuery);
    finish(false, true);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const updatePosition = () => measurePopup();
    const closeIfOutside = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target) || popupRef.current?.contains(target)) return;
      if (query !== null) {
        if (exactOption) onChange(exactOption.value);
        else if (allowCustom && trimmedQuery) onChange(trimmedQuery);
      }
      setIsOpen(false);
      setQuery(null);
      setPopupPosition(null);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('pointerdown', closeIfOutside);
    document.addEventListener('focusin', closeIfOutside);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('pointerdown', closeIfOutside);
      document.removeEventListener('focusin', closeIfOutside);
    };
  }, [isOpen, query, allowCustom, exactOption, trimmedQuery, isCustomValueAllowed, onChange, measurePopup]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      finish(false, true);
      return;
    }
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (isOpen && event.key === 'ArrowDown') {
      event.preventDefault();
      optionRefs.current[0]?.focus();
      return;
    }
    if (isOpen && event.key === 'Enter') {
      event.preventDefault();
      if (canUseCustom) chooseCustomValue();
      else if (exactOption) chooseOption(exactOption);
      else if (filteredOptions.length === 1) chooseOption(filteredOptions[0]);
    }
  };

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const optionCount = filteredOptions.length + (canUseCustom ? 1 : 0);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      optionRefs.current[(index + 1) % optionCount]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) triggerRef.current?.focus();
      else optionRefs.current[index - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      finish(false, true);
    }
  };

  return (
    <div className="anchored-dropdown" ref={rootRef}>
      <div className="anchored-dropdown-control">
        <input
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={isOpen}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-required={required}
          autoComplete="off"
          className="anchored-dropdown-value"
          disabled={disabled}
          maxLength={maxLength}
          onChange={(event) => {
            if (!isOpen) {
              measurePopup();
              setIsOpen(true);
            }
            setQuery(event.target.value);
          }}
          onClick={(event) => {
            if (!isOpen) {
              openMenu();
              event.currentTarget.select();
            }
          }}
          onFocus={(event) => event.currentTarget.select()}
          onKeyDown={handleTriggerKeyDown}
          placeholder={placeholder}
          ref={triggerRef}
          required={required}
          role="combobox"
          value={displayedValue}
        />
        <ChevronDown aria-hidden="true" className="anchored-dropdown-caret" size={16} />
      </div>
      {isOpen && popupPosition && createPortal(
        <div
          aria-label={`${ariaLabel} opciones`}
          className="anchored-dropdown-popup"
          id={listId}
          ref={popupRef}
          role="listbox"
          style={{
            left: popupPosition.left,
            maxHeight: popupPosition.maxHeight,
            top: popupPosition.top,
            width: popupPosition.width,
          }}
        >
          {filteredOptions.map((option, index) => (
            <button
              aria-selected={option.value === value}
              className="anchored-dropdown-option"
              key={option.value}
              onClick={() => chooseOption(option)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              ref={(element) => { optionRefs.current[index] = element; }}
              role="option"
              type="button"
            >
              {option.label}
            </button>
          ))}
          {canUseCustom && (
            <button
              aria-selected="false"
              className="anchored-dropdown-option anchored-dropdown-custom-option"
              onClick={chooseCustomValue}
              onKeyDown={(event) => handleOptionKeyDown(event, filteredOptions.length)}
              ref={(element) => { optionRefs.current[filteredOptions.length] = element; }}
              role="option"
              type="button"
            >
              Usar “{trimmedQuery}”
            </button>
          )}
          {!filteredOptions.length && !canUseCustom && <p className="anchored-dropdown-empty">No hay opciones coincidentes.</p>}
        </div>,
        document.body,
      )}
    </div>
  );
}
