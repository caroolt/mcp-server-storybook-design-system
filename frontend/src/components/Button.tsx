import React from 'react';

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  type = 'button',
}) => {
  const baseStyles = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantStyles = {
    primary: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 focus:ring-purple-400 disabled:bg-gray-600 shadow-lg shadow-purple-500/25',
    secondary: 'bg-gradient-to-r from-slate-700 to-slate-600 text-white hover:from-slate-600 hover:to-slate-500 focus:ring-slate-500 disabled:bg-gray-800 shadow-lg',
    outline: 'border-2 border-purple-500 text-purple-400 hover:bg-gradient-to-r hover:from-purple-900/20 hover:to-pink-900/20 focus:ring-purple-400 disabled:border-gray-600 disabled:text-gray-500 shadow-lg shadow-purple-500/10',
    ghost: 'text-purple-400 hover:bg-gradient-to-r hover:from-purple-900/20 hover:to-pink-900/20 focus:ring-purple-400 disabled:text-gray-500',
  };
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const className = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${
    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
  }`;

  return (
    <button
      type={type}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};
