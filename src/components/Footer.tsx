import React from 'react';
import { useGame } from '../context';

export const Footer: React.FC = () => {
  const { t } = useGame();
  return (
    <footer className="w-full text-center p-4 text-slate-400 border-t border-slate-700/50 mt-auto bg-bg/80 backdrop-blur-sm">
      <p className="font-medium tracking-wide text-sm">{t('developedBy')}</p>
    </footer>
  );
};
