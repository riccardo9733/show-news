import { defineTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'

export const cinemaTheme = defineTheme({
  name: 'cinema',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': ['#F6F7F9', '#090B10'],
    '--color-background-surface': ['#FFFFFF', '#111520'],
    '--color-background-card': ['#FFFFFF', '#151A26'],
    '--color-background-muted': ['#EEF1F5', '#1C2232'],
    '--color-border': ['#E2E6EE', '#252C3F'],
    '--color-border-emphasized': ['#CBD2DF', '#36405A'],
    '--color-accent': ['#E50914', '#F43F5E'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-text-accent': ['#E50914', '#FB7185'],
    '--color-text-primary': ['#111827', '#F3F4F6'],
    '--color-text-secondary': ['#4B5563', '#9CA3AF'],
  },
})
