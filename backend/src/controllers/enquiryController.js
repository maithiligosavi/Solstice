import { createEnquiry } from '../models/enquiryModel.js';

export async function submitEnquiry(req, res, next) {
  try {
    const { fullName, email, phone, subject, message } = req.body;
    const userId = req.user ? req.user.id : null;

    const enquiry = await createEnquiry({
      userId,
      fullName,
      email,
      phone,
      subject,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Your enquiry has been received. Our team will get back to you shortly.',
      enquiry,
    });
  } catch (err) {
    return next(err);
  }
}
