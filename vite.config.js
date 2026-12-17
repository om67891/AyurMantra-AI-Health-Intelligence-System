import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import context from './api/chatbot/context/me.js'
import query from './api/chatbot/query.js'

const endpoints = new Map([
  ['/api/chatbot/context/me', context],
  ['/api/chatbot/query', query]
])

// Execute the same Node handlers locally, before Vite's SPA and module middleware.
function installApi(server) {
  const env = loadEnv(server.config.mode, server.config.envDir, '')
  for (const name of [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'GROQ_API_KEY',
    'GROQ_MODEL',
    'XAI_API_KEY',
    'XAI_MODEL',
    'AI_PROVIDER',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN'
  ]) {
    process.env[name] = env[name] || ''
  }
  server.middlewares.use(async (req, res, next) => {
    const handler = endpoints.get(req.url.split('?')[0])
    if (!handler) return next()
    res.status = (code) => {
      res.statusCode = code
      return res
    }
    res.json = (value) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(value))
    }
    try {
      if (req.method === 'POST') {
        let body = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          body += chunk
          if (body.length > 32768) return res.status(413).json({ error: 'Message too long' })
        }
        req.body = JSON.parse(body || '{}')
      }
      await handler(req, res)
    } catch {
      if (!res.headersSent) res.status(400).json({ error: 'Invalid request' })
    }
  })
}

export default defineConfig({
  server: { port: 5187, strictPort: true },
  plugins: [react(), { name: 'ayurmantra-api', configureServer: installApi, configurePreviewServer: installApi }]
})
