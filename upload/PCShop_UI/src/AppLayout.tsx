import React from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './features/header/Header'
import { Footer } from './features/footer/Footer'
import { Toaster } from '@/components/ui/sonner'

const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 bg-background">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="bottom-right" richColors />
    </div>
  )
}

export default AppLayout
