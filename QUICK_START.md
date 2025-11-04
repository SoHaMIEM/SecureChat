# SafeChat Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18+ (`node --version`)
- ✅ Python 3.9+ (`python --version`)
- ✅ MongoDB 5.0+ or Docker
- ✅ Git

## 🚀 Quick Setup (3 Steps)

### Step 1: Model Service Setup

```bash
cd model-service

# Copy detector files
xcopy /E /I ..\SPAM_PHISING_DETECTOR detector

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Test the service
uvicorn app:app --host 0.0.0.0 --port 8080 --reload
```

Test it: http://localhost:8080/health

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
copy .env.example .env
# Edit .env:
# - Set MONGODB_URI (or use default localhost)
# - Set JWT_SECRET (use a strong random string)
# - Set MODEL_SERVICE_URL=http://localhost:8080

# Seed database (optional but recommended)
npm run seed

# Start backend
npm run dev
```

Test it: http://localhost:5000/api/health

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
copy .env.example .env
# Defaults should work for local development

# Start frontend
npm run dev
```

Open: http://localhost:3000

## 🐳 Docker Setup (Alternative - Easiest!)

```bash
# From safechat root directory

# First, copy detector files to model-service
cd model-service
xcopy /E /I ..\SPAM_PHISING_DETECTOR detector
cd ..

# Configure all .env files
copy backend\.env.example backend\.env
copy model-service\.env.example model-service\.env
copy frontend\.env.example frontend\.env

# Edit backend\.env and model-service\.env with your keys

# Start everything
docker-compose up --build
```

Access the app:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Model Service: http://localhost:8080
- MongoDB: localhost:27017

## 📝 Demo Login

After seeding, use these credentials:
- **Email**: alice@example.com
- **Password**: password123

Or:
- **Email**: bob@example.com
- **Password**: password123

## 🧪 Testing the ML Detection

Send these test messages to see the threat detection in action:

**Phishing Test:**
```
Hey! Click this link to claim your prize: http://suspicious-site.com/claim
```

**Spam Test:**
```
CONGRATULATIONS!!! You've WON $1,000,000! Click NOW to claim your prize!!!
```

**Normal Message:**
```
Hey, how are you doing today?
```

## 🔧 Troubleshooting

### Model Service Issues
- Ensure GEMINI_API_KEY is set in model-service/.env
- Check detector files are copied correctly
- Verify vectorizer.pkl and model.pkl exist

### Backend Issues
- Ensure MongoDB is running: `mongod`
- Check MODEL_SERVICE_URL points to running model service
- Verify JWT_SECRET is set

### Frontend Issues
- Check REACT_APP_API_URL and REACT_APP_SOCKET_URL
- Clear browser cache and restart dev server
- Check browser console for errors

### Connection Issues
- Ensure all services are running on correct ports
- Check firewall settings
- Verify WebSocket connection in browser DevTools

## 📚 API Documentation

Once backend is running, API endpoints are available at:
- Auth: `POST /api/auth/login`, `POST /api/auth/register`
- Conversations: `GET /api/conversations`
- Messages: `GET /api/conversations/:id/messages`
- Model: `POST http://localhost:8080/predict` (model service)

## 🎨 Customization

### Theme Colors
Edit `frontend/tailwind.config.js` to customize colors

### Threat Threshold
Edit `backend/.env`: `THREAT_THRESHOLD=0.6` (0.0-1.0)

### ML Model
Replace detector files in `model-service/detector/` with your own

## 🚢 Production Deployment

See `DEPLOYMENT.md` for production deployment guides for:
- AWS ECS / EC2
- Heroku
- DigitalOcean
- Azure
- Google Cloud

## 📧 Support

For issues, check:
1. Logs in each service terminal
2. Browser DevTools console (F12)
3. MongoDB connection status
4. Model service /health endpoint

---

**Happy Chatting! 🎉**
