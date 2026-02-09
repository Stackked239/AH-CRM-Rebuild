'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  Building2,
  Target,
  FolderKanban,
  Search,
  Loader2,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import type { GroupedSearchResults, SearchResult } from '@/lib/data/search'

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value)

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

interface SearchCommandProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchCommand({ open, onOpenChange }: SearchCommandProps) {
  const router = useRouter()
  const [query, setQuery] = React.useState('')
  const [results, setResults] = React.useState<GroupedSearchResults>({
    contacts: [],
    accounts: [],
    opportunities: [],
    projects: [],
  })
  const [isLoading, setIsLoading] = React.useState(false)

  const debouncedQuery = useDebounce(query, 300)

  // Perform search when debounced query changes
  React.useEffect(() => {
    async function performSearch() {
      if (!debouncedQuery || debouncedQuery.length < 2) {
        setResults({
          contacts: [],
          accounts: [],
          opportunities: [],
          projects: [],
        })
        return
      }

      setIsLoading(true)
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
        if (response.ok) {
          const searchResults = await response.json()
          setResults(searchResults)
        }
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    performSearch()
  }, [debouncedQuery])

  // Reset query when dialog closes
  React.useEffect(() => {
    if (!open) {
      setQuery('')
      setResults({
        contacts: [],
        accounts: [],
        opportunities: [],
        projects: [],
      })
    }
  }, [open])

  const handleSelect = (result: SearchResult) => {
    router.push(result.url)
    onOpenChange(false)
  }

  const hasResults =
    results.contacts.length > 0 ||
    results.accounts.length > 0 ||
    results.opportunities.length > 0 ||
    results.projects.length > 0

  const getIcon = (type: string) => {
    switch (type) {
      case 'contact':
        return <User className="mr-2 h-4 w-4" />
      case 'account':
        return <Building2 className="mr-2 h-4 w-4" />
      case 'opportunity':
        return <Target className="mr-2 h-4 w-4" />
      case 'project':
        return <FolderKanban className="mr-2 h-4 w-4" />
      default:
        return <Search className="mr-2 h-4 w-4" />
    }
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search contacts, accounts, opportunities, projects..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!isLoading && query.length >= 2 && !hasResults && (
          <CommandEmpty>No results found.</CommandEmpty>
        )}

        {!isLoading && query.length < 2 && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Type at least 2 characters to search...
          </div>
        )}

        {!isLoading && hasResults && (
          <>
            {results.contacts.length > 0 && (
              <CommandGroup heading="Contacts">
                {results.contacts.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={`contact-${result.id}-${result.name}`}
                    onSelect={() => handleSelect(result)}
                  >
                    {getIcon(result.type)}
                    <div className="flex flex-col">
                      <span>{result.name}</span>
                      {result.preview && (
                        <span className="text-xs text-muted-foreground">
                          {result.preview}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.accounts.length > 0 && (
              <CommandGroup heading="Accounts">
                {results.accounts.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={`account-${result.id}-${result.name}`}
                    onSelect={() => handleSelect(result)}
                  >
                    {getIcon(result.type)}
                    <div className="flex flex-col">
                      <span>{result.name}</span>
                      {result.preview && (
                        <span className="text-xs text-muted-foreground">
                          {result.preview}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.opportunities.length > 0 && (
              <CommandGroup heading="Opportunities">
                {results.opportunities.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={`opportunity-${result.id}-${result.name}`}
                    onSelect={() => handleSelect(result)}
                  >
                    {getIcon(result.type)}
                    <div className="flex flex-col">
                      <span>{result.name}</span>
                      {result.preview && (
                        <span className="text-xs text-muted-foreground">
                          {result.preview}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.projects.length > 0 && (
              <CommandGroup heading="Projects">
                {results.projects.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={`project-${result.id}-${result.name}`}
                    onSelect={() => handleSelect(result)}
                  >
                    {getIcon(result.type)}
                    <div className="flex flex-col">
                      <span>{result.name}</span>
                      {result.preview && (
                        <span className="text-xs text-muted-foreground">
                          {result.preview}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
