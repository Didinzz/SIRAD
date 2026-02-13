@use('SimpleSoftwareIO\QrCode\Facades\QrCode')

<!DOCTYPE html>
<html lang="id">

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>Surat Tugas Notulensi: {{ $rapat->title }}</title>
    <style>
        @page {
            size: A4;
            margin: 0;
        }

        body {
            font-family: Times New Roman, Times, serif;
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
            padding-bottom: 5px;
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

        /* Tujuan */
        .tujuan {
            margin-top: 20px;
            margin-bottom: 20px;
        }

        .tujuan p {
            margin: 2px 0;
            font-size: 11pt;
        }

        /* Isi Surat */
        .isi-surat {
            text-align: justify;
            margin-top: 0;
            margin-bottom: 12px;
            font-size: 11pt;
        }

        .isi-surat p {
            margin-top: 0;
        }

        /* Detail Tugas */
        .detail-tugas {
            margin: 15px 0 15px 30px;
        }

        .detail-tugas table {
            border-collapse: collapse;
            width: 100%;
        }

        .detail-tugas td {
            padding: 2px 0;
            font-size: 11pt;
            vertical-align: top;
        }

        .detail-tugas .label-col {
            width: 120px;
            padding-right: 10px;
        }

        .detail-tugas .separator-col {
            width: 20px;
        }

        /* Detail Rapat */
        .detail-rapat {
            margin: 15px 0 15px 30px;
        }

        .detail-rapat table {
            border-collapse: collapse;
            width: 100%;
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

        /* Tanda Tangan */
        .sign-section {
            margin-top: 40px;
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
            margin-top: 60px;
            text-decoration: underline;
            font-weight: bold;
        }

        .sign-nip {
            margin-top: 3px;
            font-style: normal;
        }

        /* Judul Surat */
        .judul-surat {
            text-align: center;
            font-weight: bold;
            font-size: 14pt;
            margin: 25px 0 15px 0;
            text-decoration: underline;
        }
    </style>
</head>

<body>
    <div class="page-container">
        <!-- Kop Surat -->
        <table class="kop-surat">
            <tr>
                <td style="width: 100px; text-align: center;">
                    <img src="{{ public_path('images/logo-kop.jpg') }}" alt="Logo" style="width: 80px; height: 80px;">
                </td>
                <td class="header-text">
                    <h2 style="font-size: 18pt">PEMERINTAH KOTA GORONTALO</h2>
                    <h2>SEKRETARIAT DEWAN PERWAKILAN RAKYAT DAERAH</h2>
                    <p>Jl. Prof. Dr. Jhon Ario Katili No.19 (Eks. Andalas) email : dekotgorontalo@gmail.com</p>
                </td>
            </tr>
        </table>

        <!-- Nomor Surat -->
        <div class="nomor-surat">
            <table>
                <tr>
                    <td class="label">Nomor</td>
                    <td class="value">: <span style="margin-left: 10px;">171/Set-DPRD/{{ $rapat->id }}</span></td>
                    <td style="text-align: right;">Gorontalo, {{ $rapat->created_at->translatedFormat('d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label">Lamp.</td>
                    <td class="value">: <span style="margin-left: 10px">-</span></td>
                    <td></td>
                </tr>
                <tr>
                    <td class="label">Perihal</td>
                    <td class="value">: <strong style="font-style: italic;"><u style="margin-left: 10px;">Surat Tugas
                                Notulensi</u></strong></td>
                    <td></td>
                </tr>
            </table>
        </div>

        <!-- Tujuan -->
        <div class="tujuan">
            <p>Kepada Yth.</p>
            <p><strong>{{ $penerimaNama }}</strong></p>
            <p>Di Tempat</p>
        </div>

        <!-- Judul Surat -->
        <div class="judul-surat">
            SURAT TUGAS NOTULENSI
        </div>

        <!-- Isi Surat -->
        <div class="isi-surat">
            <p style="text-indent: 2em;">
                Yang bertanda tangan di bawah ini, Sekretaris DPRD Kota Gorontalo, menugaskan:
            </p>
        </div>

        <!-- Detail Yang Ditugaskan -->
        <div class="detail-tugas">
            <table>
                <tr>
                    <td class="label-col">Nama</td>
                    <td class="separator-col">:</td>
                    <td>{{ $penerimaNama }}</td>
                </tr>
                <tr>
                    <td class="label-col">NIP</td>
                    <td class="separator-col">:</td>
                    <td>{{ $notulis->nip ?? '-' }}</td>
                </tr>
                <tr>
                    <td class="label-col">Jabatan</td>
                    <td class="separator-col">:</td>
                    <td>Notulis</td>
                </tr>
            </table>
        </div>

        <div class="isi-surat">
            <p style="text-indent: 2em;">
                Untuk menjadi Notulis pada Rapat:
            </p>
        </div>

        <!-- Detail Rapat -->
        <div class="detail-rapat">
            <table>
                <tr>
                    <td class="label-col">Acara</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->title }}</td>
                </tr>
                <tr>
                    <td class="label-col">Hari/Tanggal</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('l, d F Y') }}</td>
                </tr>
                <tr>
                    <td class="label-col">Waktu</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->start_at->translatedFormat('H:i') }} WITA - Selesai</td>
                </tr>
                <tr>
                    <td class="label-col">Tempat</td>
                    <td class="separator-col">:</td>
                    <td>{{ $rapat->location }}</td>
                </tr>
            </table>
        </div>

        <!-- Penutup -->
        <div class="penutup">
            <p style="text-indent: 2em;">
                Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.
            </p>
        </div>

        <!-- Tanda Tangan -->
        <div class="sign-section">
            <table class="sign-table">
                <tr>
                    <td style="width:60%"></td>
                    <td style="width:40%; text-align:center;">
                        Gorontalo, {{ $rapat->created_at->translatedFormat('d F Y') }}<br>
                        {{ strtoupper(config('signers.sekwan.jabatan')) }}<br>

                        {{-- QR CODE --}}
                        <div style="margin: 4px 0;">
                            <img src="data:image/svg+xml;base64, {!! base64_encode(
                                QrCode::format('svg')->size(80)->margin(0)->generate(route('verifikasi.cek', $rapat->qr_code_hash)),
                            ) !!} ">
                        </div>

                        <span class="sign-name">{{ config('signers.sekwan.name') }}</span>
                        <span class="sign-nip">NIP. {{ config('signers.sekwan.nip') }}</span>
                    </td>
                </tr>
            </table>
        </div>
    </div>
</body>

</html>
