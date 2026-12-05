import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { sql } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const email =
          typeof credentials.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";

        const password =
          typeof credentials.password === "string"
            ? credentials.password
            : "";

        if (!email || !password) {
          return null;
        }

        const students = await sql`
          SELECT student_id, name, email, password_hash, role
          FROM students
          WHERE email = ${email}
          LIMIT 1
        `;

        if (students.length === 0) {
          return null;
        }

        const student = students[0];

        const passwordIsValid = await verifyPassword(
          password,
          student.password_hash
        );

        if (!passwordIsValid) {
          return null;
        }

        if (student.role !== "student" && student.role !== "admin") {
          return null;
        }

        return {
          id: String(student.student_id),
          name: student.name,
          email: student.email,
          role: student.role,
        };
      },
    }),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.studentId = user.id;
        token.role = user.role;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        const studentId = token.studentId;
        const role = token.role;

        if (
          typeof studentId === "string" &&
          (role === "student" || role === "admin")
        ) {
          session.user.id = studentId;
          session.user.role = role;
        }
      }

      return session;
    },
  },
});