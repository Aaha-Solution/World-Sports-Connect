import { Op } from 'sequelize';
import Player from '../models/Player.js';

function formatDobKey(surname, firstName, isoDate) {
  if (!isoDate) return `${surname.toUpperCase()} ${firstName}`.trim();
  const [yyyy, mm, dd] = isoDate.split('-');
  if (!yyyy || !mm || !dd) return `${surname.toUpperCase()} ${firstName}`.trim();
  return `${surname.toUpperCase()} ${firstName} ${dd}/${mm}/${yyyy}`;
}

async function generateIdNo() {
  const today = new Date().toISOString().slice(0, 10);
  const prefix = `${today}-`;

  const existing = await Player.findAll({
    attributes: ['idNo'],
    where: {
      idNo: {
        [Op.like]: `${prefix}%`,
      },
    },
  });

  let maxNum = 0;
  for (const row of existing) {
    const suffix = row.idNo.slice(prefix.length);
    const num = Number.parseInt(suffix, 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }

  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

export async function createPlayer(req, res) {
  try {
    const {
      surnameFirstNameDobKey: customKey,
      surname,
      firstName,
      dateOfBirth,
      countryOfBirth,
      cityOfBirth,
      sex,
      emailAddress,
      telephone,
      postalAddress,
      creationUpdateDate: customCreationDate,
      campaignCountry,
      campaignDate,
      idNo: customIdNo,
    } = req.body;

    if (!surname || !firstName) {
      return res.status(400).json({ message: 'Surname and First Name are required.' });
    }

    const cleanSurname = surname.trim();
    const cleanFirstName = firstName.trim();
    const surnameFirstNameDobKey =
      customKey?.trim() || formatDobKey(cleanSurname, cleanFirstName, dateOfBirth);
    const creationUpdateDate = customCreationDate || new Date().toISOString().slice(0, 10);
    const idNo = await generateIdNo();

    const player = await Player.create({
      surnameFirstNameDobKey,
      surname: cleanSurname,
      firstName: cleanFirstName,
      dateOfBirth: dateOfBirth || null,
      countryOfBirth: countryOfBirth?.trim() || null,
      cityOfBirth: cityOfBirth?.trim() || null,
      sex: sex || null,
      emailAddress: emailAddress?.trim() || null,
      telephone: telephone?.trim() || null,
      postalAddress: postalAddress?.trim() || null,
      creationUpdateDate,
      campaignCountry: campaignCountry?.trim() || null,
      campaignDate: campaignDate || null,
      idNo,
    });

    return res.status(201).json({ player });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create player.' });
  }
}

export async function getPlayers(_req, res) {
  try {
    const players = await Player.findAll({
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ players });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch players.' });
  }
}

export async function updatePlayer(req, res) {
  try {
    const player = await Player.findByPk(req.params.id);
    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }

    const {
      surnameFirstNameDobKey: customKey,
      surname,
      firstName,
      dateOfBirth,
      countryOfBirth,
      cityOfBirth,
      sex,
      emailAddress,
      telephone,
      postalAddress,
      creationUpdateDate,
      campaignCountry,
      campaignDate,
    } = req.body;

    const cleanSurname = (surname ?? player.surname).trim();
    const cleanFirstName = (firstName ?? player.firstName).trim();
    const nextDob = dateOfBirth !== undefined ? dateOfBirth : player.dateOfBirth;

    await player.update({
      surnameFirstNameDobKey:
        customKey?.trim() || formatDobKey(cleanSurname, cleanFirstName, nextDob),
      surname: cleanSurname,
      firstName: cleanFirstName,
      dateOfBirth: nextDob || null,
      countryOfBirth:
        countryOfBirth !== undefined ? countryOfBirth?.trim() || null : player.countryOfBirth,
      cityOfBirth:
        cityOfBirth !== undefined ? cityOfBirth?.trim() || null : player.cityOfBirth,
      sex: sex !== undefined ? sex || null : player.sex,
      emailAddress:
        emailAddress !== undefined ? emailAddress?.trim() || null : player.emailAddress,
      telephone: telephone !== undefined ? telephone?.trim() || null : player.telephone,
      postalAddress:
        postalAddress !== undefined ? postalAddress?.trim() || null : player.postalAddress,
      creationUpdateDate: creationUpdateDate || new Date().toISOString().slice(0, 10),
      campaignCountry:
        campaignCountry !== undefined ? campaignCountry?.trim() || null : player.campaignCountry,
      campaignDate: campaignDate !== undefined ? campaignDate || null : player.campaignDate,
    });

    return res.status(200).json({ player });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update player.' });
  }
}
