"use client";

import React from "react";
import katex from "katex";

interface MathTextProps {
  text: string;
  block?: boolean;
  className?: string;
}

export function MathText({ text, block = false, className = "" }: MathTextProps) {
  if (block) {
    const html = katex.renderToString(text, {
      displayMode: true,
      throwOnError: false,
    });
    return (
      <div
        className={`my-2 overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Split by $...$ for inline KaTeX
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          const expr = part.slice(1, -1);
          const html = katex.renderToString(expr, {
            displayMode: false,
            throwOnError: false,
          });
          return (
            <span
              key={idx}
              className="inline-block align-middle mx-0.5"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
