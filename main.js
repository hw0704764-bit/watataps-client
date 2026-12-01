const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const mineflayer = require('mineflayer')

let win, bot, cfg, running = false, autoReconnect = false
const sleep = ms => new Promise(r => setTimeout(r, ms))
const log = t => win?.webContents.send('log', String(t))

function connect() {
  bot = mineflayer.createBot({
    host: cfg.host, port: Number(cfg.port) || 25565,
    username: cfg.username, auth: 'microsoft',
    version: cfg.version || false
  })
  bot.on('login', () => log('Connected'))
  bot.on('messagestr', m => log(m))
  bot.on('error', e => log('Error: ' + e.message))
  bot.on('end', r => {
    log('Disconnected: ' + r)
    if (autoReconnect) setTimeout(connect, 10000)
  })
}

ipcMain.handle('connect', (e, c) => { cfg = c; autoReconnect = c.autoReconnect; connect() })
ipcMain.handle('disconnect', () => { autoReconnect = false; running = false; bot?.quit() })
ipcMain.handle('stop', () => { running = false })

ipcMain.handle('run', async (e, { steps, loop }) => {
  running = true
  do {
    for (const s of steps) {
      if (!running || !bot) return
      if (s.wait) await sleep(s.wait * 1000)
      else bot.chat(s.text)
    }
  } while (loop && running)
})

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 760, height: 620, title: 'WATATAPS CLIENT',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  })
  win.loadFile('index.html')
})
