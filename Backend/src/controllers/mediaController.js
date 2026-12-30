import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PlayerMedia from '../models/PlayerMedia.js';
import Player from '../models/Player.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

export async function getMedia(req, res) {
  try {
    const where = {};
    if (req.query.playerId) where.playerId = req.query.playerId;
    if (req.query.idNo) where.idNo = req.query.idNo;
    if (req.query.mediaType === 'image' || req.query.mediaType === 'video') {
      where.mediaType = req.query.mediaType;
    }

    const records = await PlayerMedia.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch media.' });
  }
}

export async function uploadMedia(req, res) {
  try {
    const { playerId, title, campaignCountry, campaignDate } = req.body;
    if (!playerId) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'playerId is required.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image or video file.' });
    }

    const player = await Player.findByPk(playerId);
    if (!player) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Player not found.' });
    }

    const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    const record = await PlayerMedia.create({
      playerId: player.id,
      idNo: player.idNo,
      surnameFirstNameDobKey: player.surnameFirstNameDobKey,
      campaignCountry: campaignCountry || player.campaignCountry || null,
      campaignDate: campaignDate || player.campaignDate || null,
      mediaType,
      title: title?.trim() || req.file.originalname,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      fileUrl: `/uploads/${req.file.filename}`,
    });

    return res.status(201).json({ record });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(500).json({ message: error.message || 'Failed to upload media.' });
  }
}

export async function deleteMedia(req, res) {
  try {
    const record = await PlayerMedia.findByPk(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Media record not found.' });
    }

    const storedName = path.basename(record.fileUrl || '');
    const fullPath = path.join(uploadsDir, storedName);
    if (storedName && fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    await record.destroy();
    return res.status(200).json({ message: 'Media deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete media.' });
  }
}
