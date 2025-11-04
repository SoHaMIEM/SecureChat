# Setup script for model-service

## Step 1: Copy the SPAM_PHISING_DETECTOR folder

Copy all files from `../SPAM_PHISING_DETECTOR/` to `./detector/`:

```bash
# On Windows (Command Prompt)
xcopy /E /I ..\SPAM_PHISING_DETECTOR detector

# Or PowerShell
Copy-Item -Path ..\SPAM_PHISING_DETECTOR\* -Destination .\detector\ -Recurse

# On Linux/Mac
cp -r ../SPAM_PHISING_DETECTOR/* ./detector/
```

## Step 2: Ensure required files are present

The detector folder should contain:
- message_safety_checker.py
- spam_detector_model.py
- phising_url_detector_new.py
- phising_url_detector_chain_new.py (or phising_url_detector_chain.py)
- model.pkl
- vectorizer.pkl
- Any other dependencies

## Step 3: Install dependencies

```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Step 4: Configure environment

```bash
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

## Step 5: Test the service

```bash
uvicorn app:app --host 0.0.0.0 --port 8080 --reload
```

Test with curl:
```bash
curl -X POST http://localhost:8080/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "Congratulations! You won $1000. Click here: http://phishing.com"}'
```

## Folder Structure After Setup

```
model-service/
├── app.py
├── requirements.txt
├── Dockerfile
├── .env.example
├── .env
├── SETUP.md
└── detector/              # ← Copied from SPAM_PHISING_DETECTOR
    ├── message_safety_checker.py
    ├── spam_detector_model.py
    ├── phising_url_detector_new.py
    ├── phising_url_detector_chain_new.py
    ├── model.pkl
    ├── vectorizer.pkl
    └── ...
```
