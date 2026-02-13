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
            font-family: Arial, Helvetica, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            color: #000;
            margin: 0;
            padding: 0;
        }

        /* Kontainer utama untuk margin */
        .page-container {
            margin-left: 2.5cm;
            margin-top: 2cm;
            margin-bottom: 2cm;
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
            margin-bottom: 3px;
            border-bottom: 3px solid #000;
            /* Garis tebal di bawah tabel kop */
            padding-bottom: 5px;
            /* Jarak garis ke teks */
        }

        .kop-surat td {
            border: 0;
            padding: 5px;
            vertical-align: middle;
        }

        .kop-surat img {
            width: 80px;
            height: 80px;
        }

        .header-text {
            text-align: center;
            padding: 5px 10px;
        }

        .header-text h2 {
            margin: 0;
            padding: 0;
            font-size: 13pt;
            font-weight: bold;
            line-height: 1.2;
        }

        .header-text p {
            margin: 3px 0 0 0;
            padding: 0;
            font-size: 10pt;
            font-style: italic;
        }

        /* Hapus .header-line, sudah digabung ke .kop-surat */

        /* Nomor Surat */
        .nomor-surat {
            margin-top: 15px;
            margin-bottom: 5px;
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
            margin-top: 20px;
            margin-bottom: 20px;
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
            margin-bottom: 12px;
            font-size: 11pt;
        }

        .isi-surat p {
            margin-top: 0;
        }

        /* Detail Rapat */
        .detail-rapat {
            margin: 15px 0 15px 30px;
        }

        .detail-rapat table {
            border-collapse: collapse;
        }

        .detail-rapat td {
            padding: 2px 0;
            font-size: 11pt;
            vertical-align: top;
        }

        .detail-rapat .label-col {
            width: 120px;
            padding-right: 10px;
        }

        .detail-rapat .separator-col {
            width: 20px;
        }

        /* Penutup */
        .penutup {
            margin-top: 15px;
            text-align: justify;
            font-size: 11pt;
        }

        .sign-section {
            margin-top: 25px;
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
            margin-top: 50px;
            text-decoration: underline;
            font-weight: bold;
        }

        .sign-nip {
            margin-top: 3px;
            font-style: normal;
        }

        /* Catatan */
        .catatan {
            margin-top: 30px;
            font-size: 11pt;
            font-style: italic;
        }

        .catatan p {
            margin: 5px 0;
        }
    </style>
</head>

<body>
    <div class="page-container">
        <table class="kop-surat">
            <tr>
                <td style="width: 100px; text-align: center;">
                    <img src="{{ public_path('images/logo-kop.jpg') }}" alt="Logo" style="width: 80px; height: 80px;">
                </td>
                <td class="header-text">
                    <h2 style="font-size: 18pt">PEMERINTAH KOTA GORONTALO</h2>
                    <h2>SEKRETARIAT DEWAN PERWAKILAN RAKYAT DAERAH</h2>
                    <p>Jl. Prof. Dr. Jhon Ario Katili No.19 (Eks. Andalas) email :
                        dekotgorontalo@gmail.com</p>
                </td>
            </tr>
        </table>

        <div class="nomor-surat">
            <table>
                <tr>
                    <td class="label">Nomor</td>
                    <td class="value">: <span style="margin-left: 10px;">{{ $rapat->nomor_surat_anggota }}</span></td>
                    <td style="text-align: right;">Gorontalo,
                        {{ $rapat->created_at->translatedFormat('d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label">Lamp.</td>
                    <td class="value">: <span style="margin-left: 10px">-</span></td>
                    <td></td>
                </tr>
                <tr>
                    <td class="label">Perihal</td>
                    <td class="value">: <strong style="font-style: italic;"><u style="margin-left: 10px;">Undangan
                                Rapat</u></strong></td>
                    <td></td>
                </tr>
            </table>
        </div>

        <div class="tujuan">
            <p>Kepada Yth.</p>
            <p><strong>Bapak/Ibu {{ $penerimaNama }}</strong></p>
            <p>Di,-</p>
            <p><u style="margin-left: 10%;">G o r o n t a l o</u></p>
        </div>

        <div class="salam">
            <p>Dengan hormat,</p>
        </div>

        <div class="isi-surat">
            <p style="text-indent: 2em;">
                {{-- Deskripsi default jika 'description' rapat kosong --}}
                @if ($rapat->description)
                    {!! nl2br(e($rapat->description)) !!}, Kami mengundang Bapak/Ibu untuk menghadiri rapat yang akan
                    diselenggarakan sebagai berikut:
                @else
                    Sehubungan dengan agenda {{ $rapat->title }}, kami mengundang Bapak/Ibu untuk menghadiri rapat yang
                    akan diselenggarakan sebagai berikut:
                @endif
            </p>
        </div>

        <div class="detail-rapat">
            <table>
                <tr>
                    <td class="label-col">Hari / Tanggal</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('l, d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label-col">Waktu</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('H:i') }} WITA -
                        {{ $rapat->end_at->translatedFormat('H:i') ?? 'Selesai' }} WITA</td>
                </tr>
                <tr>
                    <td class="label-col">Tempat</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->location }}</td>
                </tr>
                {{-- Tampilkan Acara jika berbeda dari Judul --}}
                @if ($rapat->title !== $rapat->jenis)
                    <tr>
                        <td class="label-col">Acara</td>
                        <td class="separator-col">:</td>
                        <td>{{ $rapat->title }}</td>
                    </tr>
                @endif

            </table>
        </div>

        <div class="penutup">
            <p style="text-indent: 2em;">
                Demikian undangan ini kami sampaikan, atas perhatian dan kehadirannya
                di ucapkan terima kasih.
            </p>
        </div>

        {{-- Cari bagian .sign-section dan ganti isinya menjadi seperti ini --}}
        <div class="sign-section">
            <table class="sign-table">
                <tr>
                    <td style="width:60%"></td>
                    <td style="width:40%; text-align:center;">
                        Gorontalo, {{ $rapat->created_at->translatedFormat('d F Y') }}<br>
                        {{-- Ambil Jabatan dari Config --}}
                        <span
                            style="font-weight: bold;">{{ strtoupper(config('signers.' . ($signer_type ?? 'ketua') . '.jabatan')) }}</span><br>

                        {{-- QR CODE --}}
                        <div style="margin: 4px 0;">
                            <img src="data:image/svg+xml;base64, {!! base64_encode(
                                QrCode::format('svg')->size(85)->margin(0)->generate(route('verifikasi.cek', $rapat->qr_code_hash)),
                            ) !!} ">
                        </div>

                        {{-- Ambil Nama & NIP dari Config --}}
                        <span class="sign-name">{{ config('signers.' . ($signer_type ?? 'ketua') . '.name') }}</span>
                        <span class="sign-nip">NIP.
                            {{ config('signers.' . ($signer_type ?? 'ketua') . '.nip') }}</span>
                    </td>
                </tr>
            </table>
        </div>

        @if (@!empty($rapat->catatan_anggota))
            <div class="catatan">
                <p><strong><u>Catatan :</u></strong></p>
                <p>{!! nl2br(e($rapat->catatan_anggota)) !!}</p>
            </div>
        @endif
    </div>
</body>

</html>
