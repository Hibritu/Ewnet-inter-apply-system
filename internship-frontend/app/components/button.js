'use client';

export function Button({ children, className = '', variant = 'primary', ...props }) {
  const baseStyle = 'px-4 py-2 rounded font-semibold focus:outline-none focus:ring';

  const variants = {
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
  };

  const style = variants[variant] || variants.primary;

  return (
    <button {...props} className={`${baseStyle} ${style} ${className}`}>
      {children}
    </button>
  );
}
