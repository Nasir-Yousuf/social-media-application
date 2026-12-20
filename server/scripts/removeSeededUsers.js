const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Follow = require('../models/Follow');
const Notification = require('../models/Notification');
const Bookmark = require('../models/Bookmark');
const TypingResult = require('../models/TypingResult');
const TypingProfile = require('../models/TypingProfile');

// Static demo accounts from server/seeds/seedData.js (excludes 'nasir' and any real users)
const SEEDED_USERNAMES = [
  'sarah_c', 'marcus_d', 'priya_k', 'elena_r', 'liam_oc',
  'aisha_m', 'david_k', 'sofia_r', 'lucas_m', 'zainab_f',
  'ethan_w', 'chloe_d', 'mateo_s', 'hannah_w', 'noah_p',
  'emily_z', 'gabriel_s', 'olivia_m', 'daniel_b', 'maya_l',
  'jackson_r', 'amira_h', 'ben_c', 'grace_t', 'kevin_n',
  'layla_m', 'sam_b', 'isabella_r', 'ryan_m', 'fatima_z',
  'tyler_s', 'ava_m', 'henry_a', 'mia_t',
];

const SEEDED_EMAILS = [
  'sarah@course518.edu', 'marcus@course518.edu', 'priya@course518.edu',
  'elena@course518.edu', 'liam@course518.edu', 'aisha@course518.edu',
  'david@course518.edu', 'sofia@course518.edu', 'lucas@course518.edu',
  'zainab@course518.edu', 'ethan@course518.edu', 'chloe@course518.edu',
  'mateo@course518.edu', 'hannah@course518.edu', 'noah@course518.edu',
  'emily@course518.edu', 'gabriel@course518.edu', 'olivia@course518.edu',
  'daniel@course518.edu', 'maya@course518.edu', 'jackson@course518.edu',
  'amira@course518.edu', 'ben@course518.edu', 'grace@course518.edu',
  'kevin@course518.edu', 'layla@course518.edu', 'sam@course518.edu',
  'isabella@course518.edu', 'ryan@course518.edu', 'fatima@course518.edu',
  'tyler@course518.edu', 'ava@course518.edu', 'henry@course518.edu',
  'mia@course518.edu',
];

async function removeSeededUsers({ dryRun = false } = {}) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI not found in environment.');
  }

  console.log(`Connecting to MongoDB...${dryRun ? ' (DRY RUN)' : ''}`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log('Connected to MongoDB:', mongoose.connection.host);

  try {
    const seededUsers = await User.find({
      $or: [
        {
          username: { $in: SEEDED_USERNAMES },
          email: { $in: SEEDED_EMAILS },
        },
        {
          username: /^guest_\d+$/,
          email: /@clearfeed\.local$/,
        },
        {
          username: 'owenzhang',
        },
      ],
      role: { $ne: 'admin' },
      isAi: { $ne: true },
    }).select('_id username email');

    const ids = seededUsers.map((u) => u._id);
    console.log(`Found ${ids.length} seeded/extra-guest/spam users (single 'guest' account is preserved).`);

    if (ids.length === 0) {
      console.log('Nothing to remove.');
      return;
    }

    if (dryRun) {
      console.log('Users that would be deleted:');
      console.log(seededUsers.map((u) => `${u.username} <${u.email}>`).join('\n'));
      return;
    }

    const [
      postsRes,
      commentsRes,
      likesRes,
      followsRes,
      notifsRes,
      bookmarksRes,
      typingResultsRes,
      typingProfilesRes,
      usersRes,
    ] = await Promise.all([
      Post.deleteMany({ author: { $in: ids } }),
      Comment.deleteMany({ author: { $in: ids } }),
      Like.deleteMany({ user: { $in: ids } }),
      Follow.deleteMany({ $or: [{ follower: { $in: ids } }, { following: { $in: ids } }] }),
      Notification.deleteMany({ $or: [{ recipient: { $in: ids } }, { sender: { $in: ids } }] }),
      Bookmark.deleteMany({ user: { $in: ids } }),
      TypingResult.deleteMany({ user: { $in: ids } }),
      TypingProfile.deleteMany({ user: { $in: ids } }),
      User.deleteMany({ _id: { $in: ids } }),
    ]);

    console.log('✅ Removed seeded demo users and their associated records:');
    console.table({
      Users: usersRes.deletedCount,
      Posts: postsRes.deletedCount,
      Comments: commentsRes.deletedCount,
      Likes: likesRes.deletedCount,
      Follows: followsRes.deletedCount,
      Notifications: notifsRes.deletedCount,
      Bookmarks: bookmarksRes.deletedCount,
      TypingResults: typingResultsRes.deletedCount,
      TypingProfiles: typingProfilesRes.deletedCount,
    });
  } finally {
    await mongoose.disconnect();
  }
}

const dryRun = process.argv.includes('--dry-run');
removeSeededUsers({ dryRun }).catch((err) => {
  console.error('❌ Failed to remove seeded users:', err.message);
  process.exit(1);
});
