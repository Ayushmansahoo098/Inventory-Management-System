<div align="center">

# 📦 Inventory Management
**The High-End, Enterprise-Grade Inventory Management System**

[![Code Quality](https://img.shields.io/badge/Code_Quality-Exceptional-blue?style=for-the-badge&logo=eslint)](https://github.com/)
[![React Version](https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node Version](https://img.shields.io/badge/Node-Express_5.1-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

</div>

---

## 🌟 Overview

**Nexus Inventory** is a beautifully crafted, full-stack inventory management solution designed to replace clunky spreadsheets with an intuitive, dynamic, and crystal-clear interface. Engineered for modern businesses, it brings together a robust Express backend with a lightning-fast React Vite client.

With a meticulously polished **Blue & White Light Theme**, the interface focuses on readability, glassmorphism aesthetics, and instant user feedback, ensuring managing your stock is an absolute breeze.

## ✨ Features at a Glance

### 🖥️ Client-Side Experience
- **Sleek Blue & White UI:** A modern, high-contrast, premium interface with soft drop shadows and intuitive components. 
- **Roles & Permissions:** Role-based access control (RBAC) securely separates Admins, Managers, and Staff workflows.
- **Real-Time Dashboards:** Dynamic statistical dashboards showcasing stock levels, recent alerts, and supply chains.
- **Instant Hot-Reloading:** Supercharged by Vite for instantaneous feedback and smooth transitions.

### ⚙️ Server-Side Powerhouse
- **Bulletproof Auth:** Secure JWT-based authentication system backed by bcrypt security.
- **Action Auditing:** Comprehensive `AuditLog` models that track every transaction and change, keeping your supply chain completely transparent.
- **RESTful Architecture:** Crystal clear API routes mapping Categories, Products, Suppliers, and Stock Movements.
- **Seeding Engine:** Built-in intelligent data seeding so you can instantly bootstrap a demo environment within seconds!

## 🚀 Quick Start

Get your inventory up and running in under two minutes.

### 1. Requirements
* **Node.js** (v18 or higher recommended)
* **MongoDB** (Local instance or Atlas URL)

### 2. Configure Environments
You will need `.env` files in both the `client` and `server` directories.

**In `/server/.env`:**
```env
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@cluster/
JWT_SECRET=your_super_secret_string
CLIENT_URL=http://localhost:5173
```

**In `/client/.env`:**
```env
VITE_API_URL=http://localhost:5001/api
```

### 3. Install & Ignite 

Run the following scripts from the **project root directory** to handle both client and server effortlessly.

```bash
# 1. Install all dependencies recursively
npm install --prefix server
npm install --prefix client

# 2. Seed your database with beautiful demo data!
npm run seed

# 3. Boot up the development servers
npm run dev:server
npm run dev:client
```

> **Note:** The client will normally run on `http://localhost:5173` and automatically hook into the server running on port `5001`.

## 📁 Architecture 

We maintain a strict separation of concerns, giving you the best of both worlds.

```text
📦 Inventory-Management-System
 ┣ 📂 client/           # The React + Vite Frontend App
 ┃ ┣ 📂 src/
 ┃ ┃ ┣ 📂 api/          # Axios interceptors & HTTP clients
 ┃ ┃ ┣ 📂 components/   # Reusable UI architecture
 ┃ ┃ ┣ 📂 context/      # React DOM state management
 ┃ ┃ ┣ 📂 pages/        # Route views & dashboards
 ┃ ┃ ┗ 📂 styles/       # The beautiful CSS engine
 ┃ ┗ 📄 vite.config.js  
 ┣ 📂 server/           # The Node + Express API
 ┃ ┣ 📂 src/
 ┃ ┃ ┣ 📂 config/       # MongoDB connections
 ┃ ┃ ┣ 📂 controllers/  # Core business logic
 ┃ ┃ ┣ 📂 middleware/   # Express handlers (Auth, Error)
 ┃ ┃ ┣ 📂 models/       # Mongoose schemas
 ┃ ┃ ┣ 📂 routes/       # API specifications
 ┃ ┃ ┗ 📂 seed/         # Dummy data generation
 ┃ ┗ 📄 package.json    
 ┗ 📄 package.json      # Project root scripts
```

## 🔒 Default Credentials

If you utilized the `npm run seed` command, you can dive straight in using any of the following profiles:

| Role | Email | Password |
| :--- | :--- | :--- |
| 👑 Admin | `admin@inventory.local` | `Admin123!` |
| 👔 Manager| `manager@inventory.local` | `Manager123!` |
| 👥 Staff | `staff@inventory.local` | `Staff123!` |

## 🎨 Design Philosophy

This project actively moved away from aggressive dark-modes to establish a **Clean, Enterprise-Level Light Theme**. It relies heavily on standard DOM element native speed, CSS Glassmorphism constraints, and carefully curated soft borders using `var(--line)` and `rgba` variants. 

---
<div align="center">
  <i>Crafted with passion for organized data. 🥂</i>
</div>
