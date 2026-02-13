@use('SimpleSoftwareIO\QrCode\Facades\QrCode')

<!DOCTYPE html>
<html lang="id">

<head>

    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>Undangan Rapat: {{ $rapat->title }}</title>
    <style>
        @page {
            size: A4;
            margin: 0;
        }

        body {
            font-family: Times New Roman, Times, serif;
            font-size: 11pt;
            line-height: 1.3;
            color: #000;
            margin: 0;
            padding: 0;
        }

        /* Kontainer utama untuk margin */
        .page-container {
            margin-left: 2.5cm;
            margin-top: 1.5cm;
            margin-bottom: 1.5cm;
            margin-right: 1.5cm;
        }

        table {
            border-collapse: collapse;
            border-spacing: 0;
        }

        /* Kop Surat */
        .kop-surat {
            width: 100%;
            border-collapse: collapse;
            border: none;
            border-spacing: 0;
            margin-bottom: 2px;
            border-bottom: 3px solid #000;
            padding-bottom: 3px;
        }

        .kop-surat td {
            border: 0;
            padding: 3px;
            vertical-align: middle;
        }

        .kop-surat img {
            width: 70px;
            height: 70px;
        }

        .header-text {
            text-align: center;
            padding: 3px 8px;
        }

        .header-text h2 {
            margin: 0;
            padding: 0;
            font-size: 12pt;
            font-weight: bold;
            line-height: 1.1;
        }

        .header-text p {
            margin: 2px 0 0 0;
            padding: 0;
            font-size: 9pt;
            font-style: italic;
        }

        /* Nomor Surat */
        .nomor-surat {
            margin-top: 10px;
            margin-bottom: 3px;
        }

        .nomor-surat table {
            width: 100%;
            border-collapse: collapse;
        }

        .nomor-surat td {
            padding: 1px 0;
            font-size: 11pt;
        }

        .nomor-surat .label {
            width: 80px;
            vertical-align: top;
        }

        .nomor-surat .value {
            vertical-align: top;
        }

        /* Alamat Tujuan */
        .tujuan {
            margin-top: 15px;
            margin-bottom: 15px;
        }

        .tujuan p {
            margin: 2px 0;
            font-size: 11pt;
        }

        .underline {
            text-decoration: underline;
        }

        /* Salam & Isi */
        .salam {
            margin-bottom: 0;
            text-align: justify;
            font-size: 11pt;
        }

        .salam p {
            margin-bottom: 0;
        }

        .isi-surat {
            text-align: justify;
            margin-top: 0;
            margin-bottom: 8px;
            font-size: 11pt;
        }

        .isi-surat p {
            margin-top: 0;
        }

        /* List untuk daftar nama */
        .daftar-nama {
            font-size: 11pt;
            line-height: 1.2;
            margin: 8px 30px;
        }

        .daftar-nama ol {
            margin: 0;
            padding-left: 18px;
        }

        .daftar-nama li {
            margin-bottom: 2px;
            padding: 0;
        }

        /* Detail Rapat */
        .detail-rapat {
            margin: 10px 0 10px 20px;
            font-size: 11pt;
        }

        .detail-rapat p {
            margin: 5px 0;
        }

        .detail-rapat table {
            border-collapse: collapse;
        }

        .detail-rapat td {
            padding: 1px 0;
            font-size: 11pt;
            vertical-align: top;
        }

        .detail-rapat .label-col {
            width: 110px;
            padding-right: 8px;
        }

        .detail-rapat .separator-col {
            width: 15px;
        }

        /* Penutup */
        .penutup {
            margin-top: 10px;
            text-align: justify;
            font-size: 11pt;
        }

        /* Tanda Tangan */
        .sign-section {
            margin-top: 15px;
        }

        .sign-table {
            width: 100%;
            border-collapse: collapse;
        }

        .sign-table td {
            border: 0;
            vertical-align: top;
            padding: 0;
            font-size: 11pt;
        }

        .sign-name {
            display: block;
            margin-top: 30px;
            text-decoration: underline;
            font-weight: bold;
        }

        .sign-nip {
            margin-top: 2px;
            font-style: normal;
            font-size: 10pt;
        }

        /* Catatan */
        .catatan {
            margin-top: 15px;
            t font-size: 10pt;
            font-style: italic;
            line-height: 1.2;
        }

        .catatan p {
            margin: 3px 0;
        }
    </style>
</head>

<body>
    <div class="page-container">
        <table class="kop-surat">
            <tr>
                <td style="width: 80px; text-align: center;">
                    <img src="{{ public_path('images/logo-kop.jpg') }}" alt="Logo" style="width: 70px; height: 70px;">
                </td>
                <td class="header-text">
                    <h2 style="font-size: 20pt">DEWAN PERWAKILAN RAKYAT DAERAH KOTA GORONTALO</h2>
                    <p style="font-size: 10pt">Jl. Prof. Dr. Jhon Ario Katili No.19 (0435) 821004 - 821005 Fax.
                        0435-831372 Gorontalo</p>
                </td>
            </tr>
        </table>

        <div class="nomor-surat">
            <table>
                <tr>
                    <td class="label">Nomor</td>
                    <td class="value">: <span style="margin-left: 8px;">{{ $rapat->nomor_surat_mitra }}</span></td>
                    <td style="text-align: right;">Gorontalo,
                        {{ $rapat->created_at->translatedFormat('d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label">Lamp.</td>
                    <td class="value">: <span style="margin-left: 8px">-</span></td>
                    <td></td>
                </tr>
                <tr>
                    <td class="label">Perihal</td>
                    <td class="value">: <strong style="font-style: italic;"><u style="margin-left: 8px;">Undangan
                                Rapat</u></strong></td>
                    <td></td>
                </tr>
            </table>
        </div>

        <div class="tujuan">
            <p>Kepada Yth.</p>
            {{-- PERBAIKAN 1: Tampilkan nama penerima dinamis --}}
            <p>WALIKOTA GORONTALO</p>
            <p>Di,-</p>
            <p style="margin-left: 8%;">GORONTALO</p>
        </div>

        <div class="isi-surat">
            <p style="text-indent: 2em;">
                Dengan hormat memohon kepada bapak, Kiranya berkenan menghadirkan masing masing:
            </p>
        </div>

        {{-- PERBAIKAN 2: Tampilkan daftar mitra HANYA jika ini undangan untuk MITRA --}}
        @if ($tipePenerima == 'mitra' && $daftarMitraLain && $daftarMitraLain->count() > 0)
            <div class="daftar-nama">
                <ol>
                    @foreach ($daftarMitraLain as $namaMitra)
                        <li>{{ $namaMitra }}</li>
                    @endforeach
                </ol>
            </div>
        @endif


        <div class="detail-rapat">
            {{-- PERBAIKAN 3: Tampilkan 'Jenis Rapat' secara dinamis --}}
            <p>Pada {{ $rapat->jenis }} DPRD Kota Gorontalo, yang akan dilaksanakan pada:</p>
            <table>
                <tr>
                    <td class="label-col">Hari / Tanggal</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('l, d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label-col">Waktu</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('H:i') }} WITA s/d
                        Selesai</td>
                </tr>
                <tr>
                    <td class="label-col">Tempat</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->location }}</td>
                </tr>
                <tr>
                    <td class="label-col">Acara</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->title }}</td>
                </tr>
            </table>
        </div>

        <div class="penutup">
            <p style="text-indent: 2em;">
                Demikian undangan ini kami sampaikan, atas perhatian dan kehadirannya
                di ucapkan terima kasih.
            </p>
        </div>

        <div class="sign-section">
            <table class="sign-table">
                <tr>
                    <td style="width:50%"></td>
                    <td style="width:50%; text-align:center;">
                        Gorontalo, {{ $rapat->created_at->translatedFormat('d F Y') }}<br>
                        <span style="font-weight: bold;">DEWAN PERWAKILAN RAKYAT DAERAH<br>KOTA GORONTALO</span><br>
                        <span
                            style="font-weight: bold;">{{ strtoupper(config('signers.' . ($signer_type ?? 'ketua') . '.jabatan')) }}</span><br>

                        {{-- QR CODE --}}
                        <div style="margin: 4px 0;">
                            <img src="data:image/svg+xml;base64, {!! base64_encode(
                                QrCode::format('svg')->size(85)->margin(0)->generate(route('verifikasi.cek', $rapat->qr_code_hash)),
                            ) !!} ">
                        </div>

                        <span class="sign-name">{{ config('signers.' . ($signer_type ?? 'ketua') . '.name') }}</span>
                        <span class="sign-nip">NIP.
                            {{ config('signers.' . ($signer_type ?? 'ketua') . '.nip') }}</span>
                    </td>
                </tr>
            </table>
        </div>
        @if (!empty($rapat->catatan_mitra))
            <div class="catatan">
                <p><strong><u>Catatan :</u></strong></p>
                <p>{!! nl2br(e($rapat->catatan_mitra)) !!}</p>
            </div>
        @endif
    </div>

</body>

</html>
