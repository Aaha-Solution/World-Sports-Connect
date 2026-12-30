import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import Player from './Player.js';

const PlayerMedia = sequelize.define(
  'PlayerMedia',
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
        model: 'players',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    idNo: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    surnameFirstNameDobKey: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    campaignCountry: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    campaignDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    mediaType: {
      type: DataTypes.ENUM('image', 'video'),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(180),
      allowNull: true,
    },
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    fileData: {
      type: DataTypes.BLOB('long'),
      allowNull: false,
    },
  },
  {
    tableName: 'player_media',
    timestamps: true,
  }
);

Player.hasMany(PlayerMedia, {
  foreignKey: 'playerId',
  as: 'media',
  onDelete: 'CASCADE',
});

PlayerMedia.belongsTo(Player, {
  foreignKey: 'playerId',
  as: 'player',
});

export default PlayerMedia;
