# 📝 Daily Journal — Cloud-Based Personal Journal App

Daily Journal is a modern, cloud-powered journaling application built using **React + Firebase**.  
It allows users to securely create, edit, store, and manage their personal journal entries from anywhere.

## 🚀 Features

- 📄 **Create & Edit Journal Entries**  
  Users can write, update, and delete their daily notes with a clean and simple interface.

- ⭐ **Favorites**  
  Mark important journal entries as favorites for quick access.

- ☁️ **Cloud Storage (Firebase)**  
  All data is stored securely in Firebase Firestore & Storage.

- 🔐 **User Authentication**  
  Login / Register system using Firebase Auth with email & password.

- 📊 **Dashboard**  
  View recent entries, statistics, and quick shortcuts.

- 💾 **Auto Save**  
  Entries are automatically saved to the cloud.

- 🎨 **Modern UI (React + Vite)**  
  Fast, responsive, and smooth user experience.

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|----------|
| **React** | Frontend UI |
| **Vite** | Build tool & fast dev server |
| **Firebase Auth** | User login & registration |
| **Firestore Database** | Storing journal entries |
| **Firebase Storage** | Uploading images / files |
| **React Router** | SPA Navigation |



---

## 🔧 Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/Dharsh110/Daily_Jorunal.git
cd Daily_Jorunal
2️⃣ Install dependencies
npm install

3️⃣ Set up Firebase

Create a file:

.env.local


Add your Firebase config:

VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_id
VITE_FIREBASE_APP_ID=your_app_id

4️⃣ Start development server
npm run dev

📦 Build for Production
npm run build

🛡️ Security & Privacy
All journal entries are private to the user.
Firebase authentication ensures secure access.
Firestore rules restrict unauthorized read/write access.


