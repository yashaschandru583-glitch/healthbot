# HealthBot AI – Smart Health Information Assistant (Python Flask Version)

A beginner-friendly AI health & wellness web application built with **HTML, CSS, JavaScript, Python Flask, and the Google Gemini API**.

## Folder Structure

```text
flask_project/
├── app.py
├── requirements.txt
├── .env.example
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── script.js
```

## How to Run in VS Code on Windows

1. **Open the folder in VS Code**: Launch VS Code, click **File -> Open Folder**, and select `flask_project`.
2. **Open the VS Code Terminal**: Press ``Ctrl + ` `` (or **Terminal -> New Terminal**).
3. **Create a Python virtual environment**:
   ```powershell
   python -m venv venv
   ```
4. **Activate the virtual environment**:
   ```powershell
   venv\Scripts\activate
   ```
   *(If PowerShell blocks scripts, run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once.)*
5. **Install dependencies**:
   ```powershell
   pip install -r requirements.txt
   ```
6. **Configure your Gemini API key**:
   - Copy `.env.example` to a new file named `.env`.
   - Replace `your_gemini_api_key_here` with your real key from Google AI Studio.
7. **Start the Flask server**:
   ```powershell
   python app.py
   ```
8. **Open in browser**: Visit `http://127.0.0.1:5000`.
