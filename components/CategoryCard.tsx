import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  title: string;
  icon: LucideIcon;
  color: string;
  onClick: () => void;
  disabled: boolean;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ title, icon: Icon, color, onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative overflow-hidden group p-6 rounded-3xl text-left transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      style={{ backgroundColor: color }}
    >
      <div className="relative z-10 flex flex-col items-center justify-center gap-4 text-brand-dark">
        <div className="p-4 bg-white bg-opacity-40 rounded-full backdrop-blur-sm">
          <Icon size={40} className="text-gray-800" />
        </div>
        <span className="font-display font-bold text-lg md:text-xl text-center text-gray-800 leading-tight">
          {title}
        </span>
      </div>
      
      {/* Decorative background circle */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white bg-opacity-20 rounded-full group-hover:scale-150 transition-transform duration-500 ease-in-out"></div>
    </button>
  );
};

export default CategoryCard;