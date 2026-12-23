import { prisma } from "../../core/db/prisma.js";
import { AuthService } from "./auth.service.js";

export const authService = new AuthService(prisma);
