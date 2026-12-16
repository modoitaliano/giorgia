import React from 'react';

interface ChyronHolderProps {
  text?: string;
  show?: boolean;
}

export const ChyronHolder: React.FC<ChyronHolderProps> = ({ text = '', show = false }) => {
  const [visible, setVisible] = React.useState(show);
  const [displayText, setDisplayText] = React.useState(text);
  const [isChanging, setIsChanging] = React.useState(false);

  React.useEffect(() => {
    setVisible(show);
  }, [show]);

  React.useEffect(() => {
    if (text !== displayText) {
      setIsChanging(true);
      const timer = setTimeout(() => {
        setDisplayText(text);
        setIsChanging(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [text, displayText]);

  if (!visible || !text) {
    return null;
  }

  return (
    <div className='giorgia-chyron-holder giorgia-chyron-visible'>
      <div className='giorgia-chyron-content'>
        <div className={`giorgia-chyron-text ${isChanging ? 'giorgia-is-changing' : ''}`}>{displayText}</div>
      </div>
    </div>
  );
};
