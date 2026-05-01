import React from 'react';
import { STYLE_OPTIONS } from '../constants';
import { ArtStyle } from '../types';

interface StyleSelectorProps {
  selectedStyle: ArtStyle;
  onStyleSelect: (style: ArtStyle) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedStyle, onStyleSelect }) => {
  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">选择艺术风格</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {STYLE_OPTIONS.map((style) => {
          const isSelected = selectedStyle === style.id;
          return (
            <button
              key={style.id}
              onClick={() => onStyleSelect(style.id)}
              className={`
                group relative p-4 rounded-xl border-2 transition-all duration-300
                ${isSelected 
                  ? 'border-primary bg-primary/5 shadow-lg scale-[1.02]' 
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'}
              `}
            >
              <div className="flex flex-col items-center gap-2">
                <span className="text-3xl">{style.icon}</span>
                <span className={`font-medium text-sm ${isSelected ? 'text-primary' : 'text-gray-700'}`}>
                  {style.name}
                </span>
                <span className="text-xs text-gray-400 text-center line-clamp-2">
                  {style.description}
                </span>
              </div>
              
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StyleSelector;
