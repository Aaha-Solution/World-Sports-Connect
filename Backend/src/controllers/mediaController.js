import crypto from 'crypto';
import PlayerMedia from '../models/PlayerMedia.js';
import Player from '../models/Player.js';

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
      attributes: { exclude: ['fileData'] },
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch media.' });
  }
}

export async function getMediaFile(req, res) {
  try {
    const record = await PlayerMedia.findByPk(req.params.id, {
      attributes: ['id', 'mimeType', 'fileName', 'fileData'],
    });
    if (!record || !record.fileData) {
      return res.status(404).json({ message: 'Media file not found.' });
    }

    res.setHeader('Content-Type', record.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', record.fileData.length);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(record.fileName || 'file')}"`);
    return res.status(200).send(record.fileData);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to read media file.' });
  }
}

export async function uploadMedia(req, res) {
  const uploadedFiles = [
    ...(req.file ? [req.file] : []),
    ...(req.files?.file || []),
    ...(req.files?.files || []),
  ];

  try {
    const { playerId, title, campaignCountry, campaignDate } = req.body;
    if (!playerId) {
      return res.status(400).json({ message: 'playerId is required.' });
    }
    if (uploadedFiles.length === 0) {
      return res.status(400).json({ message: 'Please select an image or video file.' });
    }

    const player = await Player.findByPk(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }

    const imageFiles = uploadedFiles.filter((f) => f.mimetype.startsWith('image/'));
    if (imageFiles.length > 1) {
      return res.status(400).json({
        message: 'Only one profile image is allowed per player.',
      });
    }

    // Replace existing profile image if a new image is uploaded
    if (imageFiles.length === 1) {
      await PlayerMedia.destroy({
        where: { playerId: player.id, mediaType: 'image' },
      });
    }

    const createdRecords = [];

    for (const file of uploadedFiles) {
      const id = crypto.randomUUID();
      const mediaType = file.mimetype.startsWith('video/') ? 'video' : 'image';
      const record = await PlayerMedia.create({
        id,
        playerId: player.id,
        idNo: player.idNo,
        surnameFirstNameDobKey: player.surnameFirstNameDobKey,
        campaignCountry: campaignCountry || player.campaignCountry || null,
        campaignDate: campaignDate || player.campaignDate || null,
        mediaType,
        title:
          uploadedFiles.length === 1
            ? title?.trim() || (mediaType === 'image' ? 'Profile Image' : file.originalname)
            : title?.trim()
            ? `${title.trim()} - ${file.originalname}`
            : file.originalname,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        fileUrl: `/api/media/${id}/file`,
        fileData: file.buffer,
      });

      const plain = record.toJSON();
      delete plain.fileData;
      createdRecords.push(plain);
    }

    return res.status(201).json({
      record: createdRecords[0],
      records: createdRecords,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to upload media.' });
  }
}

export async function deleteMedia(req, res) {
  try {
    const record = await PlayerMedia.findByPk(req.params.id, {
      attributes: ['id'],
    });
    if (!record) {
      return res.status(404).json({ message: 'Media record not found.' });
    }

    await record.destroy();
    return res.status(200).json({ message: 'Media deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete media.' });
  }
}
