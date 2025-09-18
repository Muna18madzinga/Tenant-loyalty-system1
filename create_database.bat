@echo off
echo Creating Tenant Loyalty System Database...
echo.

REM Try different Python commands
python create_db.py
if %ERRORLEVEL% neq 0 (
    echo Trying python3...
    python3 create_db.py
    if %ERRORLEVEL% neq 0 (
        echo Trying py...
        py create_db.py
        if %ERRORLEVEL% neq 0 (
            echo.
            echo ❌ Failed to run Python script
            echo Please ensure Python is installed and accessible
            echo Try running manually: python create_db.py
            pause
            exit /b 1
        )
    )
)

echo.
echo ✅ Database creation completed!
pause