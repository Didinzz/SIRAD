import { forwardRef } from 'react';

export default forwardRef(function SelectInput(
    { className = '', icon, children, ...props },
    ref
) {
    // Kelas Tailwind murni, menggantikan .form-input dari CSS Anda
    const baseClasses = `
        w-full h-12 border border-gray-300 rounded-xl text-gray-900 
        focus:ring-2 focus:ring-esirad focus:border-esirad shadow-sm
    `;

    // Tambahkan padding jika ada ikon
    const paddingClass = icon ? 'pl-10 pr-8' : 'pl-3 pr-8';

    return (
        <div className="relative w-full">
            {/* Ikon di sebelah kiri */}
            {icon && (
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center z-10">
                    {typeof icon === 'object' ? icon : <i className={`${icon} text-gray-400`}></i>}
                </span>
            )}

            <select
                {...props}
                className={`${baseClasses} ${paddingClass} ${className} appearance-none`}
                ref={ref}
            >
                {children}
            </select>

            {/* Ikon panah ke bawah */}
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                <i className="fa-solid fa-chevron-down text-xs"></i>
            </span>
        </div>
    );
});