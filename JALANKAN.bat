@echo off
setlocal
title Catering Mentari
set "NAMA=Catering_Benar"
set "ASAL=%~dp0"
if "%ASAL:~-1%"=="\" set "ASAL=%ASAL:~0,-1%"

if not exist "%ASAL%\api.php" goto belumekstrak
if not exist "%ASAL%\assets\js\main.js" goto belumekstrak

set "LARAGON="
if exist "D:\laragon\www" set "LARAGON=D:\laragon"
if exist "C:\laragon\www" set "LARAGON=C:\laragon"
if not defined LARAGON goto tanpalaragon
set "TUJUAN=%LARAGON%\www\%NAMA%"

if /i "%ASAL%"=="%TUJUAN%" goto foto
echo [1/3] Memasang website ke %TUJUAN%
xcopy "%ASAL%" "%TUJUAN%" /E /I /Y /Q >nul
if errorlevel 1 goto gagalsalin

:foto
if not exist "%TUJUAN%\config.php" copy "%TUJUAN%\config.example.php" "%TUJUAN%\config.php" >nul
echo [2/3] Menyalin foto dari folder lama (folder lama tidak diubah)
pushd "%LARAGON%\www"
for /d %%D in (*) do call :salinfoto "%LARAGON%\www\%%D"
popd

echo [3/3] Membuka Laragon
if exist "%LARAGON%\laragon.exe" start "" "%LARAGON%\laragon.exe"
echo.
echo  Kalau tombol di Laragon masih "Start All", KLIK tombol itu.
echo  Jendela ini menunggu, lalu website terbuka sendiri.
echo.
set /a COBA=0

:tunggu
curl -s -f -o nul "http://localhost/%NAMA%/api.php?action=data" 2>nul
if not errorlevel 1 goto siap
set /a COBA+=1
if %COBA% geq 40 goto lama
ping -n 4 127.0.0.1 >nul
goto tunggu

:siap
echo  Website siap.
start "" "http://localhost/%NAMA%/"
ping -n 4 127.0.0.1 >nul
exit /b 0

:lama
echo  Website belum tersambung. Halaman pemeriksaan akan dibuka.
echo  Ikuti petunjuk pada baris yang bertanda silang.
start "" "http://localhost/%NAMA%/cek_koneksi.php"
pause
exit /b 1

:salinfoto
if /i "%~1"=="%TUJUAN%" exit /b 0
if not exist "%~1\api.php" exit /b 0
if not exist "%~1\uploads\bukti" exit /b 0
echo       dari %~nx1
xcopy "%~1\uploads" "%TUJUAN%\uploads" /E /I /Y /Q >nul
exit /b 0

:belumekstrak
echo  File website belum lengkap.
echo  Klik kanan Catering_Benar.zip, pilih Extract All, lalu jalankan file ini
echo  dari folder hasil ekstrak.
pause
exit /b 1

:tanpalaragon
echo  Laragon tidak ditemukan di C:\laragon atau D:\laragon.
pause
exit /b 1

:gagalsalin
echo  Gagal menyalin website ke %TUJUAN%.
pause
exit /b 1
