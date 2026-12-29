import SportsCampaign from '../models/SportsCampaign.js';
import Player from '../models/Player.js';
import MedicalCampaign from '../models/MedicalCampaign.js';

export async function getSportsCampaigns(_req, res) {
  try {
    const records = await SportsCampaign.findAll({
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch sports records.' });
  }
}

export async function createSportsCampaign(req, res) {
  try {
    const { playerId, ...rest } = req.body;
    if (!playerId) {
      return res.status(400).json({ message: 'playerId is required.' });
    }

    const player = await Player.findByPk(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }

    const existing = await SportsCampaign.findOne({ where: { playerId: player.id } });
    if (existing) {
      return res.status(409).json({
        message: 'Sports campaign already exists for this player. Use Edit to update.',
      });
    }

    const latestMedical = await MedicalCampaign.findOne({
      where: { playerId: player.id },
      order: [['createdAt', 'DESC']],
    });

    const record = await SportsCampaign.create({
      playerId: player.id,
      idNo: player.idNo,
      surnameFirstNameDobKey: player.surnameFirstNameDobKey,
      dateOfBirth: player.dateOfBirth,
      countryOfBirth: player.countryOfBirth,
      cityOfBirth: player.cityOfBirth,
      sex: player.sex,
      height: rest.height ?? latestMedical?.height ?? null,
      campaignCountry: player.campaignCountry || rest.campaignCountry || null,
      campaignDate: player.campaignDate || rest.campaignDate || null,
      ...rest,
    });

    return res.status(201).json({ record });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to save sports campaign.' });
  }
}

export async function updateSportsCampaign(req, res) {
  try {
    const record = await SportsCampaign.findByPk(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Sports record not found.' });
    }

    await record.update(req.body);
    return res.status(200).json({ record });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update sports record.' });
  }
}
