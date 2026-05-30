# GroWise 💸
A modern AI-powered personal finance management platform built with Next.js.  
GroWise helps users track expenses, manage budgets, monitor savings goals, analyze spending habits, and receive smart financial guidance through an integrated AI assistant.

---

## ✨ Features

### 📊 Financial Dashboard
- Real-time overview of:
  - Total income
  - Expenses
  - Current balance
  - Savings rate
  - Budget health
- Clean and responsive UI
- Insightful visual summaries

### 💳 Transaction Management
- Add, edit, and delete transactions
- Advanced filtering and search
- Categorized income & expenses
- PDF export support
- Local persistence support

### 🏷️ Categories
- Custom income and expense categories
- Color-coded category swatches
- Better spending organization

### 🎯 Budget Planning
- Create monthly budgets
- Track budget utilization
- Visual progress indicators
- Overspending alerts

### 🏦 Savings Goals
- Set financial goals
- Track progress toward targets
- Goal completion insights

### 🔁 Recurring Transactions
- Schedule recurring payments
- Upcoming payment reminders
- Automatic recurring transaction handling

### 📈 Analytics & Insights
- Monthly spending trends
- Category-wise breakdowns
- Interactive charts and analytics

### 🤖 AI Financial Coach
- Secure AI-powered finance assistant
- Uses a protected Next.js server API route
- Powered by Mistral AI

### 🆕 What's New (Recent updates)
- **Persistent Dark Mode:** theme preference is saved across sessions (localStorage).
- **Reliable PDF Export:** export now opens a printable preview via a blob URL to avoid blank tabs/pop-up problems.
- **Smarter Agent (Finance-only):** the AI assistant handles finance-related questions and creation intents. It now asks follow-up questions when details are missing (e.g., amount, category) to complete actions like creating transactions, recurring items, savings goals, or categories.
- **Notifications:** new `Notifications` route with reminders for recurring payments due within 3 days. Includes a small unread dot on the Notifications icon and a "Clear all" control to mark notifications as seen.

### 🔐 Authentication & Cloud Persistence
- JWT Authentication
- Google OAuth login
- MongoDB cloud storage
- Password reset via EmailJS

---

# 🛠️ Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** MongoDB
- **Authentication:** JWT + Google OAuth
- **AI Integration:** Mistral AI API
- **Charts & Analytics:** Recharts
- **Email Service:** EmailJS
- **Deployment:** Vercel

---

# 📂 Project Structure

```bash
GroWise/
│
├── app/ 
    ├── api/  
├── assets/           
├── components/  
    ├── agent/ 
    ├── auth/ 
    ├── categories/ 
    ├── dashboard/ 
    ├── insights/ 
    ├── landing/ 
    ├── layout/ 
    ├── management/ 
    ├── transactions/ 
    ├── ui/ 
├── constants/                               
├── hooks/                              
├── lib/                 
├── public/      
```

---

# 🚀 Getting Started

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/growise.git
cd growise
```

---

## 2️⃣ Install Dependencies

```bash
npm install
```

---

## 3️⃣ Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
# AI
MISTRAL_API_KEY=your_mistral_api_key

# Database
MONGODB_URI=your_mongodb_connection_string

# Authentication
JWT_SECRET=your_jwt_secret
APP_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# EmailJS
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_USER_ID=your_user_id
EMAILJS_ACCESS_TOKEN=your_access_token
```

> If `MISTRAL_API_KEY` is not configured, GroWise automatically falls back to local AI guidance so the application still works.

---

## 4️⃣ Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

# 🔑 Google OAuth Setup

Add the following redirect URI in your Google Cloud Console:

```text
http://localhost:3000/api/auth/google/callback
```

For production:

```text
https://your-project.vercel.app/api/auth/google/callback
```

---

# 📧 EmailJS Template Parameters

Your EmailJS template should support:

```text
to_email
otp
app_name
```

---

# ☁️ Deploying to Vercel

## Install Vercel CLI

```bash
npm install -g vercel
```

## Deploy

```bash
npx vercel --prod
```

Before deploying, make sure all environment variables are added in:

```text
Vercel Dashboard → Project Settings → Environment Variables
```

---

# 🧠 AI Assistant

GroWise includes an intelligent AI finance assistant capable of:

- Expense analysis
- Budget suggestions
- Savings recommendations
- Financial guidance
- Spending habit insights

The AI runs through a secure backend route so API keys remain protected.

---

# 🔒 Security Features

- Secure JWT authentication
- Protected API routes
- Server-side AI integration
- OAuth authentication support
- Environment variable protection

---

# 📈 Future Improvements

- Investment tracking
- Bank account integrations
- Mobile app support
- AI-generated financial reports
- Voice-enabled finance assistant

---

# 💙 Acknowledgements

- Next.js
- MongoDB
- Tailwind CSS
- Mistral AI
- EmailJS
- Vercel

---

# ⭐ Support

If you like this project, consider giving it a star on GitHub ⭐