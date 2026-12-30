import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import Player from './Player.js';

const PlayerCampaignHistory = sequelize.define(
  'PlayerCampaignHistory',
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
    campaignCountry: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    campaignDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    tableName: 'player_campaign_histories',
    timestamps: true,
  }
);

Player.hasMany(PlayerCampaignHistory, {
  foreignKey: 'playerId',
  as: 'campaignHistory',
  onDelete: 'CASCADE',
});

PlayerCampaignHistory.belongsTo(Player, {
  foreignKey: 'playerId',
  as: 'player',
});

export default PlayerCampaignHistory;
