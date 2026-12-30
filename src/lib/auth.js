import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const globalForMongo = globalThis;
if (!globalForMongo.__greenwayMongoClient) {
  globalForMongo.__greenwayMongoClient = new MongoClient(process.env.BETTER_AUTH_DB_URI);
}
const client = globalForMongo.__greenwayMongoClient;
export const db = client.db(process.env.BETTER_AUTH_DB || "greenway");

export const auth = betterAuth({
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: () => ({ role: "customer", phone: "", address: "" }),
    },
  },
  plugins: [jwt()],
  user: {
    additionalFields: {
      role: { type: ["admin", "operator", "customer"], required: true, defaultValue: "customer", input: true },
      phone: { type: "string", required: false, defaultValue: "", input: true },
      address: { type: "string", required: false, defaultValue: "", input: true },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Public registration (email or Google) can only ever create customers.
        // Admin/operator accounts are promoted server-side (seed script / admin route).
        before: async (user) => ({ data: { ...user, role: "customer" } }),
      },
    },
  },
  database: mongodbAdapter(db, { client }),
});
