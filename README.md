# 💸 GroWise

<div align="center">

**An AI-powered personal finance management platform built with Next.js 15, MongoDB, and Mistral AI.**

Track expenses, manage budgets, monitor savings goals, analyze spending habits, and receive personalized financial guidance through an intelligent AI assistant.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38BDF8?logo=tailwindcss)
![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Android-blue)

</div>

---

## ✨ Features

### 📊 Financial Dashboard

- Real-time financial overview
- Current Balance
- Total Income
- Total Expenses
- Savings Rate
- Budget Health
- Interactive charts
- Responsive dashboard
- Light & Dark mode

---

### 💳 Transaction Management

- Add, edit, and delete transactions
- Advanced filtering & search
- Income and expense tracking
- Category-wise organization
- PDF report export
- Local data persistence

---

### 🏷️ Categories

- Custom income categories
- Custom expense categories
- Color-coded category management
- Easy organization of transactions

---

### 🎯 Budget Planning

- Create monthly budgets
- Track budget utilization
- Budget progress indicators
- Overspending alerts
- Budget health monitoring

---

### 🏦 Savings Goals

- Create savings goals
- Monitor progress
- Completion insights
- Goal tracking dashboard

---

### 🔁 Recurring Transactions

- Schedule recurring income & expenses
- Automatic recurring transaction generation
- Upcoming payment reminders
- Notification support

---

### 📈 Analytics & Insights

- Monthly spending trends
- Category-wise expense breakdown
- Interactive visualizations
- Financial insights
- Spending habit analysis

---

### 🤖 AI Financial Assistant

Powered by **Mistral AI** through secure server-side API routes.

The AI assistant can help users with:

- Expense analysis
- Budget recommendations
- Savings suggestions
- Financial planning
- Spending insights
- Financial education

It can also intelligently assist in creating:

- Transactions
- Categories
- Savings Goals
- Recurring Transactions

The assistant asks follow-up questions whenever additional information is required.

---

### 🔔 Notifications

- Upcoming recurring payment reminders
- Due within 3 days alerts
- Unread notification indicator
- Clear all notifications

---

### 🌙 User Experience

- Persistent Dark Mode
- Theme stored using Local Storage
- Responsive UI
- Modern Tailwind design
- Reliable PDF export
- Smooth user experience

---

### 🔐 Authentication & Security

- JWT Authentication
- Google OAuth Login
- MongoDB Cloud Storage
- Password Reset via EmailJS
- Protected API Routes
- Secure Server-side AI Integration

---

## 📱 Android Application

GroWise is also available as an **Android application**.

Install the APK directly on your Android device and enjoy the same finance management experience as the web version.

### Features Available

- User Authentication
- Dashboard
- Transaction Management
- Budget Planning
- Savings Goals
- Analytics
- Notifications
- AI Financial Assistant

### Installation

1. Download the latest APK from the **Releases** section.
2. Transfer it to your Android device (if downloaded on a computer).
3. Allow installation from unknown sources if prompted.
4. Install and start using GroWise.

---

# 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| Frontend | Next.js 15, React, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | MongoDB |
| Authentication | JWT, Google OAuth |
| AI | Mistral AI |
| Charts | Recharts |
| Email | EmailJS |
| Deployment | Vercel |

---

# 📂 Project Structure

```text
GroWise/
│
├── app/
│   ├── api/
│
├── assets/
│
├── components/
│   ├── agent/
│   ├── auth/
│   ├── categories/
│   ├── dashboard/
│   ├── insights/
│   ├── landing/
│   ├── layout/
│   ├── management/
│   ├── transactions/
│   └── ui/
│
├── constants/
├── hooks/
├── lib/
├── public/
└── ...
```

---

# 🚀 Getting Started

## 1. Clone the Repository

```bash
git clone https://github.com/Trailblazer-04/GroWise.git

cd GroWise
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
# AI
MISTRAL_API_KEY=your_mistral_api_key

# MongoDB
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

> **Note:** If `MISTRAL_API_KEY` is not configured, GroWise automatically falls back to local AI guidance, ensuring the application continues to function.

---

## 4. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:3000
```

---

# 🔑 Google OAuth Setup

### Development

```
http://localhost:3000/api/auth/google/callback
```

### Production

```
https://your-project.vercel.app/api/auth/google/callback
```

---

# 📧 EmailJS Template Parameters

Configure your EmailJS template with the following variables:

```
to_email
otp
app_name
```

---

# 📦 Android APK

The latest Android APK is available in the **GitHub Releases** section.

Download and install it on any Android device to use GroWise without building the project from source.

---

# ☁️ Deployment

## Install Vercel CLI

```bash
npm install -g vercel
```

## Deploy

```bash
npx vercel --prod
```

Before deployment, configure all environment variables in:

```
Vercel Dashboard
→ Project Settings
→ Environment Variables
```

---

# 🧠 AI Assistant

GroWise includes an intelligent AI-powered finance assistant capable of:

- Expense analysis
- Budget planning
- Savings recommendations
- Spending insights
- Financial guidance
- Smart follow-up questions
- Finance-focused conversations

The assistant operates through secure server-side API routes, ensuring API keys remain protected.

---

# 🔒 Security Features

- JWT Authentication
- Google OAuth Authentication
- Protected API Routes
- Secure Server-side AI Calls
- MongoDB Cloud Storage
- Environment Variable Protection
- Password Reset via EmailJS

---

# 📈 Future Improvements

- Investment Portfolio Tracking
- Bank Account Integration
- AI-generated Financial Reports
- Voice-enabled AI Assistant
- Mobile Application Enhancements
- Multi-currency Support

---

# ⭐ Support

If you found GroWise helpful, consider giving the repository a **⭐ Star**.

Your support helps the project reach more developers and motivates future improvements.
