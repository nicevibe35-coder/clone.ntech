// Lesson text is plain text. Blank lines separate paragraphs. No HTML is rendered, so no XSS path exists here.
export function LessonBody({ text }: { text: string }) {
  const paragraphs = text.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
  return (
    <div className="flex flex-col gap-4 leading-relaxed">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
