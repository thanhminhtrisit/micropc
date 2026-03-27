import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const HeaderSearch: React.FC = () => {
  const [query, setQuery] = useState('')

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // UI-only: hook up to route/search page when available
  }

  return (
    <form onSubmit={onSubmit} className="flex-1 max-w-2xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm CPU, GPU, RAM, SSD, màn hình..."
          className="h-11 pl-9 pr-12"
        />
        <Button type="submit" size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8">
          <Search className="size-4" />
          <span className="sr-only">Tìm kiếm</span>
        </Button>
      </div>
    </form>
  )
}
