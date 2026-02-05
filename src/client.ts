import { treaty, edenFetch } from '@elysiajs/eden'
import type { Api } from './api'

export const client = treaty<Api>('localhost:3000', {
    fetch: {
        credentials: 'include' // Ensures cookies/auth headers are sent
    }
})

export const fetcher = edenFetch<Api>('http://localhost:3000', {
    fetcher: ((url, init) => {
        return fetch(url, {
            ...init,
            credentials: 'include',
        })
    }) as typeof fetch
})