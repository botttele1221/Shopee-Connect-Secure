import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      const user = await storage.getUserByPhoneOrEmail(validatedData.phoneOrEmail);
      
      if (!user) {
        return res.status(401).json({ 
          message: "Nomor HP/Email atau kata sandi salah" 
        });
      }
      
      if (user.password !== validatedData.password) {
        return res.status(401).json({ 
          message: "Nomor HP/Email atau kata sandi salah" 
        });
      }
      
      return res.status(200).json({ 
        message: "Login berhasil",
        user: {
          id: user.id,
          username: user.username,
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: error.errors[0]?.message || "Data tidak valid" 
        });
      }
      console.error("Login error:", error);
      return res.status(500).json({ 
        message: "Terjadi kesalahan server" 
      });
    }
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { phoneOrEmail, password } = req.body;
      
      if (!phoneOrEmail || !password) {
        return res.status(400).json({ 
          message: "Semua field wajib diisi" 
        });
      }
      
      const existingUser = await storage.getUserByPhoneOrEmail(phoneOrEmail);
      if (existingUser) {
        return res.status(409).json({ 
          message: "Akun sudah terdaftar" 
        });
      }
      
      const user = await storage.createUser({
        username: phoneOrEmail,
        password: password,
      });
      
      return res.status(201).json({ 
        message: "Registrasi berhasil",
        user: {
          id: user.id,
          username: user.username,
        }
      });
    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({ 
        message: "Terjadi kesalahan server" 
      });
    }
  });

  return httpServer;
}
