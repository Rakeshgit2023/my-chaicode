import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/api.error.js";
import type BaseDto from "../dto/base.dto.js";

export const validate = (dto: BaseDto) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { errors, value } = await dto.validate(req.body); // ✅ await
    if (errors) {
      console.log(errors);
      throw ApiError.badRequest(errors.join("; ")); // ✅ next() mein pass karo
    }
    req.body = value;
    next();
  };
};
