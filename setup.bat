@echo off
echo ========================================
echo SafeChat Setup Script for Windows
echo ========================================
echo.

REM Check if we're in the safechat directory
if not exist "README.md" (
    echo Error: Please run this script from the safechat root directory
    pause
    exit /b 1
)

echo [1/5] Setting up Model Service...
cd model-service

REM Copy detector files
if not exist "detector" (
    echo Copying detector files...
    xcopy /E /I /Y ..\SPAM_PHISING_DETECTOR detector
    if errorlevel 1 (
        echo Warning: Could not copy detector files. Please copy manually.
        echo Copy from: SPAM_PHISING_DETECTOR
        echo To: model-service\detector
    )
)

REM Setup Python environment
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

echo Installing Python dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt
call venv\Scripts\deactivate.bat

REM Create .env if not exists
if not exist ".env" (
    copy .env.example .env
    echo Created .env file - Please edit and add GEMINI_API_KEY
)

cd ..

echo.
echo [2/5] Setting up Backend...
cd backend

REM Install Node dependencies
echo Installing Node dependencies...
call npm install

REM Create .env if not exists
if not exist ".env" (
    copy .env.example .env
    echo Created .env file - Please edit and configure MongoDB and JWT_SECRET
)

cd ..

echo.
echo [3/5] Setting up Frontend...
cd frontend

REM Install Node dependencies
echo Installing Node dependencies...
call npm install

REM Create .env if not exists
if not exist ".env" (
    copy .env.example .env
    echo Created .env file
)

cd ..

echo.
echo [4/5] Checking MongoDB...
echo Please ensure MongoDB is running on localhost:27017
echo If not, start it with: mongod
echo.
pause

echo.
echo [5/5] Seeding database (optional)...
echo Do you want to seed the database with sample data? (Y/N)
set /p SEED_CHOICE=
if /i "%SEED_CHOICE%"=="Y" (
    cd backend
    call npm run seed
    cd ..
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the application:
echo.
echo 1. Start Model Service:
echo    cd model-service
echo    venv\Scripts\activate
echo    uvicorn app:app --host 0.0.0.0 --port 8080 --reload
echo.
echo 2. Start Backend (new terminal):
echo    cd backend
echo    npm run dev
echo.
echo 3. Start Frontend (new terminal):
echo    cd frontend
echo    npm run dev
echo.
echo Or use Docker:
echo    docker-compose up --build
echo.
echo Demo login: alice@example.com / password123
echo.
pause
