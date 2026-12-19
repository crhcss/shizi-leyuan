@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
title 识字乐园 - 本机启动

set "DEV_URL=http://127.0.0.1:43123/"
set "MIN_NODE_MAJOR=22"
set "DEV_PORT=43123"

echo ================================================
echo   识字乐园  本机启动
echo   项目目录：%~dp0
echo ================================================
echo.

if not exist "%~dp0package.json" goto :nopkg
if not exist "%~dp0vite.config.ts" goto :nopkg

where node >nul 2>nul
if errorlevel 1 goto :nonode
where npm >nul 2>nul
if errorlevel 1 goto :nonpm

set "NODEV="
for /f "delims=" %%v in ('node -v 2^>nul') do set "NODEV=%%v"
if not defined NODEV goto :nonode
set "NMAJ="
for /f "tokens=1 delims=." %%a in ("%NODEV:~1%") do set "NMAJ=%%a"
set /a "NMAJ=NMAJ+0" 2>nul
if %NMAJ% LSS %MIN_NODE_MAJOR% goto :oldnode
echo [1/4] Node.js 已找到：%NODEV%

call :try_sync

if exist "%~dp0node_modules\vite\bin\vite.js" goto :depsok
echo [2/4] 还没有安装项目依赖，正在执行 npm install，第一次可能需要几分钟……
call npm install
if errorlevel 1 goto :installfail
if not exist "%~dp0node_modules\vite\bin\vite.js" goto :installfail
echo [2/4] 依赖安装完成
goto :depsdone
:depsok
echo [2/4] 项目依赖已安装
:depsdone

call :port_busy
if errorlevel 1 goto :startnew

echo [3/4] %DEV_PORT% 端口已经有程序在运行，正在确认是不是识字乐园……
call :probe_page
if not errorlevel 1 goto :already
goto :occupied

:already
echo [4/4] 识字乐园已经在运行，直接打开浏览器。
start "" "%DEV_URL%"
echo.
echo 已打开 %DEV_URL%
echo 按任意键关闭本窗口，识字乐园会继续运行。
pause >nul
exit /b 0

:startnew
echo [3/4] 正在启动识字乐园（npm run dev，端口 %DEV_PORT%）……
echo [4/4] 启动成功后会自动打开浏览器：%DEV_URL%
echo.
echo 使用期间请不要关闭本窗口。关闭本窗口，识字乐园就会停止。
echo.
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -Command "$u='%DEV_URL%'; for($i=0;$i -lt 120;$i++){ try { $null=Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 $u; Start-Process $u; exit 0 } catch {}; Start-Sleep -Seconds 1 }; exit 1"
call npm run dev
set "RC=%ERRORLEVEL%"
echo.
echo ------------------------------------------------
if "%RC%"=="0" goto :stopped
echo 识字乐园已退出，退出代码 %RC%。
echo 如果上面出现 Port %DEV_PORT% is already in use，说明端口被其他程序占用了。
echo 如果上面出现其他报错，请把本窗口的内容截图发给维护人员。
goto :endpause
:stopped
echo 识字乐园已停止。
:endpause
echo 按任意键关闭本窗口。
pause >nul
exit /b %RC%

:try_sync
where git >nul 2>nul
if errorlevel 1 exit /b 0
git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 exit /b 0
echo [同步] 正在从云端拉取最新代码……
git fetch origin
if errorlevel 1 (
  echo [同步] 暂时连不上云端仓库，先用本机现有代码启动。
  exit /b 0
)
git diff --quiet
if errorlevel 1 (
  echo [同步] 本机有未提交改动，这次不自动拉取。需要同步时请先提交，再运行 sync.bat。
  exit /b 0
)
git diff --cached --quiet
if errorlevel 1 (
  echo [同步] 本机有已暂存但未提交的改动，这次不自动拉取。需要同步时请先提交，再运行 sync.bat。
  exit /b 0
)
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD 2^>nul') do set "CURBR=%%b"
if not defined CURBR exit /b 0
git rev-parse --abbrev-ref --symbolic-full-name @{u} >nul 2>nul
if errorlevel 1 (
  echo [同步] 当前分支 %CURBR% 还没有跟踪云端分支，跳过自动拉取。
  exit /b 0
)
git pull --ff-only
if errorlevel 1 (
  echo [同步] 无法快进合并。请运行 sync.bat 查看本机和云端的差异。
  exit /b 0
)
echo [同步] 本机代码已与云端对齐。
exit /b 0

:port_busy
netstat -ano -p TCP 2>nul | findstr /R /C:":%DEV_PORT% .*LISTENING" >nul
exit /b %ERRORLEVEL%

:probe_page
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 '%DEV_URL%'; if($r.Content -match 'FFF8EF'){ exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
exit /b %ERRORLEVEL%

:nopkg
echo [启动失败] 没有在脚本所在目录找到识字乐园的项目文件 package.json 或 vite.config.ts。
echo 请把 start.bat 放在识字乐园项目的根目录，再双击运行。
goto :fail

:nonode
echo [启动失败] 没有找到 Node.js。
echo 识字乐园需要 Node.js %MIN_NODE_MAJOR% 或更新版本。
echo 请到 https://nodejs.org 下载并安装 Node.js LTS，安装时保持默认选项，这样会自动加入 PATH。
echo 安装完成后关闭本窗口，再重新双击 start.bat。
goto :fail

:nonpm
echo [启动失败] 找到了 Node.js，但没有找到 npm。
echo 请重新安装 Node.js LTS，下载地址 https://nodejs.org ，安装时保持默认选项，然后重新双击 start.bat。
goto :fail

:oldnode
echo [启动失败] Node.js 版本太低：当前是 %NODEV%，识字乐园需要 %MIN_NODE_MAJOR% 或更新版本。
echo 请到 https://nodejs.org 安装新版 Node.js LTS，然后重新双击 start.bat。
goto :fail

:installfail
echo [启动失败] 依赖安装没有成功，npm install 失败。
echo 请检查电脑能否上网、是否需要设置代理，然后重新双击 start.bat。
echo 也可以在本目录打开命令行，手动执行 npm install 查看具体报错。
goto :fail

:occupied
echo [启动失败] %DEV_PORT% 端口已被其他程序占用，而且那个程序不是识字乐园。
echo 识字乐园固定使用 %DEV_PORT% 端口，不会自动换端口。
echo 请关闭占用该端口的程序，再重新双击 start.bat。
echo 可以在命令行执行下面的命令，查看是哪个程序占用了端口：
echo     netstat -ano ^| findstr :%DEV_PORT%
goto :fail

:fail
echo.
echo 识字乐园没有启动。请按上面的说明处理后，再重新双击 start.bat。
echo 按任意键关闭本窗口。
pause >nul
exit /b 1
