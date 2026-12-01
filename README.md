# MindTrail – Web Memory

## About the Project

MindTrail is a personal web memory application that helps users save, organize, search, and revisit useful websites.

It consists of a React-based dashboard and a Chrome browser extension.

## Features

- Save webpages using the Chrome extension.
- Capture webpage title, URL, and text.
- View saved webpages in the dashboard.
- Search saved memories.
- Filter memories by category.
- Add, edit, and delete memories.
- Mark memories as favourites.
- Store memories locally for future access.

## Technologies Used

- React.js
- JavaScript
- HTML5
- CSS3
- Chrome Extension Manifest V3
- Chrome Storage API
- Local Storage
- Vite

## Project Structure

```text
MindTrail/
├── extension/
│   ├── background.js
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── public/
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## How to Run

### Dashboard

1. Open the project folder in VS Code.
2. Open the terminal.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL displayed in the terminal.

### Chrome Extension

1. Open Chrome and visit `chrome://extensions/`.
2. Enable Developer mode.
3. Click Load unpacked.
4. Select the `extension` folder inside MindTrail.
5. Pin the extension to your Chrome toolbar.

## How to Use

1. Open a website in Chrome.
2. Click the MindTrail extension.
3. Click Save this page.
4. Open the MindTrail dashboard.
5. Search, filter, and manage your saved webpages.

## Project Outcome

MindTrail makes it easier to remember useful websites and revisit previously saved online information.