import { forwardRef, useEffect, useRef } from 'react';

export default forwardRef(function TextInput(
{ type = 'text', className = '', isFocused = false, icon, ...props },
    ref
) {
    const input = ref ? ref : useRef();

    useEffect(() => {
        if (isFocused) {
            input.current.focus();
        }
    }, []);

    return (
        <div className="relative w-full">
            {/* Ikon (jika diberikan) */}
            {icon && (
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                    {/* Render komponen ikon di sini */}
                    {icon}
                </span>
            )}

            {/* Input dengan padding kiri jika ada ikon */}
            <input
                {...props}
                type={type}
                className={
                    `w-full h-12 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500
                    focus:ring-2 focus:ring-esirad focus:border-esirad shadow-sm 
                    ${icon ? 'pl-10' : 'pl-3'} pr-3 py-2.5 ` + className
                }
                ref={input}
            />
        </div>
    );
});