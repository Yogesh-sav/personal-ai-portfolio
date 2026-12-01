
import { randomUUID } from 'crypto';
import supabase from '../config/supabase.js';

const uploadToStorage = async (req, res, bucket) => {
  try {
    const file = req.file;
    const detectedType = req.detectedFileType;

    const fileName = `${randomUUID()}.${detectedType.ext}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file.buffer, {
        contentType: detectedType.mime,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase upload failed:', error.message);

      return res.status(500).json({
        success: false,
        message: 'File upload failed',
      });
    }

    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: publicData.publicUrl,
        path: data.path,
        bucket,
        fileName,
        contentType: detectedType.mime,
      },
    });
  } catch (error) {
    console.error('Upload controller error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to upload file',
    });
  }
};

export const uploadProfileImage = (req, res) =>
  uploadToStorage(req, res, 'profile-image');

export const uploadResume = (req, res) =>
  uploadToStorage(req, res, 'resumes');
