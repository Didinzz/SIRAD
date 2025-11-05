export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center px-4 py-2 bg-esirad border border-transparent rounded-lg font-semibold text-sm text-esirad-text hover:bg-esirad-dark focus:bg-esirad-dark active:bg-esirad-dark focus:outline-none focus:ring-2 focus:ring-esirad focus:ring-offset-2 transition ease-in-out duration-150 ${disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
 