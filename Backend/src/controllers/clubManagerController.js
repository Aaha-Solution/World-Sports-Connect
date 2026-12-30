import ClubShortlist from '../models/ClubShortlist.js';
import ClubActivity from '../models/ClubActivity.js';

export async function getShortlists(req, res) {
  try {
    const { userId } = req.query;
    const where = userId ? { userId } : {};

    const shortlists = await ClubShortlist.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ shortlists });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch shortlists.' });
  }
}

export async function toggleShortlist(req, res) {
  try {
    const { userId, playerId, playerName } = req.body;

    if (!userId || !playerId) {
      return res.status(400).json({ message: 'userId and playerId are required.' });
    }

    const existing = await ClubShortlist.findOne({ where: { userId, playerId } });

    if (existing) {
      await existing.destroy();
      await ClubActivity.create({
        userId,
        type: 'shortlist',
        description: `Removed ${playerName || 'player'} from shortlist`,
        playerId,
      });
      return res.status(200).json({ shortlisted: false, playerId });
    }

    const entry = await ClubShortlist.create({ userId, playerId });
    await ClubActivity.create({
      userId,
      type: 'shortlist',
      description: `Added ${playerName || 'player'} to shortlist`,
      playerId,
    });

    return res.status(201).json({ shortlisted: true, entry });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update shortlist.' });
  }
}

export async function getActivities(req, res) {
  try {
    const { userId } = req.query;
    const where = userId ? { userId } : {};

    const activities = await ClubActivity.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 25,
    });

    return res.status(200).json({ activities });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch activities.' });
  }
}

export async function createActivity(req, res) {
  try {
    const { userId, type, description, playerId } = req.body;

    if (!userId || !description) {
      return res.status(400).json({ message: 'userId and description are required.' });
    }

    const allowedTypes = ['search', 'shortlist', 'compare', 'view', 'request'];
    const safeType = allowedTypes.includes(type) ? type : 'view';

    const activity = await ClubActivity.create({
      userId,
      type: safeType,
      description: description.slice(0, 255),
      playerId: playerId || null,
    });

    return res.status(201).json({ activity });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to log activity.' });
  }
}
