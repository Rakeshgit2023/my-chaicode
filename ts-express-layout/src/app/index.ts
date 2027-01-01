// Es code ko nhi pta request kaise aa rhi hain eska kam sirf request ko handle krna hain.

import express from "express";
import type { Application } from "express";
import todoRoute from "./todo/routes.js";

export function createServerApplication(): Application {
  // Ye function ek Express application create karta hain or usko return karta hain. Iska return type Application hain, jo ki Express framework ke andar defined hain. Is function ke andar hum express() function ko call karte hain, jo ki ek naya Express application banata hain, or usko app variable mein store karta hain. Fir hum app variable ko return kar dete hain, jisse ki hum apne server application ko use kar sakein.
  const app = express();
  app.use(express.json());
  app.use("/todo", todoRoute); // agar koi request url /todo se start hain to wo sare reuest ko todoRoute file me bhej dena

  return app; // app is handler
}
