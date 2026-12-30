import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';

const ClubActivity = sequelize.define(
  'ClubActivity',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    type: {
      type: DataTypes.ENUM('search', 'shortlist', 'compare', 'view', 'request'),
      allowNull: false,
      defaultValue: 'view',
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    playerId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    tableName: 'club_activities',
    timestamps: true,
  }
);

export default ClubActivity;
