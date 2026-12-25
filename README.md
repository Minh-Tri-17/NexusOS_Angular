# 🚀 NexusOS_Angular Setup Guide

This guide will help you set up and run the **NexusOS_Angular** project on your local machine.

> This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version **22.1.2**.

---

## 📦 Requirements

Before starting, make sure you have installed:

- 🟩 Node.js (v22+ recommended; `Dockerfile` uses `node:22-alpine`)

- 📦 npm (`11.16.0` per `package.json`)

- 🅰️ Angular CLI (`22.1.2`)

- 💻 Visual Studio Code (recommended)

- 🔗 **NexusOS_Net API** running at `http://localhost:2026`

---

## 📥 Installation

Install the project dependencies from the root folder:

```bash
npm install --legacy-peer-deps
```

> _(The `--legacy-peer-deps` flag matches the setup used in `Dockerfile` to avoid peer dependency conflicts.)_

---

## 🔧 Environment & Proxy Configuration

The Angular app is pre-configured to communicate with the local **NexusOS_Net** API:

### 📂 Files

- ⚙️ **src/environments/environment.ts** → API base URL (`apiUrl: '/api/'`).
- 🔀 **proxy.conf.json** → Proxies `/api` and `/uploads` requests to the backend API during local development.

### 🌐 Proxy Settings

Check `proxy.conf.json` if your API runs on a different host or port:

```json
{
  "/api": {
    "target": "http://localhost:2026",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  },
  "/uploads": {
    "target": "http://localhost:2026",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

- `target` → Your running **NexusOS_Net API** URL (default: `http://localhost:2026`).

- `angular.json` already enables `proxyConfig: "proxy.conf.json"`, `host: "0.0.0.0"`, and `port: 2027` for `ng serve`.

---

## ▶️ Running the Project

Ensure the **NexusOS_Net API** is running at `http://localhost:2026`.

Start the local development server:

```bash
npm start
```

_(or run `ng serve`)_

Open your browser and navigate to `http://localhost:2027/`.

The application will automatically reload whenever you modify any of the source files.

---

## 🧩 Code Scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

- 📋 For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

---

## 🏗️ Building

To build the project, run:

```bash
ng build
```

- 📦 **Output** → Stores the compiled build artifacts in the `dist/` directory.
- ⚡ **Optimization** → By default, the production build optimizes your application for performance and speed.

---

## 🧪 Testing

### Unit Tests

Execute unit tests with the [Vitest](https://vitest.dev/) test runner:

```bash
ng test
```

### End-to-End Tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

- ℹ️ Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

---

## 📚 Additional Resources

- 📖 For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

---

✅ After completing these steps, your NexusOS_Angular project should be ready to run locally! 🚀
