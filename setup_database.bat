@echo off
echo Creating Tenant Loyalty System Database...
echo.

REM Try different Python commands
python simple_create_db.py
if %ERRORLEVEL% neq 0 (
    echo Trying python3...
    python3 simple_create_db.py
    if %ERRORLEVEL% neq 0 (
        echo Trying py...
        py simple_create_db.py
        if %ERRORLEVEL% neq 0 (
            echo.
            echo Failed to run Python script
            echo Please ensure Python is installed
            pause
            exit /b 1
        )
    )
)

echo.
echo Database setup completed!
pause