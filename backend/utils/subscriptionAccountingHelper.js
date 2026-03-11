const { JournalEntry, JournalEntryItem, Account } = require("../Model/index");
const { Op, Sequelize } = require("sequelize");
const { ensureDefaultAccountsExist } = require("./createDefaultAccounts");

/**
 * Helper function to create accounting journal entry for subscriptions
 * @param {Object} subscriptionData - Subscription data
 * @param {string} subscriptionData.subscriptionNumber - Subscription number
 * @param {number} subscriptionData.paidAmount - Paid amount
 * @param {number} subscriptionData.subscriptionValue - Subscription value (before discount)
 * @param {number} subscriptionData.discountValue - Discount value
 * @param {string} subscriptionData.paymentMethod - Payment method (cash, card, bank, online)
 * @param {number} subscriptionData.branchId - Branch ID
 * @param {number} subscriptionData.createdBy - User ID who created the subscription
 * @param {string} subscriptionData.registrationDate - Registration date
 * @param {string} subscriptionType - Type of subscription (normal, special, time-based)
 * @returns {Promise<Object>} Created journal entry
 */
async function createSubscriptionJournalEntry(subscriptionData, subscriptionType = "normal") {
  const transaction = await JournalEntry.sequelize.transaction();
  
  try {
    const {
      subscriptionNumber,
      paidAmount,
      subscriptionValue = 0,
      discountValue = 0,
      paymentMethod = "cash",
      branchId,
      createdBy,
      registrationDate,
    } = subscriptionData;

    // Skip if paid amount is zero or negative
    const paidAmountNum = parseFloat(paidAmount) || 0;
    if (paidAmountNum <= 0) {
      console.log("⚠️ Skipping journal entry creation: paidAmount is zero or negative");
      await transaction.rollback();
      return null;
    }

    // Ensure default accounts exist before searching
    await ensureDefaultAccountsExist(branchId);

    // Find accounts based on payment method and subscription type
    const accounts = await findAccountsForSubscription(paymentMethod, branchId);
    
    if (!accounts.revenueAccount || !accounts.paymentAccount) {
      console.error("❌ Required accounts not found for subscription journal entry");
      await transaction.rollback();
      throw new Error("Required accounts not found in chart of accounts. Please configure accounts first.");
    }

    // Calculate net revenue (after discount)
    const netRevenue = paidAmountNum;
    const discountAmount = parseFloat(discountValue) || 0;

    // Generate entry number
    const entryNumber = await generateEntryNumber("daily");

    // Create journal entry items
    const items = [];

    // 1. Debit: Payment account (Cash/Bank/Card) - ما تم استلامه
    items.push({
      accountId: accounts.paymentAccount.id,
      debit: netRevenue,
      credit: 0,
      description: `Subscription payment - ${subscriptionNumber}`,
      reference: subscriptionNumber,
    });

    // 2. Credit: Revenue account - إيرادات الاشتراكات
    items.push({
      accountId: accounts.revenueAccount.id,
      debit: 0,
      credit: netRevenue,
      description: `Subscription revenue - ${subscriptionType} - ${subscriptionNumber}`,
      reference: subscriptionNumber,
    });

    // 3. If there's a discount, add discount expense account
    if (discountAmount > 0 && accounts.discountAccount) {
      items.push({
        accountId: accounts.discountAccount.id,
        debit: discountAmount,
        credit: 0,
        description: `Subscription discount - ${subscriptionNumber}`,
        reference: subscriptionNumber,
      });
      
      // Adjust revenue to show gross amount
      // Update revenue credit to include discount
      const revenueItem = items.find(item => item.accountId === accounts.revenueAccount.id);
      if (revenueItem) {
        revenueItem.credit = parseFloat(subscriptionValue) || netRevenue;
      }
    }

    // Calculate totals
    const totalDebit = items.reduce((sum, item) => sum + parseFloat(item.debit || 0), 0);
    const totalCredit = items.reduce((sum, item) => sum + parseFloat(item.credit || 0), 0);

    // Validate double entry
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      await transaction.rollback();
      throw new Error(`Debit (${totalDebit}) and Credit (${totalCredit}) must be equal`);
    }

    // Create journal entry
    const entry = await JournalEntry.create({
      entryNumber,
      entryDate: registrationDate || new Date().toISOString().split('T')[0],
      entryType: "daily",
      description: `Subscription ${subscriptionType} - ${subscriptionNumber}`,
      reference: subscriptionNumber,
      totalDebit,
      totalCredit,
      status: "posted", // Auto-post subscription entries
      branchId,
      createdBy,
      postedAt: new Date(),
      postedBy: createdBy,
    }, { transaction });

    // Create items
    const entryItems = await Promise.all(
      items.map((item, index) =>
        JournalEntryItem.create(
          {
            journalEntryId: entry.id,
            accountId: item.accountId,
            debit: parseFloat(item.debit || 0),
            credit: parseFloat(item.credit || 0),
            description: item.description,
            reference: item.reference,
            lineOrder: index + 1,
          },
          { transaction }
        )
      )
    );

    // Update account balances
    for (const item of items) {
      const account = await Account.findByPk(item.accountId, { transaction });
      if (!account) continue;

      const debitAmount = parseFloat(item.debit || 0);
      const creditAmount = parseFloat(item.credit || 0);

      // Update balance based on account type
      let balanceChange = 0;
      if (account.type === "asset" || account.type === "expense") {
        balanceChange = debitAmount - creditAmount;
      } else {
        balanceChange = creditAmount - debitAmount;
      }

      await account.update(
        {
          balance: Sequelize.literal(`balance + ${balanceChange}`),
        },
        { transaction }
      );
    }

    await transaction.commit();

    console.log(`✅ Journal entry created for subscription ${subscriptionNumber}: ${entryNumber}`);

    return entry;
  } catch (error) {
    await transaction.rollback();
    console.error("❌ Error creating subscription journal entry:", error);
    throw error;
  }
}

/**
 * Find appropriate accounts for subscription based on payment method
 * @param {string} paymentMethod - Payment method (cash, card, bank, online)
 * @param {number} branchId - Branch ID
 * @returns {Promise<Object>} Accounts object with revenueAccount, paymentAccount, discountAccount
 */
async function findAccountsForSubscription(paymentMethod, branchId) {
  const accounts = {
    revenueAccount: null,
    paymentAccount: null,
    discountAccount: null,
  };

  try {
    // Find revenue account - إيرادات الاشتراكات
    // Try to find by name/code patterns
    const revenuePatterns = [
      { name: { [Op.like]: "%إيرادات%اشتراكات%" } },
      { name: { [Op.like]: "%subscription%revenue%" } },
      { name: { [Op.like]: "%revenue%subscription%" } },
      { code: { [Op.like]: "4%" } }, // Revenue accounts usually start with 4
    ];

    for (const pattern of revenuePatterns) {
      const revenueAccount = await Account.findOne({
        where: {
          ...pattern,
          type: "revenue",
          isActive: true,
          [Op.or]: [
            { branchId: branchId },
            { branchId: null }, // General account
          ],
        },
        order: [["accountLevel", "ASC"]],
      });

      if (revenueAccount) {
        accounts.revenueAccount = revenueAccount;
        break;
      }
    }

    // If not found, try to get any revenue account
    if (!accounts.revenueAccount) {
      accounts.revenueAccount = await Account.findOne({
        where: {
          type: "revenue",
          isActive: true,
          [Op.or]: [
            { branchId: branchId },
            { branchId: null },
          ],
        },
        order: [["id", "ASC"]],
      });
    }

    // Find payment account based on payment method using specific account codes
    const paymentMethodLower = (paymentMethod || "cash").toLowerCase();
    
    // Map payment methods to specific account codes
    let targetAccountCode = null;
    
    if (paymentMethodLower === "cash" || paymentMethodLower === "نقدي") {
      // Cash account - الخزينة - Code: 121
      targetAccountCode = "121";
    } else if (paymentMethodLower === "bank" || paymentMethodLower === "تحويل بنكي" || paymentMethodLower === "bank transfer") {
      // Bank transfer account - تحويل بنكي - Code: 122
      targetAccountCode = "122";
    } else if (paymentMethodLower === "card" || paymentMethodLower === "بطاقة" || paymentMethodLower === "credit card" || paymentMethodLower === "فيزا") {
      // Card/Visa account - فيزا - Code: 124
      targetAccountCode = "124";
    } else if (paymentMethodLower === "online" || paymentMethodLower === "أونلاين" || paymentMethodLower === "دفع إلكتروني" || paymentMethodLower === "فوري") {
      // Online payment account - فوري - Code: 127
      targetAccountCode = "127";
    }
    
    // Try to find account by specific code first
    if (targetAccountCode) {
      accounts.paymentAccount = await Account.findOne({
        where: {
          code: targetAccountCode,
          isActive: true,
          [Op.or]: [
            { branchId: branchId },
            { branchId: null },
          ],
        },
      });
    }
    
    // If not found by code, fallback to pattern matching
    if (!accounts.paymentAccount) {
      if (paymentMethodLower === "cash" || paymentMethodLower === "نقدي") {
        // Cash account - الخزينة
        const cashPatterns = [
          { name: { [Op.like]: "%خزينة%" } },
          { name: { [Op.like]: "%cash%" } },
          { code: { [Op.like]: "1.01%" } },
        ];

        for (const pattern of cashPatterns) {
          const cashAccount = await Account.findOne({
            where: {
              ...pattern,
              type: "asset",
              isActive: true,
              [Op.or]: [
                { branchId: branchId },
                { branchId: null },
              ],
            },
            order: [["accountLevel", "ASC"]],
          });

          if (cashAccount) {
            accounts.paymentAccount = cashAccount;
            break;
          }
        }
      } else if (paymentMethodLower === "bank" || paymentMethodLower === "تحويل بنكي" || paymentMethodLower === "bank transfer") {
        // Bank account - حساب البنك
        const bankPatterns = [
          { name: { [Op.like]: "%بنك%" } },
          { name: { [Op.like]: "%bank%" } },
          { code: { [Op.like]: "1.02%" } },
        ];

        for (const pattern of bankPatterns) {
          const bankAccount = await Account.findOne({
            where: {
              ...pattern,
              type: "asset",
              isActive: true,
              [Op.or]: [
                { branchId: branchId },
                { branchId: null },
              ],
            },
            order: [["accountLevel", "ASC"]],
          });

          if (bankAccount) {
            accounts.paymentAccount = bankAccount;
            break;
          }
        }
      } else if (paymentMethodLower === "card" || paymentMethodLower === "بطاقة" || paymentMethodLower === "credit card" || paymentMethodLower === "فيزا") {
        // Card account - حساب البطاقات
        const cardPatterns = [
          { name: { [Op.like]: "%بطاقة%" } },
          { name: { [Op.like]: "%card%" } },
          { name: { [Op.like]: "%فيزا%" } },
          { code: { [Op.like]: "1.03%" } },
        ];

        for (const pattern of cardPatterns) {
          const cardAccount = await Account.findOne({
            where: {
              ...pattern,
              type: "asset",
              isActive: true,
              [Op.or]: [
                { branchId: branchId },
                { branchId: null },
              ],
            },
            order: [["accountLevel", "ASC"]],
          });

          if (cardAccount) {
            accounts.paymentAccount = cardAccount;
            break;
          }
        }
      } else if (paymentMethodLower === "online" || paymentMethodLower === "أونلاين" || paymentMethodLower === "دفع إلكتروني" || paymentMethodLower === "فوري") {
        // Online payment account - فوري
        const onlinePatterns = [
          { name: { [Op.like]: "%فوري%" } },
          { name: { [Op.like]: "%online%" } },
          { name: { [Op.like]: "%دفع إلكتروني%" } },
          { code: { [Op.like]: "1.04%" } },
        ];

        for (const pattern of onlinePatterns) {
          const onlineAccount = await Account.findOne({
            where: {
              ...pattern,
              type: "asset",
              isActive: true,
              [Op.or]: [
                { branchId: branchId },
                { branchId: null },
              ],
            },
            order: [["accountLevel", "ASC"]],
          });

          if (onlineAccount) {
            accounts.paymentAccount = onlineAccount;
            break;
          }
        }
      }
    }
    
    // Final fallback: get any asset account if still not found
    if (!accounts.paymentAccount) {
      accounts.paymentAccount = await Account.findOne({
        where: {
          type: "asset",
          isActive: true,
          [Op.or]: [
            { branchId: branchId },
            { branchId: null },
          ],
        },
        order: [["id", "ASC"]],
      });
    }

    // Find discount account (optional) - خصومات الاشتراكات
    const discountPatterns = [
      { name: { [Op.like]: "%خصم%اشتراك%" } },
      { name: { [Op.like]: "%discount%subscription%" } },
      { name: { [Op.like]: "%discount%" } },
    ];

    for (const pattern of discountPatterns) {
      const discountAccount = await Account.findOne({
        where: {
          ...pattern,
          type: "expense",
          isActive: true,
          [Op.or]: [
            { branchId: branchId },
            { branchId: null },
          ],
        },
        order: [["accountLevel", "ASC"]],
      });

      if (discountAccount) {
        accounts.discountAccount = discountAccount;
        break;
      }
    }

    return accounts;
  } catch (error) {
    console.error("❌ Error finding accounts for subscription:", error);
    throw error;
  }
}

/**
 * Generate journal entry number
 */
async function generateEntryNumber(entryType = "daily") {
  const prefix = entryType === "daily" ? "JE-D" : entryType === "monthly" ? "JE-M" : entryType === "annual" ? "JE-A" : "JE";
  const today = new Date();
  const dateStr = today.toISOString().split("T")[0].replace(/-/g, "");
  
  const lastEntry = await JournalEntry.findOne({
    where: {
      entryNumber: { [Op.like]: `${prefix}-${dateStr}%` },
    },
    order: [["entryNumber", "DESC"]],
  });

  let sequence = 1;
  if (lastEntry) {
    const lastSeq = parseInt(lastEntry.entryNumber.split("-").pop());
    sequence = lastSeq + 1;
  }

  return `${prefix}-${dateStr}-${sequence.toString().padStart(4, "0")}`;
}

module.exports = {
  createSubscriptionJournalEntry,
  findAccountsForSubscription,
};

