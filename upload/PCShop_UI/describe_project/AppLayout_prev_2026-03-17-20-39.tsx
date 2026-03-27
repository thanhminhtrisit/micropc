import React from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './features/header/Header'
import { Footer } from './features/footer/Footer'

const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default AppLayout

