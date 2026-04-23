// ============================================
// AUTH — NextAuth.js with Credentials
// ============================================

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getUserByEmail, createUser, getUserById } from "./db";
import { User } from "./types";
import { randomUUID } from "crypto";

function generateReferralCode(): string {
  return "ROAST-" + randomUUID().slice(0, 8).toUpperCase();
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
        mode: { label: "Mode", type: "text" }, // "login" or "signup"
        referralCode: { label: "Referral", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password required");
        }

        const email = (credentials.email as string).toLowerCase().trim();
        const password = credentials.password as string;
        const mode = (credentials.mode as string) || "login";

        if (mode === "signup") {
          // ---- SIGN UP ----
          const existing = getUserByEmail(email);
          if (existing) {
            throw new Error("Account already exists with this email");
          }

          if (password.length < 6) {
            throw new Error("Password must be at least 6 characters");
          }

          const passwordHash = await bcrypt.hash(password, 12);
          const name = (credentials.name as string) || email.split("@")[0];
          const referralCode = generateReferralCode();

          const newUser: User = {
            id: randomUUID(),
            email,
            name,
            passwordHash,
            credits: 2, // 2 free roasts on signup
            totalRoasts: 0,
            createdAt: new Date().toISOString(),
            referralCode,
            referredBy: (credentials.referralCode as string) || null,
            isPro: false,
          };

          // Handle referral bonus
          if (newUser.referredBy) {
            const referrer = getUserByEmail(newUser.referredBy);
            if (referrer) {
              const { addCredits } = await import("./db");
              addCredits(referrer.id, 1); // +1 credit for referrer
            }
          }

          createUser(newUser);

          return {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
          };
        } else {
          // ---- LOGIN ----
          const user = getUserByEmail(email);
          if (!user) {
            throw new Error("No account found with this email");
          }

          const isValid = await bcrypt.compare(password, user.passwordHash);
          if (!isValid) {
            throw new Error("Invalid password");
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      // Always fetch fresh user data
      if (token.id) {
        const dbUser = getUserById(token.id as string);
        if (dbUser) {
          token.credits = dbUser.credits;
          token.isPro = dbUser.isPro;
          token.referralCode = dbUser.referralCode;
          token.totalRoasts = dbUser.totalRoasts;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.credits = token.credits as number;
        session.user.isPro = token.isPro as boolean;
        session.user.referralCode = token.referralCode as string;
        session.user.totalRoasts = token.totalRoasts as number;
      }
      return session;
    },
  },
});

// Extend NextAuth types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      credits: number;
      isPro: boolean;
      referralCode: string;
      totalRoasts: number;
    };
  }
}

declare module "next-auth" {
  interface JWT {
    id: string;
    credits: number;
    isPro: boolean;
    referralCode: string;
    totalRoasts: number;
  }
}
