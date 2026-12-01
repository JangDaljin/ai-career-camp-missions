import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

describe('App', () => {
  it('제목을 보여 준다', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '검색 자동완성' })).toBeInTheDocument()
  })
})
