import MedicalCampaign from '../models/MedicalCampaign.js';
import Player from '../models/Player.js';

export async function getMedicalCampaigns(_req, res) {
  try {
    const records = await MedicalCampaign.findAll({
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch medical records.' });
  }
}

export async function createMedicalCampaign(req, res) {
  try {
    const { playerId, height, ...rest } = req.body;
    if (!playerId) {
      return res.status(400).json({ message: 'playerId is required.' });
    }

    const player = await Player.findByPk(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }

    const existing = await MedicalCampaign.findOne({ where: { playerId: player.id } });
    if (existing) {
      return res.status(409).json({
        message: 'Medical campaign already exists for this player. Use Edit to update.',
      });
    }

    const parsedHeight =
      height !== undefined && height !== null && height !== '' ? Number(height) : null;

    const record = await MedicalCampaign.create({
      playerId: player.id,
      idNo: player.idNo,
      surnameFirstNameDobKey: player.surnameFirstNameDobKey,
      dateOfBirth: player.dateOfBirth,
      countryOfBirth: player.countryOfBirth,
      cityOfBirth: player.cityOfBirth,
      sex: player.sex,
      height: Number.isNaN(parsedHeight) ? null : parsedHeight,
      campaignCountry: player.campaignCountry || rest.campaignCountry || null,
      campaignDate: player.campaignDate || rest.campaignDate || null,
      ...rest,
    });

    return res.status(201).json({ record });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to save medical campaign.' });
  }
}

export async function updateMedicalCampaign(req, res) {
  try {
    const record = await MedicalCampaign.findByPk(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Medical record not found.' });
    }

    const { height, ...rest } = req.body;
    const parsedHeight =
      height !== undefined && height !== null && height !== '' ? Number(height) : record.height;

    await record.update({
      ...rest,
      height: Number.isNaN(parsedHeight) ? record.height : parsedHeight,
    });
    return res.status(200).json({ record });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update medical record.' });
  }
}
