const { Account } = require("../Model/index");
const { Op } = require("sequelize");

/**
 * Create default accounts for subscription accounting if they don't exist
 * @param {number} branchId - Branch ID (optional)
 * @returns {Promise<Object>} Created or found accounts
 */
async function createDefaultAccounts(branchId = null) {
  const accounts = {
    revenueAccount: null,
    cashAccount: null,
    bankAccount: null,
    cardAccount: null,
    discountAccount: null,
  };

  try {
    // 1. Create or find Revenue Account - إيرادات الاشتراكات
    const [revenueAccount] = await Account.findOrCreate({
      where: {
        name: { [Op.like]: "%إيرادات%اشتراكات%" },
        type: "revenue",
        branchId: branchId || null,
      },
      defaults: {
        code: "4.01.001",
        name: "إيرادات الاشتراكات",
        type: "revenue",
        category: "إيرادات التشغيل",
        accountLevel: "sub",
        balance: 0.00,
        isActive: true,
        description: "حساب إيرادات الاشتراكات في النادي الرياضي",
        branchId: branchId || null,
      },
    });
    accounts.revenueAccount = revenueAccount;

    // 2. Create or find Cash Account - الخزينة
    const [cashAccount] = await Account.findOrCreate({
      where: {
        name: { [Op.like]: "%خزينة%" },
        type: "asset",
        branchId: branchId || null,
      },
      defaults: {
        code: "1.01.001",
        name: "الخزينة",
        type: "asset",
        category: "الأصول المتداولة",
        accountLevel: "sub",
        balance: 0.00,
        isActive: true,
        description: "حساب الخزينة النقدية",
        branchId: branchId || null,
      },
    });
    accounts.cashAccount = cashAccount;

    // 3. Create or find Bank Account - حساب البنك
    const [bankAccount] = await Account.findOrCreate({
      where: {
        name: { [Op.like]: "%بنك%" },
        type: "asset",
        branchId: branchId || null,
      },
      defaults: {
        code: "1.02.001",
        name: "حساب البنك",
        type: "asset",
        category: "الأصول المتداولة",
        accountLevel: "sub",
        balance: 0.00,
        isActive: true,
        description: "حساب البنك للتحويلات البنكية",
        branchId: branchId || null,
      },
    });
    accounts.bankAccount = bankAccount;

    // 4. Create or find Card Account - حساب البطاقات
    const [cardAccount] = await Account.findOrCreate({
      where: {
        name: { [Op.like]: "%بطاقة%" },
        type: "asset",
        branchId: branchId || null,
      },
      defaults: {
        code: "1.03.001",
        name: "حساب البطاقات",
        type: "asset",
        category: "الأصول المتداولة",
        accountLevel: "sub",
        balance: 0.00,
        isActive: true,
        description: "حساب المدفوعات بالبطاقات",
        branchId: branchId || null,
      },
    });
    accounts.cardAccount = cardAccount;

    // 5. Create or find Discount Account - خصومات الاشتراكات (optional)
    const [discountAccount] = await Account.findOrCreate({
      where: {
        name: { [Op.like]: "%خصم%اشتراك%" },
        type: "expense",
        branchId: branchId || null,
      },
      defaults: {
        code: "5.01.001",
        name: "خصومات الاشتراكات",
        type: "expense",
        category: "المصروفات التشغيلية",
        accountLevel: "sub",
        balance: 0.00,
        isActive: true,
        description: "حساب خصومات الاشتراكات",
        branchId: branchId || null,
      },
    });
    accounts.discountAccount = discountAccount;

    console.log("✅ Default accounts created/verified successfully");
    return accounts;
  } catch (error) {
    console.error("❌ Error creating default accounts:", error);
    throw error;
  }
}

/**
 * Check if required accounts exist, create them if not
 * @param {number} branchId - Branch ID (optional)
 * @returns {Promise<boolean>} True if all accounts exist or were created
 */
async function ensureDefaultAccountsExist(branchId = null) {
  try {
    // Check if any revenue account exists
    const revenueExists = await Account.findOne({
      where: {
        type: "revenue",
        isActive: true,
        [Op.or]: [
          { branchId: branchId },
          { branchId: null },
        ],
      },
    });

    // Check if any asset account exists
    const assetExists = await Account.findOne({
      where: {
        type: "asset",
        isActive: true,
        [Op.or]: [
          { branchId: branchId },
          { branchId: null },
        ],
      },
    });

    // If accounts don't exist, create them
    if (!revenueExists || !assetExists) {
      console.log("⚠️ Required accounts not found, creating default accounts...");
      await createDefaultAccounts(branchId);
      return true;
    }

    return true;
  } catch (error) {
    console.error("❌ Error ensuring default accounts exist:", error);
    return false;
  }
}

module.exports = {
  createDefaultAccounts,
  ensureDefaultAccountsExist,
};

