@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
title 识字乐园 - 与云端同步

set "REMOTE_URL=https://github.com/crhcss/shizi-leyuan.git"
set "LOCAL_HINT=D:\03_work\github\shizi-leyuan"

echo ================================================
echo   识字乐园  与云端同步
echo   本机目录：%~dp0
echo   建议目录：%LOCAL_HINT%
echo   云端仓库：%REMOTE_URL%
echo ================================================
echo.

where git >nul 2>nul
if errorlevel 1 goto :nogit

git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 goto :norepo

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  echo [同步] 还没有 origin 远端，正在添加 %REMOTE_URL%
  git remote add origin "%REMOTE_URL%"
  if errorlevel 1 goto :fetchfail
)

echo [1/3] 正在获取云端最新提交……
git fetch origin
if errorlevel 1 goto :fetchfail

for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD 2^>nul') do set "CURBR=%%b"
echo [2/3] 当前分支：%CURBR%
git status -sb
echo.

git diff --quiet
if errorlevel 1 goto :dirty
git diff --cached --quiet
if errorlevel 1 goto :dirty

git rev-parse --abbrev-ref --symbolic-full-name @{u} >nul 2>nul
if errorlevel 1 goto :noupstream

echo [3/3] 工作区干净，正在快进合并云端更新……
git pull --ff-only
if errorlevel 1 goto :pullfail

echo.
echo 同步完成。本机代码已与云端当前分支对齐。
echo 若要启动网站，请双击 start.bat。
echo 本机若有新提交，需要再执行：git push origin HEAD
echo.
pause
exit /b 0

:dirty
echo [同步暂停] 本机有未提交改动，为避免覆盖，这次没有拉取。
echo 请先提交或还原这些改动，再重新双击 sync.bat。
echo 查看改动：git status
goto :fail

:noupstream
echo [同步暂停] 当前分支还没有跟踪云端分支。
echo 可执行：git push -u origin HEAD
echo 或先切换到 main：git checkout main
goto :fail

:nogit
echo [同步失败] 没有找到 Git。请先安装 Git for Windows：https://git-scm.com/download/win
goto :fail

:norepo
echo [同步失败] 当前目录不是 Git 仓库。
echo 请在 %LOCAL_HINT% 中运行，或先执行：
echo     git clone %REMOTE_URL% %LOCAL_HINT%
goto :fail

:fetchfail
echo [同步失败] 无法连接云端仓库。请检查网络，以及本机是否已登录 GitHub。
goto :fail

:pullfail
echo [同步失败] 无法快进合并。本机和云端可能已经分叉。
echo 请先查看：git status
echo 以及：git log --oneline --left-right HEAD...@{u}
goto :fail

:fail
echo.
echo 按任意键关闭本窗口。
pause >nul
exit /b 1
