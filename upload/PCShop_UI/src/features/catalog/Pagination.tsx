import React from 'react'
import { useSearchParams } from 'react-router-dom'

interface PaginationProps {
  totalPages: number
}

export const Pagination: React.FC<PaginationProps> = ({ totalPages }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const currentPage = parseInt(searchParams.get('page') || '0', 10)

  if (totalPages <= 1) return null

  const handlePageChange = (pageIndex: number) => {
    if (pageIndex < 0 || pageIndex >= totalPages) return
    const newParams = new URLSearchParams(searchParams)
    newParams.set('page', pageIndex.toString())
    setSearchParams(newParams)
  }

  const renderPages = () => {
    const pages = []
    const showThreshold = 5

    if (totalPages <= showThreshold) {
      for (let i = 0; i < totalPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`size-10 flex items-center justify-center rounded-lg border transition-colors ${
              currentPage === i
                ? 'bg-primary text-white border-primary font-bold'
                : 'border-gray-200 dark:border-gray-800 hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {i + 1}
          </button>
        )
      }
    } else {
      // Simplified pagination logic for large page counts
      // Always show first, current-1, current, current+1, last
      const showPages = new Set([0, totalPages - 1, currentPage - 1, currentPage, currentPage + 1])
      
      for (let i = 0; i < totalPages; i++) {
        if (showPages.has(i)) {
          if (i >= 0 && i < totalPages) {
            pages.push(
              <button
                key={i}
                onClick={() => handlePageChange(i)}
                className={`size-10 flex items-center justify-center rounded-lg border transition-colors ${
                  currentPage === i
                    ? 'bg-primary text-white border-primary font-bold'
                    : 'border-gray-200 dark:border-gray-800 hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                {i + 1}
              </button>
            )
          }
        } else if ((i === 1 && currentPage > 2) || (i === totalPages - 2 && currentPage < totalPages - 3)) {
          pages.push(<span key={`ellipsis-${i}`} className="px-2 text-gray-400">...</span>)
        }
      }
    }

    return pages
  }

  return (
    <div className="mt-12 flex justify-center items-center gap-2 select-none">
      <button 
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className="size-10 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-white dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
      >
        <span className="material-symbols-outlined">chevron_left</span>
      </button>
      
      {renderPages()}

      <button 
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
        className="size-10 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-white dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
      >
        <span className="material-symbols-outlined">chevron_right</span>
      </button>
    </div>
  )
}
