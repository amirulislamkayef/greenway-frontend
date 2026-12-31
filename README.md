# ♻️ greenWay – Smart Waste Collection & Recycling Platform

**Building a Cleaner Tomorrow, One Collection at a Time.**

greenWay is a smart waste collection and recycling management platform designed to make waste disposal easier, more organized, and environmentally friendly. It connects customers with waste collection operators and provides an efficient system for managing waste collection requests, payments, recycling operations, and environmental activities.

The platform offers three dedicated dashboards for Admin, Operator, and Customer, ensuring smooth coordination throughout the entire waste collection and recycling process.

---

## 🌿 Project Overview

Traditional waste collection systems often lack proper scheduling, tracking, transparency, and recycling management.

greenWay solves these problems by providing a centralized digital platform where:

- Customers can request waste collection services.
- Operators can manage assigned collection requests.
- Admins can manage users, operators, categories, and collection activities.
- Customers can track collection progress and make online payments.
- Operators can record collected waste and recycling information.
- An AI-powered assistant provides waste management and recycling guidance.

---

## ✨ Key Features

### 🔐 Authentication & Authorization

- Secure user registration and login.
- Email and password authentication.
- Google authentication.
- JWT-based authentication.
- Role-based access control.
- Three user roles: Admin, Operator, and Customer.
- Protected routes and APIs.

### 👤 Customer Features

- Personalized customer dashboard.
- Browse available waste categories.
- Submit waste collection requests.
- Select multiple waste categories.
- Enter estimated waste quantities.
- Schedule preferred pickup dates and times.
- Track collection request status.
- View assigned operator information.
- View estimated and final collection fees.
- Make online payments.
- View payment history.
- View recycling summaries.
- Manage personal profile.

### 🚛 Operator Features

- Dedicated operator dashboard.
- View assigned collection requests.
- Manage pickup schedules.
- Confirm collection dates and time slots.
- Record actual collected waste quantities.
- Upload collection proof images.
- Calculate final collection fees automatically.
- Manage waste sorting and recycling records.
- Record recyclable and non-recyclable quantities.
- Update collection progress.

### 🛠️ Admin Features

- Comprehensive admin dashboard.
- Manage customers and operators.
- Create and manage operator accounts.
- Manage waste categories.
- Set waste collection prices per kilogram.
- Manage service areas.
- Approve or reject collection requests.
- Assign and reassign operators.
- Monitor collection activities.
- Monitor payments and revenue.
- View recycling statistics.
- Access platform analytics.

### 💳 Payment Management

- Online payment integration.
- Secure payment verification.
- Payment transaction records.
- Payment status tracking.
- Payment history.
- Failed payment handling.

### 🤖 AI-Powered Waste Management Assistant

- AI-powered recycling guidance.
- Waste category suggestions.
- Information about recyclable materials.
- Plastic, paper, glass, and metal recycling guidance.
- Waste reduction recommendations.
- Collection process assistance.

### 📊 Advanced Analytics

- Total customers and operators.
- Collection request statistics.
- Monthly collection trends.
- Revenue statistics.
- Waste category distribution.
- Total collected waste.
- Recyclable vs. non-recyclable waste.
- Operator performance statistics.

### 🔔 Notification System

- Collection request notifications.
- Request approval and rejection notifications.
- Operator assignment notifications.
- Pickup scheduling notifications.
- Collection completion notifications.
- Payment notifications.
- Recycling status notifications.

---

## 🛠️ Technology Stack

### Frontend

- Next.js
- React.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Framer Motion
- Recharts

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Better Auth
- JSON Web Token (JWT)

### Authentication & Security

- Better Auth
- JWT Verification
- Role-Based Access Control
- Protected API Routes

### Payment & AI

- Stripe / SSLCommerz
- Google Gemini API

### Image Hosting

- Cloudinary

### Development Tools

- Git
- GitHub
- Visual Studio Code
- Postman
- Vercel

---

## 👥 User Roles

| Role     | Responsibilities                                                              |
| -------- | ----------------------------------------------------------------------------- |
| Customer | Request waste collection, track requests, and make payments.                  |
| Operator | Manage assigned pickups, collect waste, and record recycling information.     |
| Admin    | Manage the platform, users, operators, categories, and collection activities. |

---

## 🔄 Waste Collection Workflow

The platform follows a structured waste collection and recycling process.

1. **Customer Request:** Customer selects waste categories, enters estimated quantities, and submits a collection request.
2. **Admin Approval:** Admin reviews the request, approves it, and assigns an Operator.
3. **Pickup Scheduling:** Operator confirms the pickup date and time.
4. **Waste Collection:** Operator collects waste and records actual quantities.
5. **Fee Calculation:** The system calculates the final collection fee based on actual collected weight.
6. **Online Payment:** Customer completes the payment through the integrated payment gateway.
7. **Waste Recycling:** Operator records recyclable and non-recyclable waste quantities.
8. **Completion:** Operator completes the request after processing the recycling information.

---

## 📁 Project Structure

```text
greenWay/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── modules/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

*Note: The structure may vary depending on the final implementation.*

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS version)
- npm
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd greenWay
```

### 2. Setup Backend

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the server directory.

Configure the required environment variables:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string
DB_NAME=greenway

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

JWT_SECRET=your_jwt_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CLIENT_URL=http://localhost:3000
```

Install and configure only the environment variables required by your selected integrations.

Start the backend development server:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the client directory.

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Add any additional public configuration required by the authentication provider.

Start the frontend development server:

```bash
npm run dev
```

### 4. Open the Application

Visit:

```text
http://localhost:3000
```

Backend API:

```text
http://localhost:5000
```

---

## 🔒 Security Features

- Secure authentication.
- JWT verification.
- Role-based authorization.
- Protected backend APIs.
- Server-side input validation.
- Secure password handling.
- Environment-based secret management.
- Payment verification on the backend.
- Resource ownership validation.
- Prevention of unauthorized access.

---

## 📈 Future Improvements

- Real-time collection tracking.
- GPS-based operator tracking.
- Mobile application.
- Advanced waste image classification.
- Smart route optimization.
- Environmental impact calculator.
- Recycling reward and loyalty system.
- Community recycling campaigns.

---

## 🌍 Project Goal

The primary goal of greenWay is to promote sustainable waste management through technology.

By connecting customers, collection operators, and administrators in one platform, greenWay aims to:

- Reduce improper waste disposal.
- Encourage recycling and reuse.
- Improve waste collection efficiency.
- Promote environmental awareness.
- Build cleaner and greener communities.

---

## 👨‍💻 Developer

**Developed by:** Amirul Islam

**Project Name:** greenWay

**Project Type:** Smart Waste Collection & Recycling Platform

**Department:** Software Engineering

**University:** Daffodil International University

---

## 🔗 Project Links

- **Live Website:** Coming Soon
- **Frontend Repository:** Coming Soon
- **Backend Repository:** Coming Soon

---

## 📄 License

This project was developed for educational purposes as part of an academic software development assignment.

---

\<p align="center">   \<strong>♻️ greenWay – Together for a Cleaner and Greener Tomorrow!\</strong> \</p>
