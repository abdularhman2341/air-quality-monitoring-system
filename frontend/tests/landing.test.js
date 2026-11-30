import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// The landing page is a finished, self-contained HTML file in public/.
// Vite copies it as-is to dist/landing/index.html, and Express serves it
// at /landing/ (express.static runs before the index.html fallback).
const file = fileURLToPath(new URL('../public/landing/index.html', import.meta.url))
const html = existsSync(file) ? readFileSync(file, 'utf8') : ''

describe('landing page', () => {
  it('exists in public/landing so the build copies it', () => {
    expect(existsSync(file)).toBe(true)
  })

  it('is an Arabic right-to-left page by default', () => {
    expect(html.slice(0, 15).toLowerCase()).toBe('<!doctype html>')
    expect(html).toContain('<html lang="ar" dir="rtl">')
  })

  it('opens the app on the same domain from both buttons', () => {
    const ctas = [...html.matchAll(/<a class="cta[^"]*" href="([^"]+)"/g)].map((m) => m[1])
    expect(ctas).toEqual(['/', '/'])
    expect(html).not.toContain('up.railway.app')
  })

  it('shares the language choice with the app', () => {
    // Same key as src/i18n/LanguageContext.jsx, so English chosen here
    // is still English after opening the dashboard.
    expect(html).toContain("localStorage.setItem('aqms_lang',l)")
    expect(html).toContain("localStorage.getItem('aqms_lang')")
  })

  it('has the English text for every Arabic block', () => {
    const keys = [...html.matchAll(/data-t="(\w+)"/g)].map((m) => m[1])
    const en = html.slice(html.indexOf('const EN={'), html.indexOf('};', html.indexOf('const EN={')))
    expect(keys.length).toBeGreaterThan(40)
    for (const key of new Set(keys)) expect(en).toMatch(new RegExp(`[{,\\s]${key}:`))
  })

  it('loads nothing from other sites except the Arabic web font', () => {
    const remote = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => m[1])
    const assets = remote.filter((url) => /\.(js|css|png|jpe?g|webp|svg)(\?|$)/.test(url))
    expect(assets).toEqual([])
    expect(html).not.toMatch(/<script[^>]+src=/)
  })
})
