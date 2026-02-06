<!DOCTYPE html>
<html>
<head>
    <title>Reset Password E-SIRAD</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .btn { display: inline-block; padding: 10px 20px; background-color: #F6C000; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold; }
        .footer { margin-top: 30px; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <h2>Halo, {{ $name }}!</h2>
    <p>Anda menerima email ini karena kami menerima permintaan reset password untuk akun E-SIRAD Anda.</p>
    
    <p style="text-align: center; margin: 30px 0;">
        <a href="{{ $url }}" class="btn">Reset Password Saya</a>
    </p>
    
    <p>Link reset password ini akan kedaluwarsa dalam 60 menit.</p>
    <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>

    <div class="footer">
        <p>Jika tombol di atas tidak berfungsi, salin dan tempel link berikut ke browser Anda:</p>
        <p>{{ $url }}</p>
    </div>
</body>
</html>