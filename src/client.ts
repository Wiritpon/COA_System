import { treaty } from '@elysiajs/eden'
import type { Api } from './api'

export const client = treaty<Api>('localhost:3000', {
    fetch: {
        credentials: 'include' // Ensures cookies/auth headers are sent
    }
})