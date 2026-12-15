import { useEffect } from 'react'
import { site } from '@/config/site'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${site.legalName}` : site.legalName
  }, [title])
}
