import React, { useMemo } from "react";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/light.css"; // Style dasar (bisa ganti material_blue.css jika mau)
import { Indonesian } from "flatpickr/dist/l10n/id.js"; // Bahasa Indonesia
import "flatpickr/dist/themes/confetti.css";

export default function DateTimePicker({
    value,
    onChange,
    className = "",
    placeholder = "Pilih waktu...",
    minDate = "today", // Default: Tidak bisa pilih kemarin
    disabled = false,
    ...props
}) {

    // Konfigurasi Flatpickr
    const options = useMemo(() => ({
        enableTime: true,        // Aktifkan jam
        time_24hr: true,         // Format 24 jam
        dateFormat: "Y-m-d H:i", // Format tampilan
        minDate: minDate,        // Validasi Tanggal Minimal
        locale: Indonesian,      // Pakai Bahasa Indonesia
        disable: [
            function (date) {
                // LOGIC: Disable Sabtu (6) dan Minggu (0)
                return date.getDay() === 0 || date.getDay() === 6;
            }
        ],
        closeOnSelect: false,
    }), [minDate]);

    return (
        <div className="relative w-full">
            <Flatpickr
                data-enable-time
                value={value}
                options={options}
                disabled={disabled}
                onChange={([date]) => {
                    if (date) {
                        // Hitung offset waktu agar sesuai zona waktu lokal (WITA/WIB)
                        const offset = date.getTimezoneOffset() * 60000;

                        // --- [BAGIAN 1: HILANGKAN HURUF 'T'] ---
                        // toISOString() menghasilkan: "2024-02-18T10:30:00.000Z"
                        // Kita slice ambil depannya, lalu replace 'T' dengan ' ' (Spasi)
                        const localCleanTime = new Date(date.getTime() - offset)
                            .toISOString()
                            .slice(0, 16)
                            .replace('T', ' ');

                        // Hasilnya sekarang: "2024-02-18 10:30" (Bersih!)
                        onChange(localCleanTime);
                    } else {
                        onChange("");
                    }
                }}
                className={
                    `border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm w-full disabled:bg-gray-100 disabled:cursor-not-allowed ${className}`
                }
                placeholder={placeholder}
                {...props}
            />
        </div>
    );
}