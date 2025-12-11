import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Create PostgreSQL connection
const connectionString = process.env.POSTGRES_URL!

const client = postgres(connectionString, { prepare: false })

// Create Drizzle instance with PostgreSQL
export const db = drizzle(client, { schema })

// Export SQL helper for raw queries if needed
export { sql } from 'drizzle-orm'
