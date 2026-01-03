
import React from 'react';
import { Category } from '../types';

interface Props {
  selected: Category;
  onSelect: (category: Category) => void;
}

const CategorySelector: React.FC<Props> = ({ selected, onSelect }) => {
  const categories = Object.values(Category);

  return (
    <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar border border-slate-100 rounded-2xl p-2 bg-slate-50/50">
      <div className="flex flex-wrap gap-2 py-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
              selected === cat
                ? 'bg-indigo-600 text-white shadow-md border-indigo-600 scale-[1.02]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default CategorySelector;
