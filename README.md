# INBOXMATE – AI-Powered Personal Communication Agent

INBOXMATE is an AI-powered personal communication assistant designed to simplify email management, prioritize important messages, and assist users in generating and managing email replies.

## 🚀 Key Features

- **Smart Inbox:** Fetches real emails from Gmail.
- **AI Email Analysis:** Uses Google Gemini to summarize emails and identify their priority.
- **Priority Classification:** Categorizes emails as Urgent, Important, or Normal.
- **AI Reply Generation:** Generates contextual email reply drafts.
- **Human Approval Workflow:** Allows users to approve or reject AI-generated replies.
- **Gmail Integration:** Sends approved replies through Gmail.
- **Sent Replies:** Displays successfully sent replies.
- **Search & Filtering:** Helps users find and filter emails.
- **Approval History:** Maintains a record of approval decisions.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| AI Engine | Google Gemini |
| Email Integration | Gmail API, OAuth 2.0 |
| Database | SQLite |
| HTTP Client | Axios |

## 🏗️ System Architecture

1. Gmail API retrieves incoming emails.
2. FastAPI processes email data.
3. Google Gemini analyzes emails and generates reply drafts.
4. Users review and approve or reject generated replies.
5. Approved replies are sent using the Gmail API.
6. SQLite stores approval records and sent reply history.

## ⚙️ Project Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mohanaprasad28/INBOXMATE.git
cd INBOXMATE
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required Gemini API credentials and Gmail OAuth credentials locally.

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## 🔐 Security

- API keys and OAuth credentials must remain private.
- Local environment files and Gmail tokens are excluded from Git.
- Gmail access uses OAuth 2.0 authentication.
- Human approval is required before sending AI-generated replies.

## 🎯 Project Goal

To build an intelligent communication assistant that reduces email management effort while maintaining user control over outgoing communication.

## 👨‍💻 Developer

**Mohanaprasad V**

GitHub: https://github.com/Mohanaprasad28

---

*INBOXMATE – Smarter Email Management with AI.*

---

## 📸 Project Screenshots

### Smart Inbox
AI-powered email classification with priority filtering.

![Smart Inbox](screenshots/smart-inbox.png)

### Sent Replies
View successfully sent Gmail replies.

![Sent Replies](screenshots/sent-replies.png)

### Approval Management
Review and manage AI-generated email replies.

![Approvals](screenshots/approvals.png)