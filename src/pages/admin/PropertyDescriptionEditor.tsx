import { useRef, type MouseEvent } from 'react';
import { Bold, Heading2, List } from 'lucide-react';
import { FormattedPropertyDescription } from '../../components/FormattedPropertyDescription';

type Format = 'bold' | 'heading' | 'list';

export function PropertyDescriptionEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyFormat = (format: Format) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    let nextValue = value;
    let selectionStart = start;
    let selectionEnd = end;

    if (format === 'bold') {
      const selectedText = value.slice(start, end) || 'texto en negrita';
      const replacement = `**${selectedText}**`;
      nextValue = `${value.slice(0, start)}${replacement}${value.slice(end)}`;
      selectionStart = start + 2;
      selectionEnd = selectionStart + selectedText.length;
    } else {
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const nextLineBreak = value.indexOf('\n', end);
      const lineEnd = nextLineBreak === -1 ? value.length : nextLineBreak;
      const lines = value.slice(lineStart, lineEnd).split('\n');
      const formattedLines = format === 'heading'
        ? lines.map((line) => line.replace(/^#{2,3}\s+/, '')).map((line) => `## ${line}`)
        : lines.map((line) => (/^\s*[-*]\s+/.test(line) ? line : `- ${line}`));
      const replacement = formattedLines.join('\n');
      nextValue = `${value.slice(0, lineStart)}${replacement}${value.slice(lineEnd)}`;
      selectionStart = lineStart;
      selectionEnd = lineStart + replacement.length;
    }

    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionEnd);
    });
  };

  const handleMouseDown = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault();

  return (
    <div className="admin-description-editor">
      <div className="admin-description-toolbar" aria-label="Formato de la descripción">
        <button aria-label="Negrita" onMouseDown={handleMouseDown} onClick={() => applyFormat('bold')} type="button"><Bold size={16} /><span>Negrita</span></button>
        <button aria-label="Título de sección" onMouseDown={handleMouseDown} onClick={() => applyFormat('heading')} type="button"><Heading2 size={16} /><span>Título</span></button>
        <button aria-label="Lista con viñetas" onMouseDown={handleMouseDown} onClick={() => applyFormat('list')} type="button"><List size={16} /><span>Lista</span></button>
      </div>
      <textarea
        aria-label="Descripción de la propiedad"
        maxLength={5000}
        onChange={(event) => onChange(event.target.value)}
        ref={textareaRef}
        required
        rows={8}
        value={value}
      />
      <div className="admin-description-preview">
        <span>Vista previa</span>
        {value.trim()
          ? <FormattedPropertyDescription className="property-description" value={value} />
          : <p className="admin-description-placeholder">El formato de tu descripción aparecerá aquí.</p>}
      </div>
      <small>Selecciona un texto y aplica el formato. Usa títulos para separar secciones y listas para ordenar los detalles.</small>
    </div>
  );
}
