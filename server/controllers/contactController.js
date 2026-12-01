import mongoose from 'mongoose';
import ContactMessage from '../models/ContactMessage.js';
import { sendContactNotification } from '../services/emailService.js';



// Public: submit a contact message
export const createContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Save first so an email failure never loses the submission.
    const contactMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    let emailSent = false;

    // Attempt email notification separately from database persistence.
    try {
      await sendContactNotification({
        name,
        email,
        subject,
        message,
      });

      emailSent = true;
    } catch (emailError) {
      console.error('Contact notification failed:', emailError.message);
    }

    // Update internal email status without failing the public submission.
    try {
      await ContactMessage.findByIdAndUpdate(contactMessage._id, {
        emailStatus: emailSent ? 'sent' : 'failed',
        ...(emailSent ? { emailSentAt: new Date() } : {}),
      });
    } catch (statusError) {
      console.error('Failed to update contact email status:', statusError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Your message has been received.',
      data: {
        id: contactMessage._id,
      },
    });
  } catch (error) {
    console.error('Failed to save contact message:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to submit your message. Please try again.',
    });
  }
};

// Admin: get messages with pagination and status filtering
export const getContactMessages = async (req, res) => {
  try {
    const { status, page, limit } = res.locals.validatedQuery;

    const filter = status === 'all' ? {} : { status };
    const skip = (page - 1) * limit;

    const [messages, total, unreadCount] = await Promise.all([
      ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      ContactMessage.countDocuments(filter),
      ContactMessage.countDocuments({ status: 'unread' }),
    ]);

    return res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error) {
    console.error('Failed to fetch contact messages:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch contact messages',
    });
  }
};

// Admin: update message read status
export const updateContactMessage = async (req, res) => {
  try {
    const { id } = res.locals.validatedParams;
    const { status } = req.body;

    const contactMessage = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact message updated successfully',
      data: contactMessage,
    });
  } catch (error) {
    console.error('Failed to update contact message:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update contact message',
    });
  }
};

// Admin: delete a message
export const deleteContactMessage = async (req, res) => {
  try {
    const { id } = res.locals.validatedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid contact message ID',
      });
    }

    const contactMessage = await ContactMessage.findByIdAndDelete(id);

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact message deleted successfully',
    });
  } catch (error) {
    console.error('Failed to delete contact message:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete contact message',
    });
  }
};
