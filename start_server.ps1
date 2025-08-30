# Start a new PowerShell process with proper environment setup
$scriptBlock = {
    $ErrorActionPreference = "Stop"
    
    # Set the working directory
    Set-Location -Path $PSScriptRoot
    
    # Create virtual environment if it doesn't exist
    if (-not (Test-Path -Path ".\venv")) {
        Write-Host "Creating virtual environment..."
        python -m venv venv
    }
    
    # Activate the virtual environment
    Write-Host "Activating virtual environment..."
    .\venv\Scripts\Activate.ps1
    
    # Install requirements
    Write-Host "Installing requirements..."
    pip install -r requirements.txt
    
    # Initialize the database
    Write-Host "Initializing database..."
    python init_db.py
    
    # Start the FastAPI server
    Write-Host "Starting FastAPI server..."
    Write-Host "Server will be available at: http://localhost:8000"
    Write-Host "API documentation: http://localhost:8000/docs"
    Write-Host ""
    Write-Host "Test credentials:"
    Write-Host "Email: test@example.com"
    Write-Host "Password: password123"
    Write-Host ""
    
    python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
}

# Start a new PowerShell window with the script
Start-Process powershell -ArgumentList "-NoExit", "-Command", $scriptBlock -Verb RunAs
