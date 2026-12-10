import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => (
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : part
  ));
}

export function FormattedPropertyDescription({ value, className }: { value: string; className?: string }) {
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let items: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={`paragraph-${blocks.length}`}>{renderInline(paragraph.join(' '))}</p>);
    paragraph = [];
  };
  const flushItems = () => {
    if (!items.length) return;
    blocks.push(
      <ul key={`list-${blocks.length}`}>
        {items.map((item, index) => <li key={index}>{renderInline(item)}</li>)}
      </ul>,
    );
    items = [];
  };

  for (const line of value.split(/\r?\n/)) {
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushItems();
      const Tag = heading[1].length === 2 ? 'h3' : 'h4';
      blocks.push(<Tag key={`heading-${blocks.length}`}>{renderInline(heading[2])}</Tag>);
    } else if (/^\s*[-*]\s+/.test(line)) {
      flushParagraph();
      items.push(line.replace(/^\s*[-*]\s+/, '').trim());
    } else if (!line.trim()) {
      flushParagraph();
      flushItems();
    } else {
      flushItems();
      paragraph.push(line.trim());
    }
  }
  flushParagraph();
  flushItems();

  return <div className={className}>{blocks}</div>;
}
