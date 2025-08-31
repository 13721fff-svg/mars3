import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

const ticketPurchaseSchema = Joi.object({
  type: Joi.string().valid('bus', 'metro', 'tram').required(),
  price: Joi.number().positive().required(),
});

const parkingPaymentSchema = Joi.object({
  zone: Joi.string().min(1).required(),
  licensePlate: Joi.string().min(6).max(10).required(),
  durationHours: Joi.number().integer().min(1).max(24).required(),
  amount: Joi.number().positive().required(),
});

export const validateTicketPurchase = (req: Request, res: Response, next: NextFunction) => {
  const { error } = ticketPurchaseSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: error.details.map(d => d.message),
      },
    });
  }
  
  next();
};

export const validateParkingPayment = (req: Request, res: Response, next: NextFunction) => {
  const { error } = parkingPaymentSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: error.details.map(d => d.message),
      },
    });
  }
  
  next();
};