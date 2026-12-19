@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
title 识字乐园 - 准备本机合成环境

set "MODEL_DIR=%~dp0models"
set "MATCHA_DIR=%MODEL_DIR%\matcha-icefall-zh-baker"
set "MATCHA_MODEL=%MATCHA_DIR%\model-steps-3.onnx"
set "VOCODER_MODEL=%MODEL_DIR%\vocos.onnx"
set "FFMPEG_ROOT=%~dp0tools\ffmpeg"
set "FFMPEG_BIN=%FFMPEG_ROOT%\bin"
set "MATCHA_URL=https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/matcha-icefall-zh-baker.tar.bz2"
set "VOCODER_URL=https://github.com/k2-fsa/sherpa-onnx/releases/download/vocoder-models/vocos-22khz-univ.onnx"
set "FFMPEG_URL=https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip"

echo ================================================
echo   识字乐园  准备本机合成环境
echo   项目目录：%~dp0
echo ================================================
echo.

where powershell >nul 2>nul
if errorlevel 1 goto :nopowershell

call :ensure_ffmpeg
if errorlevel 1 goto :fail

call :ensure_models
if errorlevel 1 goto :fail

echo.
echo 本机合成环境已经准备好。
if /i "%~1"=="nopause" exit /b 0
echo 请关闭本窗口，再重新双击 start.bat。
echo 如果 start.bat 仍提示找不到 FFmpeg，请再开一个新的命令窗口，让 PATH 生效。
echo.
pause
exit /b 0

:ensure_ffmpeg
if exist "%FFMPEG_BIN%\ffmpeg.exe" if exist "%FFMPEG_BIN%\ffprobe.exe" (
  echo [FFmpeg] 已找到项目内的 FFmpeg：%FFMPEG_BIN%
  call :add_user_path "%FFMPEG_BIN%"
  exit /b 0
)
where ffmpeg >nul 2>nul
if not errorlevel 1 (
  where ffprobe >nul 2>nul
  if not errorlevel 1 (
    echo [FFmpeg] 系统 PATH 里已有 ffmpeg 和 ffprobe。
    exit /b 0
  )
)
echo [FFmpeg] 没有找到完整的 FFmpeg，正在下载便携版到 tools\ffmpeg ……
if not exist "%FFMPEG_ROOT%" mkdir "%FFMPEG_ROOT%"
set "ZIP_PATH=%FFMPEG_ROOT%\ffmpeg-essentials.zip"
call :download "%FFMPEG_URL%" "%ZIP_PATH%"
if errorlevel 1 (
  echo [缺少] 没有找到 FFmpeg。本机合成视频需要 FFmpeg。
  echo         请安装 FFmpeg，并把它的 bin 目录加入系统 PATH，然后重新打开本脚本。
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '%ZIP_PATH%' -DestinationPath '%FFMPEG_ROOT%\unpack' -Force"
if errorlevel 1 goto :ffmpeg_unpack_fail
set "FOUND_BIN="
for /f "delims=" %%f in ('dir /s /b "%FFMPEG_ROOT%\unpack\ffmpeg.exe" 2^>nul') do (
  if not defined FOUND_BIN set "FOUND_BIN=%%~dpf"
)
if not defined FOUND_BIN goto :ffmpeg_unpack_fail
if exist "%FFMPEG_BIN%" rmdir /s /q "%FFMPEG_BIN%"
mkdir "%FFMPEG_BIN%"
copy /y "%FOUND_BIN%ffmpeg.exe" "%FFMPEG_BIN%\ffmpeg.exe" >nul
copy /y "%FOUND_BIN%ffprobe.exe" "%FFMPEG_BIN%\ffprobe.exe" >nul
if exist "%FOUND_BIN%ffplay.exe" copy /y "%FOUND_BIN%ffplay.exe" "%FFMPEG_BIN%\ffplay.exe" >nul
if not exist "%FFMPEG_BIN%\ffmpeg.exe" goto :ffmpeg_unpack_fail
if not exist "%FFMPEG_BIN%\ffprobe.exe" (
  echo [缺少] 没有找到 ffprobe。它随 FFmpeg 一起安装，用于读取音频时长。
  echo         请安装完整的 FFmpeg，并把它的 bin 目录加入系统 PATH。
  exit /b 1
)
call :add_user_path "%FFMPEG_BIN%"
echo [FFmpeg] 便携版已放到 %FFMPEG_BIN%
exit /b 0

:ffmpeg_unpack_fail
echo [缺少] FFmpeg 下载后没有解压出 ffmpeg.exe 和 ffprobe.exe。
echo         请安装完整的 FFmpeg，并把它的 bin 目录加入系统 PATH。
exit /b 1

:ensure_models
if not exist "%MODEL_DIR%" mkdir "%MODEL_DIR%"
if exist "%MATCHA_MODEL%" (
  echo [模型] 已找到中文朗读模型：models\matcha-icefall-zh-baker\model-steps-3.onnx
) else (
  echo [模型] 正在下载 matcha-icefall-zh-baker ……
  set "MATCHA_ARCHIVE=%MODEL_DIR%\matcha-icefall-zh-baker.tar.bz2"
  call :download "%MATCHA_URL%" "%MATCHA_ARCHIVE%"
  if errorlevel 1 goto :matcha_missing
  tar -xf "%MATCHA_ARCHIVE%" -C "%MODEL_DIR%"
  if errorlevel 1 goto :matcha_missing
  if not exist "%MATCHA_MODEL%" goto :matcha_missing
  del /q "%MATCHA_ARCHIVE%" >nul 2>nul
  echo [模型] 中文朗读模型已放到 models\matcha-icefall-zh-baker
)
if exist "%VOCODER_MODEL%" (
  echo [模型] 已找到中文朗读声码器模型：models\vocos.onnx
  exit /b 0
)
echo [模型] 正在下载 vocos 声码器，并保存为 models\vocos.onnx ……
call :download "%VOCODER_URL%" "%VOCODER_MODEL%"
if errorlevel 1 goto :vocoder_missing
if not exist "%VOCODER_MODEL%" goto :vocoder_missing
echo [模型] 声码器已放到 models\vocos.onnx
exit /b 0

:matcha_missing
echo [缺少] 没有找到中文朗读模型：models\matcha-icefall-zh-baker\model-steps-3.onnx
echo         请把 matcha-icefall-zh-baker 模型文件夹放到项目的 models 目录下。
exit /b 1

:vocoder_missing
echo [缺少] 没有找到中文朗读声码器模型：models\vocos.onnx
echo         请把 vocos.onnx 放到项目的 models 目录下。
exit /b 1

:download
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri '%~1' -OutFile '%~2'; exit 0 } catch { Write-Host $_.Exception.Message; exit 1 }"
exit /b %ERRORLEVEL%

:add_user_path
powershell -NoProfile -ExecutionPolicy Bypass -Command "$bin='%~1'; $user=[Environment]::GetEnvironmentVariable('Path','User'); if(-not $user){ $user='' }; $parts=$user.Split(';') | Where-Object { $_ -and $_.Trim() -ne '' }; if($parts -notcontains $bin){ $next=(($parts + $bin) -join ';'); [Environment]::SetEnvironmentVariable('Path',$next,'User') }"
exit /b 0

:nopowershell
echo [启动失败] 没有找到 PowerShell，无法下载 FFmpeg 和朗读模型。
goto :fail

:fail
echo.
echo 本机合成环境还没有准备好。请按上面的说明处理后，再重新运行 setup-local.bat。
if /i "%~1"=="nopause" exit /b 1
echo 按任意键关闭本窗口。
pause >nul
exit /b 1
