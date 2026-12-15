@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
call "%~dp0启动本地修改版.cmd" --original %1
exit /b %errorlevel%
