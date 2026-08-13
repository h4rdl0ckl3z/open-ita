import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { admin, username } from "better-auth/plugins";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        usePlural: true,
    }),
    advanced: {
        database: {
            generateId: "uuid"
        }
    },
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        username(),
        admin()
    ]
});