import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import Player from './Player.js';

const SportsCampaign = sequelize.define(
  'SportsCampaign',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    playerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Player,
        key: 'id',
      },
    },
    idNo: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    surnameFirstNameDobKey: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    countryOfBirth: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    cityOfBirth: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    sex: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    height: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    campaignCountry: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    campaignDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    // Technical Profile
    position: { type: DataTypes.STRING(80), allowNull: true },
    preferredFoot: { type: DataTypes.STRING(50), allowNull: true },
    explosiveness: { type: DataTypes.STRING(50), allowNull: true },
    shootingAccuracy: { type: DataTypes.STRING(50), allowNull: true },
    headingAccuracy: { type: DataTypes.STRING(50), allowNull: true },
    ballControl: { type: DataTypes.STRING(50), allowNull: true },
    teamSpirit: { type: DataTypes.STRING(50), allowNull: true },
    penalty: { type: DataTypes.STRING(50), allowNull: true },
    ballRecovery: { type: DataTypes.STRING(50), allowNull: true },
    corner: { type: DataTypes.STRING(80), allowNull: true },
    juggling: { type: DataTypes.STRING(50), allowNull: true },
    // Physical Profile
    shotPower: { type: DataTypes.STRING(50), allowNull: true },
    sprint60m: { type: DataTypes.STRING(50), allowNull: true },
    sprint100m: { type: DataTypes.STRING(50), allowNull: true },
    distanceCovered: { type: DataTypes.STRING(50), allowNull: true },
    standingStartSpeed: { type: DataTypes.STRING(50), allowNull: true },
    flyingStartSpeed: { type: DataTypes.STRING(50), allowNull: true },
    endurance: { type: DataTypes.STRING(50), allowNull: true },
  },
  {
    tableName: 'sports_campaigns',
    timestamps: true,
  }
);

export default SportsCampaign;
