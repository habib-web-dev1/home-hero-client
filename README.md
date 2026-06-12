<div align="center">

# 🏠 HomeHero — Client

### _Your trusted platform for home services, beautifully built._

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-hero--home--service.web.app-4F46E5?style=for-the-badge)](https://hero-home-service.web.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Hosted-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

</div>

---

## ✨ About HomeHero

**HomeHero** is a full-featured home services marketplace where customers can discover, book, and review professional services — from cleaning and plumbing to electrical work. Service providers can list and manage their offerings, while admins oversee the entire platform through a role-based dashboard.

---

## 🚀 Live Website

🔗 **[https://hero-home-service.web.app/](https://hero-home-service.web.app/)**

---

## 📦 Features

### 👤 Authentication

- Email/password registration and login via **Firebase Auth**
- Role-based access: `user`, `provider`, `admin`
- Persistent auth state with MongoDB role sync

### 🏡 Home Page

- Hero banner with call-to-action
- Featured & Popular Services sections
- Service Categories showcase
- Statistics, Testimonials, FAQ, Newsletter, and more

### 🔍 Services

- Browse all services with **search**, **category filter**, and **price range** filter
- Paginated results
- Detailed service pages with reviews and ratings
- One-click booking via modal

### 📊 Role-Based Dashboard

| Role         | Access                            |
| ------------ | --------------------------------- |
| **User**     | My Bookings, Profile              |
| **Provider** | Add Service, My Services, Profile |
| **Admin**    | Manage Users, All Stats, Profile  |

### 💬 Additional Pages

- **About** — Team and mission
- **Blog** — Articles and tips
- **Contact** — Reach out form
- **404 Error Page** — Friendly not-found screen

---

## 🛠️ Tech Stack

| Category      | Technology                                       |
| ------------- | ------------------------------------------------ |
| Framework     | React 19                                         |
| Build Tool    | Vite 7                                           |
| Styling       | Tailwind CSS 4 + DaisyUI 5                       |
| Routing       | React Router 7                                   |
| Auth          | Firebase 12                                      |
| Data Fetching | TanStack Query 5 + Axios                         |
| Animations    | Framer Motion 12                                 |
| UI Components | React Icons, Swiper, SweetAlert2, React Toastify |
| Hosting       | Firebase Hosting                                 |

---

## 🗂️ Project Structure

```
src/
├── assets/           # Static assets
├── components/
│   ├── home/         # All homepage section components
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── Layout.jsx
│   ├── DashboardLayout.jsx
│   ├── ServiceCard.jsx
│   ├── BookingModal.jsx
│   └── ...
├── config/
│   └── api.js        # Centralized API endpoint config
├── context/
│   ├── AuthContext.js
│   ├── AuthProvider.jsx
│   └── useAuth.js
├── firebase/
│   └── firebaseConfig.js
├── pages/            # All page components
├── route/
│   └── Router.jsx    # App router with protected routes
├── routes/
│   ├── PrivateRoute.jsx
│   ├── ProviderRoute.jsx
│   └── AdminRoute.jsx
└── styles/
    └── globals.css
```

---

## ⚡ Getting Started

### Prerequisites

- Node.js ≥ 18
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/habib-web-dev1/home-hero-client.git
cd home-hero-client

# Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file in the root with your Firebase credentials:

```env
VITE_apiKey=your_firebase_api_key
VITE_authDomain=your_project.firebaseapp.com
VITE_projectId=your_project_id
VITE_storageBucket=your_project.appspot.com
VITE_messagingSenderId=your_sender_id
VITE_appId=your_app_id
VITE_API_URL=http://localhost:5000
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

---

## 🔗 Related Repositories

- 🖥️ **Backend / API:** [home-hero-server](https://github.com/habib-web-dev1/home-hero-server)

---

## 📄 License

This project is for portfolio, resume and demonstration purposes.

---

<div align="center">
  Built with ❤️ by <a href="https://github.com/habib-web-dev1">habib-web-dev1</a>
</div>
