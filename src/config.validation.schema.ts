import * as joi from 'joi';

export const ConfigValidation = joi.object({
  PORT: joi.number().default(3000),
  MONGO_URL: joi.string().required(),
  ACCESS_SECRET: joi.string().required(),
  REFRESH_SECRET: joi.string().required(),
});
