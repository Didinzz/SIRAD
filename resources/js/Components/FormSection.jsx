import React from 'react'

const FormSection = ({ number, title }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-esirad text-esirad-text text-xs font-semibold">
            {number}
        </span>
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
    </div>
);

export default FormSection