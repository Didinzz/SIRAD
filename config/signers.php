<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Data Statis Penandatangan Surat (E-SIRAD)
    |--------------------------------------------------------------------------
    | Key array (ketua, wakil_1, dst) harus cocok dengan value di kolom 
    | 'signer_type' pada tabel database 'rapats'.
    */

    'ketua' => [
        'name' => ' Irwan Hunawa', // Ganti dengan nama asli
        'nip' => '9650412198903 1 001',
        'jabatan' => 'Ketua DPRD Kota Gorontalo',
    ],

    'wakil_1' => [
        'name' => 'Rivai Bukusu', // Ganti dengan nama asli
        'nip' => '19700202 199503 1 002',
        'jabatan' => 'Wakil Ketua I DPRD',
    ],

    'wakil_2' => [
        'name' => 'Lola Junus', // Ganti dengan nama asli
        'nip' => '19750303 200003 1 003',
        'jabatan' => 'Wakil Ketua II DPRD',
    ],

    'sekwan' => [
        'name' => 'Hi. N.R Monoarfa, SE. MH', // Ganti dengan nama asli
        'nip' => '19800404 200503 1 004',
        'jabatan' => 'Sekretaris Anggota Dewan DPRD',
    ],
];