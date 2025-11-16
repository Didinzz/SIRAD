<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <title>Undangan Rapat: {{ $rapat->title }}</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            line-height: 1.6;
            font-size: 14px;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }

        .header img {
            width: 80px;
        }

        .header h2 {
            margin: 0;
        }

        .header p {
            margin: 0;
            font-size: 14px;
        }

        .content {
            margin-top: 20px;
        }

        .content th {
            text-align: left;
            width: 120px;
            padding-right: 15px;
            vertical-align: top;
            color: #333;
        }

        .content td {
            vertical-align: top;
        }

        .yth {
            margin-top: 30px;
            font-weight: bold;
        }

        .footer {
            margin-top: 40px;
            font-size: 12px;
            border-top: 1px solid #ccc;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        {{-- Pastikan path ke logo Anda benar --}}
        <img src="{{ public_path('images/logo-nobg.png') }}" alt="Logo">
        <h2>DEWAN PERWAKILAN RAKYAT DAERAH</h2>
        <h2>KOTA GORONTALO</h2>
        <p>Sekretariat: Jl. Jend. Sudirman No. 34, Gorontalo</p>
    </div>

    <div class="content">
        <p>Gorontalo, {{ $rapat->start_at->translatedFormat('d F Y') }}</p>

        <div class="yth">
            Kepada Yth.
            <br>
            Bapak/Ibu {{ $penerimaNama }}
            <br>
            Di Tempat
        </div>

        <h3 style="text-align: center; text-transform: uppercase;"><u>UNDANGAN RAPAT</u></h3>

        <p>Dengan hormat, mengharap kehadiran Bapak/Ibu pada:</p>

        <table>
            <tr>
                <th>Hari/Tanggal</th>
                <td>: {{ $rapat->start_at->locale('id_ID')->isoFormat('dddd, D MMMM YYYY') }}</td>
            </tr>
            <tr>
                <th>Waktu</th>
                <td>: {{ $rapat->start_at->translatedFormat('H:i') }} WITA - Selesai</td>
            </tr>
            <tr>
                <th>Tempat</th>
                <td>: {{ $rapat->location }}</td>
            </tr>
            <tr>
                <th>Acara</th>
                <td>: {{ $rapat->title }}</td>
            </tr>
            <tr>
                <th>Jenis Rapat</th>
                <td>: {{ $rapat->jenis }}</td>
            </tr>
            @if ($rapat->description)
                <tr>
                    <th>Agenda</th>
                    <td>: {!! nl2br(e($rapat->description)) !!}</td>
                </tr>
            @endif
        </table>

        <p>
            Mengingat pentingnya acara ini, dimohon kehadirannya tepat pada waktunya.
        </p>

        @if ($tipePenerima == 'mitra' && $daftarMitra && $daftarMitra->count() > 0)
            <div class="daftar-mitra">
                <p>Rapat ini juga turut mengundang perwakilan dari:</p>
                <ul>
                    @foreach ($daftarMitra as $namaMitra)
                        <li>{{ $namaMitra }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <p class="footer">
            Demikian undangan ini kami sampaikan. Atas perhatian dan kehadirannya, diucapkan terima kasih.
            <br><br>
            <b>Sekretaris DPRD Kota Gorontalo</b>
        </p>
    </div>
</body>

</html>
