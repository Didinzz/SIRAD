import React, { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import {
    FaCalendarAlt, FaMapMarkerAlt, FaClock, FaPaperPlane,
    FaHistory, FaCheckCircle, FaHourglassHalf,
    FaUserTie, FaUsers, FaBullhorn
} from 'react-icons/fa';
import { SiGooglecalendar } from 'react-icons/si';
import Spinner from '@/Components/Spinner';

const COOLDOWN_MINUTES = 60;

export default function MeetingCard({ meeting, onSendClick, sending }) {
    const { errors } = usePage().props;

    const rawLogs = meeting.notification_logs || [];
    const sortedLogs = [...rawLogs].sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at));
    const lastNotification = sortedLogs.length > 0 ? sortedLogs[0] : null;

    const [secondsRemaining, setSecondsRemaining] = useState(0);

    const [localCooldownTrigger, setLocalCooldownTrigger] = useState(null);
    const previousSending = useRef(sending);

    useEffect(() => {
        if (previousSending.current === true && sending === false) {
            if (Object.keys(errors).length === 0) {
                setLocalCooldownTrigger(new Date().getTime());
            }
        }
        previousSending.current = sending;
    }, [sending, errors]);

    useEffect(() => {
        let baseTime = 0;

        if (lastNotification) {
            baseTime = new Date(lastNotification.sent_at).getTime();
        }

        if (localCooldownTrigger && localCooldownTrigger > baseTime) {
            baseTime = localCooldownTrigger;
        }

        if (baseTime > 0) {
            const now = new Date().getTime();
            const cooldownEndTime = baseTime + (COOLDOWN_MINUTES * 60 * 1000);
            const diff = Math.ceil((cooldownEndTime - now) / 1000);

            setSecondsRemaining(diff > 0 ? diff : 0);
        } else {
            setSecondsRemaining(0);
        }
    }, [lastNotification, localCooldownTrigger]);

    useEffect(() => {
        if (secondsRemaining <= 0) return;
        const interval = setInterval(() => setSecondsRemaining(p => p > 1 ? p - 1 : 0), 1000);
        return () => clearInterval(interval);
    }, [secondsRemaining]);

    const formatCooldown = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            weekday: 'long', day: 'numeric', month: 'short'
        });
    };

    const getLogLabel = (type) => {
        switch (type) {
            case 'all': return 'Semua Peserta';
            case 'participants': return 'Anggota & Mitra';
            case 'notulis': return 'Khusus Notulis';
            default: return type;
        }
    };

    const isCooldown = secondsRemaining > 0;
    const isDisabled = sending || isCooldown;

    return (
        <div className={`relative flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 group
            ${isDisabled ? 'opacity-90' : 'hover:shadow-xl hover:-translate-y-1 hover:border-yellow-400'}
        `}>

            {/* 1. HEADER */}
            <div className="relative bg-gradient-to-r from-yellow-400 to-yellow-500 p-4 text-white">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

                <div className="relative flex justify-between items-start z-10">
                    <div className="flex flex-col min-w-0 pr-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider opacity-80 mb-1 flex items-center gap-1">
                            <FaCalendarAlt className='text-[11px]' /> {formatDate(meeting.start_at)}
                        </span>
                        <h3 className="font-bold text-lg leading-tight line-clamp-2 text-white drop-shadow-sm flex items-start gap-2" title={meeting.title}>
                            <SiGooglecalendar className="mt-1 shrink-0 text-2xl" />
                            <span>{meeting.title}</span>
                        </h3>
                    </div>

                    <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md shadow-sm
                        ${lastNotification || localCooldownTrigger
                            ? 'bg-green-500/20 border-green-200/50 text-white'
                            : 'bg-white/20 border-white/30 text-white'
                        }`}>
                        {lastNotification || localCooldownTrigger ? <FaCheckCircle /> : <FaHourglassHalf />}
                        {lastNotification || localCooldownTrigger ? 'TERKIRIM' : 'PENDING'}
                    </div>
                </div>
            </div>

            {/* 2. BODY */}
            <div className="flex-1 p-5 bg-gray-50/50 flex flex-col gap-5">

                {/* Detail Lokasi & Waktu */}
                <div className="flex flex-col gap-2 text-sm text-gray-600">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <FaClock className="text-xs" />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold">Waktu</p>
                            <p className="font-semibold text-gray-800">
                                {new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(meeting.start_at))}
                                <span className="mx-1 text-gray-300">-</span>
                                {new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(meeting.end_at))} WITA
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                            <FaMapMarkerAlt className="text-xs" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] text-gray-400 uppercase font-bold">Lokasi</p>
                            <p className="font-semibold text-gray-800 truncate" title={meeting.location}>{meeting.location}</p>
                        </div>
                    </div>
                </div>

                {/* Statistik Peserta */}
                <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center hover:border-yellow-200 transition-colors">
                        <span className="text-lg font-extrabold text-gray-800">{meeting.jumlah_anggota}</span>
                        <span className="text-[11px] text-gray-400 font-bold uppercase mt-0.5 flex items-center gap-1">
                            <FaUserTie className="text-yellow-500" /> Anggota
                        </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center hover:border-blue-200 transition-colors">
                        <span className="text-lg font-extrabold text-gray-800">{meeting.jumlah_mitra}</span>
                        <span className="text-[11px] text-gray-400 font-bold uppercase mt-0.5 flex items-center gap-1">
                            <FaUsers className="text-blue-500" /> Mitra
                        </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center hover:border-green-200 transition-colors">
                        <span className="text-lg font-extrabold text-gray-800">{meeting.jumlah_notulis}</span>
                        <span className="text-[11px] text-gray-400 font-bold uppercase mt-0.5 flex items-center gap-1">
                            <FaBullhorn className="text-green-500" /> Notulis
                        </span>
                    </div>
                </div>

                {/* Footer Area */}
                <div className="mt-auto flex flex-col gap-3">

                    {/* Riwayat Terakhir */}
                    <div className="bg-white rounded-lg border border-gray-200 p-2.5 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2 overflow-hidden">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${lastNotification || localCooldownTrigger ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                <FaHistory className="text-xs" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Terakhir Dikirim</span>
                                <span className="text-xs font-semibold text-gray-700 truncate">
                                    {localCooldownTrigger && !lastNotification
                                        ? 'Baru saja'
                                        : lastNotification ? getLogLabel(lastNotification.type) : 'Belum ada'}
                                </span>
                            </div>
                        </div>
                        {lastNotification && (
                            <div className="text-right shrink-0">
                                <span className="block text-[10px] text-gray-400 font-bold uppercase">Pukul</span>
                                <span className="text-xs font-bold text-gray-800">
                                    {new Date(lastNotification.sent_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* TOMBOL UTAMA */}
                    <button
                        onClick={() => onSendClick(meeting, 'all')}
                        disabled={isDisabled}
                        className={`
                            relative w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 overflow-hidden
                            transition-all duration-300 transform active:scale-95
                            ${isCooldown
                                ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                                : 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white hover:from-yellow-500 hover:to-yellow-700 hover:shadow-yellow-500/30'
                            }
                        `}
                    >
                        {isCooldown ? (
                            <>
                                <FaHourglassHalf className="animate-pulse text-orange-500" />
                                <span className="font-mono text-gray-600 tracking-wider">
                                    Tunggu {formatCooldown(secondsRemaining)}
                                </span>
                            </>
                        ) : (
                            <>
                                {sending ? (
                                    <Spinner text='Mengirim....' />
                                ) : (
                                    <>
                                        <FaPaperPlane className="group-hover:translate-x-1 transition-transform" />
                                        <span>Kirim Notifikasi</span>
                                    </>
                                )}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}