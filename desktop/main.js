// What the Deck?! desktop shell.
//
// The game is a static page, so this is only a window: no menu, no node in
// the renderer, the whole build sits beside the exe and loads over file://.
const { app, BrowserWindow, Menu, globalShortcut } = require('electron')
const path = require('path')

const ROOT = path.join(__dirname, '..')

function createWindow () {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    useContentSize: true,
    minWidth: 640,
    minHeight: 360,
    backgroundColor: '#141018',
    autoHideMenuBar: true,
    icon: path.join(ROOT, 'assets', 'icon.ico'),
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })
  Menu.setApplicationMenu(null)
  win.loadFile(path.join(ROOT, 'index.html'))
  win.once('ready-to-show', () => win.show())
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen())
      event.preventDefault()
    }
    if (input.key === 'F12') {
      win.webContents.toggleDevTools()
      event.preventDefault()
    }
  })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => app.quit())
