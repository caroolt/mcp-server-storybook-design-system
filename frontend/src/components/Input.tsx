import React from 'react';

export interface InputProps {
  /**
   * Tipo do input
   */
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  /**
   * Placeholder do input
   */
  placeholder?: string;
  /**
   * Valor do input
   */
  value?: string;
  /**
   * Valor padrão do input
   */
  defaultValue?: string;
  /**
   * Label do input
   */
  label?: string;
  /**
   * Texto de ajuda
   */
  helpText?: string;
  /**
   * Mensagem de erro
   */
  error?: string;
  /**
   * Estado desabilitado
   */
  disabled?: boolean;
  /**
   * Estado obrigatório
   */
  required?: boolean;
  /**
   * Tamanho do input
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Função chamada quando o valor muda
   */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /**
   * Função chamada quando o input perde o foco
   */
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  /**
   * Função chamada quando o input ganha foco
   */
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  /**
   * Classe CSS adicional
   */
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  type = 'text',
  placeholder,
  value,
  defaultValue,
  label,
  helpText,
  error,
  disabled = false,
  required = false,
  size = 'md',
  onChange,
  onBlur,
  onFocus,
  className = '',
}) => {
  const baseStyles = 'w-full border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1';
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-5 py-3 text-lg',
  };

  const stateStyles = error
    ? 'border-red-500 focus:ring-red-400 focus:border-red-400'
    : 'border-slate-600 focus:ring-purple-400 focus:border-purple-400';

  const disabledStyles = disabled
    ? 'bg-slate-900 cursor-not-allowed opacity-60'
    : 'bg-slate-800';

  const inputClassName = `${baseStyles} ${sizeStyles[size]} ${stateStyles} ${disabledStyles} ${className}`;

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-slate-200 mb-2">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        className={inputClassName}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
      {helpText && !error && (
        <p className="mt-1 text-sm text-slate-400">
          {helpText}
        </p>
      )}
    </div>
  );
};
