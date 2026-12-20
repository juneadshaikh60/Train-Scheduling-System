@echo off
set "PATH=%~dp0compiler\w64devkit\bin;%PATH%"
if not exist sqlite3.o (
    echo Compiling SQLite object...
    gcc -O2 -c sqlite3.c -o sqlite3.o
)
echo Compiling and linking server.exe...
g++ -std=c++17 -I. final_main.cpp sqlite3.o -lws2_32 -lmswsock -o server.exe
if %ERRORLEVEL% equ 0 (
    echo [OK] Build Successful: server.exe
) else (
    echo [ERROR] Build Failed!
)
