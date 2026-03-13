import cron from "node-cron";
import { User } from "../models/userModel.js";

export const removeUnverifiedAccounts = () => {
  cron.schedule("*/30 * * * *", async () => {
    try {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      const userToDelete = await User.deleteMany({
        isVerified: false,
        createdAt: { $lt: thirtyMinutesAgo },
      });
    } catch (error) {
      console.error("Error removing unverified accounts: ", error);
    }
  });
};
