import React from 'react';

export interface CronicaChyronProps {
  /** One line per newline in the text. Renders nothing when the text is empty. */
  text?: string;
}

/** The Crónica chyron: large uppercase lines, one per line of text, centred over the program. */
export const CronicaChyron: React.FC<CronicaChyronProps> = ({ text = '' }) => {
  if (!text) return null;

  return (
    <div className='giorgia-cronica-layer'>
      <div className='giorgia-cronica-safe-area'>
        <div className='giorgia-cronica-chyron'>
          {text.split('\n').map((line, index) => (
            <div key={`cronica-line-${index}`} className='giorgia-cronica-chyron-line'>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
