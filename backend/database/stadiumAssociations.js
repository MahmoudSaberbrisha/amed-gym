const Stadium = require('../Model/stadiumModel');
const Coach = require('../Model/coachModel');
const StadiumSubscription = require('../Model/stadiumSubscriptionModel');
const StadiumSpace = require('../Model/stadiumSpaceModel');
const StadiumBooking = require('../Model/stadiumBookingModel');
const User = require('../Model/userModel');
const Branch = require('../Model/branchesModel');

// Stadium - Coach (Many-to-Many)
const StadiumCoach = require('../Model/stadiumCoachModel');

// Define associations
const defineAssociations = () => {
  // Stadium associations
  Stadium.belongsToMany(Coach, {
    through: StadiumCoach,
    foreignKey: 'stadiumId',
    otherKey: 'coachId',
    as: 'assignedCoaches'
  });

  Stadium.hasMany(StadiumSpace, {
    foreignKey: 'stadiumId',
    as: 'spaces'
  });

  Stadium.hasMany(StadiumSubscription, {
    foreignKey: 'stadiumId',
    as: 'subscriptions'
  });

  Stadium.hasMany(StadiumBooking, {
    foreignKey: 'stadiumId',
    as: 'bookings'
  });

  Stadium.belongsTo(Branch, {
    foreignKey: 'branchId',
    as: 'branch'
  });

  Stadium.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  Stadium.belongsTo(User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  // Coach associations
  Coach.belongsToMany(Stadium, {
    through: StadiumCoach,
    foreignKey: 'coachId',
    otherKey: 'stadiumId',
    as: 'stadiums'
  });

  Coach.hasMany(StadiumSubscription, {
    foreignKey: 'coachId',
    as: 'subscriptions'
  });

  Coach.hasMany(StadiumBooking, {
    foreignKey: 'coachId',
    as: 'bookings'
  });

  Coach.belongsTo(Branch, {
    foreignKey: 'branchId',
    as: 'branch'
  });

  Coach.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  Coach.belongsTo(User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  // StadiumSubscription associations
  StadiumSubscription.belongsTo(Stadium, {
    foreignKey: 'stadiumId',
    as: 'stadium'
  });

  StadiumSubscription.belongsTo(Coach, {
    foreignKey: 'coachId',
    as: 'coach'
  });

  StadiumSubscription.belongsTo(Branch, {
    foreignKey: 'branchId',
    as: 'branch'
  });

  StadiumSubscription.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  StadiumSubscription.belongsTo(User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  // StadiumSpace associations
  StadiumSpace.belongsTo(Stadium, {
    foreignKey: 'stadiumId',
    as: 'stadium'
  });

  StadiumSpace.hasMany(StadiumBooking, {
    foreignKey: 'spaceId',
    as: 'bookings'
  });

  StadiumSpace.belongsTo(Branch, {
    foreignKey: 'branchId',
    as: 'branch'
  });

  StadiumSpace.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  StadiumSpace.belongsTo(User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  // StadiumBooking associations
  StadiumBooking.belongsTo(Stadium, {
    foreignKey: 'stadiumId',
    as: 'stadium'
  });

  StadiumBooking.belongsTo(StadiumSpace, {
    foreignKey: 'spaceId',
    as: 'space'
  });

  StadiumBooking.belongsTo(Coach, {
    foreignKey: 'coachId',
    as: 'coach'
  });

  StadiumBooking.belongsTo(Branch, {
    foreignKey: 'branchId',
    as: 'branch'
  });

  StadiumBooking.belongsTo(User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  StadiumBooking.belongsTo(User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  console.log('✅ Stadium Management associations defined successfully');
};

module.exports = defineAssociations;
