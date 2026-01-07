# 🎭 Mafia Game

A polished Mafia (Werewolf) in-person party game web app that replaces physical cards and manual timers. Works on mobile and desktop.

![Mafia Game Setup](https://img.shields.io/badge/Players-6--25-blue) ![Static](https://img.shields.io/badge/Hosting-Static-green) ![No Backend](https://img.shields.io/badge/Backend-None-brightgreen)

## Features

- ✅ **6-25 players** supported
- ✅ **Two reveal modes**: Pass-the-phone OR QR code (everyone on own phone)
- ✅ **Anti-cheat**: Tap-and-hold to reveal, hide between players
- ✅ **Core roles**: Mafia (1-2), Sheriff, Healer, Villagers
- ✅ **Optional roles**: Godfather, Jester
- ✅ **Configurable timers**: Discussion, voting, night actions
- ✅ **Full game flow**: Setup → Role reveal → Night/Day cycles → Win detection
- ✅ **Mistake recovery**: Undo, restart, new game
- ✅ **Persistence**: Auto-saves to localStorage
- ✅ **Dark mode** toggle
- ✅ **Mobile-first** responsive design
- ✅ **Static hosting** on GitHub Pages (no backend required)

---

## Quick Start (Mac)

### Prerequisites

- Node.js 18+ installed (`node --version` to check)
- Git installed

### 1. Clone/Download the Project

```bash
cd /Users/ahmadhajji/.gemini/antigravity/scratch/mafia-game
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Locally

```bash
npm run dev
```

Open **http://localhost:5173/mafia-game/** in your browser.

---

## How to Deploy to GitHub Pages

### Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create a new repository named `mafia-game`
3. Keep it **public** (required for free GitHub Pages)
4. Don't add README (we have one)

### Step 2: Update Configuration

Edit `package.json` and replace `YOUR_GITHUB_USERNAME` with your actual GitHub username:

```json
"homepage": "https://YOUR_GITHUB_USERNAME.github.io/mafia-game"
```

Edit `vite.config.js` if deploying to a different repo name:

```js
base: '/your-repo-name/',
```

### Step 3: Initialize Git and Push

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Mafia Game"

# Add your remote (replace YOUR_GITHUB_USERNAME)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/mafia-game.git

# Push to main
git branch -M main
git push -u origin main
```

### Step 4: Deploy

```bash
npm run deploy
```

This builds the app and pushes to the `gh-pages` branch.

### Step 5: Enable GitHub Pages

1. Go to your repo → **Settings** → **Pages**
2. Under "Source", select **Deploy from a branch**
3. Select the `gh-pages` branch and `/ (root)` folder
4. Click **Save**

Your app will be live at: `https://YOUR_GITHUB_USERNAME.github.io/mafia-game/`

---

## How to Play

### Setup (Moderator)

1. **Set player count** (6-25)
2. **Choose mafia count** (1 or 2)
3. **Toggle roles** (Sheriff, Healer, Godfather, Jester)
4. **Set timer durations** (optional)
5. **Choose reveal mode**:
   - **Pass Phone**: One device passed around
   - **QR Codes**: Each player scans with their phone
6. Click **Generate Game**

### Player Names

1. Enter names for all players (or use auto-fill)
2. Click **Start Role Reveal**

### Role Reveal

**Pass-the-Phone Mode:**
1. Hand device to each player
2. They hold the button for 1 second to reveal role
3. Tap "Hide" then "Next Player"

**QR Code Mode:**
1. Show QR code to each player
2. They scan with their phone camera
3. View role on their own device

### Game Flow

**Night Phase:**
1. Mafia selects target
2. Sheriff investigates (if alive)
3. Healer protects (if alive)
4. Moderator processes night

**Day Phase:**
1. See who died/was saved
2. Discussion timer runs
3. Move to voting when ready

**Voting Phase:**
1. Select player to eliminate OR skip
2. Check for win condition

### Win Conditions

- **Village wins**: All Mafia eliminated
- **Mafia wins**: Mafia ≥ remaining villagers
- **Jester wins**: Gets voted out (optional role)

---

## File Structure

```
mafia-game/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Timer.jsx
│   │   │   └── Toggle.jsx
│   │   ├── SetupScreen.jsx
│   │   ├── PlayerListScreen.jsx
│   │   ├── RoleRevealPassPhone.jsx
│   │   ├── RoleRevealQR.jsx
│   │   ├── RoleRevealToken.jsx
│   │   ├── ModeratorController.jsx
│   │   ├── GameLog.jsx
│   │   └── EndScreen.jsx
│   ├── context/
│   │   └── GameContext.jsx
│   ├── utils/
│   │   ├── roleAssignment.js
│   │   ├── tokenEncoder.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Manual Test Checklist

### Setup Screen
- [ ] Player slider works (6-25)
- [ ] Mafia buttons work (1/2)
- [ ] 2 Mafia disabled when < 8 players
- [ ] All role toggles work
- [ ] Timer sliders work
- [ ] Reveal mode selection works
- [ ] Role distribution updates correctly
- [ ] Generate Game button enabled only when valid

### Player List Screen
- [ ] All name inputs editable
- [ ] Auto-fill button works
- [ ] Duplicate names show error
- [ ] Empty names show error
- [ ] Back button works
- [ ] Start Role Reveal works

### Pass-the-Phone Reveal
- [ ] Shows correct player name
- [ ] Hold-to-reveal works (800ms)
- [ ] Progress animation shows while holding
- [ ] Role card shows correct role + description
- [ ] Hide button works
- [ ] Next Player button works
- [ ] Progress indicator shows X of N
- [ ] Final player goes to game

### QR Code Reveal
- [ ] All players listed
- [ ] Show QR button opens modal
- [ ] QR code renders correctly
- [ ] Mark as Revealed works
- [ ] Close button works
- [ ] Continue to Game works

### QR Token Reveal (on scanner's phone)
- [ ] URL opens correctly
- [ ] Hold-to-reveal works
- [ ] Role displays correctly
- [ ] Already Viewed shows on revisit
- [ ] Invalid token shows error

### Night Phase
- [ ] Night announcement shows
- [ ] Mafia can select target
- [ ] Confirm Target advances
- [ ] Sheriff can investigate (if alive)
- [ ] Sheriff result screen shows correctly
- [ ] Healer can protect (if alive)
- [ ] Night summary correct
- [ ] End Night processes correctly

### Day Phase
- [ ] Night results shown correctly
- [ ] Discussion timer works
- [ ] Pause/Resume/Reset work
- [ ] Start Voting button works

### Voting Phase
- [ ] Timer works
- [ ] All alive players selectable
- [ ] Elimination confirmation modal
- [ ] No Elimination option works
- [ ] Elimination updates alive roster

### Win Detection
- [ ] Village wins when no Mafia alive
- [ ] Mafia wins when Mafia ≥ villagers
- [ ] Jester wins if voted out
- [ ] End screen shows winner
- [ ] Role reveal shows all roles

### Game Controls
- [ ] Undo button works
- [ ] Restart button works (confirmation)
- [ ] New Game button works (confirmation)
- [ ] Dark mode toggle works

### Persistence
- [ ] Settings saved on change
- [ ] Game state restored on refresh
- [ ] New game clears state

### Edge Cases
- [ ] Minimum players (6)
- [ ] Maximum players (25)
- [ ] 1 Mafia game flows correctly
- [ ] 2 Mafia game flows correctly
- [ ] All special roles enabled
- [ ] All special roles disabled
- [ ] Healer saves target correctly
- [ ] Sheriff + Godfather interaction

---

## Bug Triage Guide

### Build Fails

**"Module not found"**
```bash
npm install
```

**"Cannot find tailwindcss"**
```bash
npm install -D @tailwindcss/postcss
```

**PostCSS errors**
- Ensure `postcss.config.js` uses `@tailwindcss/postcss`

### Dev Server Issues

**Port in use**
```bash
npm run dev -- --port 3000
```

**Can't access from phone**
```bash
npm run dev -- --host
# Then use the Network URL shown
```

### Deploy Fails

**"Permission denied"**
- Ensure you've pushed to main first
- Check GitHub repo exists

**404 after deploy**
- Wait 2-3 minutes for GitHub Pages to build
- Check `base` in `vite.config.js` matches repo name

### App Issues

**Roles not saving**
- Check localStorage is available
- Try incognito mode

**QR codes not scanning**
- Ensure phone camera has permission
- Try brighter lighting
- Zoom in on QR code

**Timer not working**
- Check JavaScript console for errors
- Try refreshing page

---

## Technology Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **TailwindCSS v4** - Styling
- **qrcode.react** - QR code generation
- **gh-pages** - Deployment

---

## License

MIT - Free to use and modify.
