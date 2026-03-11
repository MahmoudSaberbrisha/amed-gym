const { GymSubscription, Branch, Employee, Member, GymSubscriptionType, User } = require("../Model/index");
const { Op } = require("sequelize");
const { createSubscriptionJournalEntry } = require("../utils/subscriptionAccountingHelper");

// Get all subscriptions
exports.getAllSubscriptions = async (req, res) => {
  try {
    const { search, branchId, subscriptionType, status, isSpecial, memberId } = req.query;
    
    const where = {};
    if (search) {
      where[Op.or] = [
        { customerName: { [Op.like]: `%${search}%` } },
        { subscriptionNumber: { [Op.like]: `%${search}%` } },
        { receiptNumber: { [Op.like]: `%${search}%` } },
      ];
    }
    if (branchId) {
      where.branchId = branchId;
    }
    if (subscriptionType) {
      where.subscriptionType = subscriptionType;
    }
    if (status) {
      where.status = status;
    } else {
      // Calculate status based on dates
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      // We'll filter in memory or use a more complex query
    }
    // إضافة فلترة memberId إذا كان موجوداً
    if (memberId) {
      where.memberId = parseInt(memberId);
    }

    // معالجة isSpecial مع معالجة الخطأ في حالة عدم وجود العمود
    if (typeof isSpecial !== "undefined" && isSpecial !== null && isSpecial !== "") {
      if (isSpecial === "false" || isSpecial === false) {
        where.isSpecial = false;
      } else if (isSpecial === "true" || isSpecial === true) {
        where.isSpecial = true;
    }
    }

    let subscriptions;
    try {
      subscriptions = await GymSubscription.findAll({
        where,
        include: [
          { model: Branch, as: "branch", attributes: ["id", "arabicName", "englishName"] },
          { model: Employee, as: "employee", attributes: ["id", "arabicName", "englishName", "employeeCode"] },
        ],
        order: [["createdAt", "DESC"]],
      });
    } catch (dbError) {
      // إذا كان الخطأ بسبب عدم وجود العمود isSpecial، نعيد المحاولة بدون الفلتر
      if (dbError.name === 'SequelizeDatabaseError' && dbError.original && dbError.original.sqlMessage && dbError.original.sqlMessage.includes('isSpecial')) {
        console.warn("isSpecial column does not exist in database, ignoring filter");
        delete where.isSpecial;
        subscriptions = await GymSubscription.findAll({
      where,
      include: [
        { model: Branch, as: "branch", attributes: ["id", "arabicName", "englishName"] },
        { model: Employee, as: "employee", attributes: ["id", "arabicName", "englishName", "employeeCode"] },
      ],
      order: [["createdAt", "DESC"]],
    });
      } else {
        throw dbError; // إذا كان الخطأ لأسباب أخرى، نرميه
      }
    }

    // Calculate status if not provided
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const subscriptionsWithStatus = subscriptions.map(sub => {
      const startDate = new Date(sub.subscriptionStartDate);
      const endDate = new Date(sub.subscriptionEndDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      let status = sub.status;
      if (today < startDate) {
        status = "upcoming";
      } else if (today > endDate) {
        status = "expired";
      } else {
        status = "active";
      }
      
      return { ...sub.toJSON(), status };
    });

    res.json({
      success: true,
      data: subscriptionsWithStatus,
      count: subscriptionsWithStatus.length,
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subscriptions",
      error: error.message,
    });
  }
};

// Get subscription by ID
exports.getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await GymSubscription.findByPk(id, {
      include: [
        { model: Branch, as: "branch" },
        { model: Employee, as: "employee" },
      ],
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subscription",
      error: error.message,
    });
  }
};

// Create subscription
exports.createSubscription = async (req, res) => {
  try {
    console.log('📥 بيانات الاشتراك المستلمة:', req.body);
    console.log('📥 memberId received:', req.body.memberId, 'type:', typeof req.body.memberId);

    // تحضير البيانات
    let subscriptionData = { ...req.body };

    // Set registrationDate to today if not provided (required field)
    if (!subscriptionData.registrationDate || subscriptionData.registrationDate === "") {
      subscriptionData.registrationDate = new Date().toISOString().split('T')[0];
    }

    // دعم Format الجديد: startDate, subscriptionTypeId, memberId
    if (subscriptionData.startDate && subscriptionData.subscriptionTypeId && subscriptionData.memberId) {
      try {
        // التحقق من أن memberId ليس string فارغ
        if (subscriptionData.memberId === "" || subscriptionData.memberId === null || subscriptionData.memberId === undefined) {
          return res.status(400).json({
            success: false,
            message: "memberId is required",
          });
        }

        // تحويل memberId إلى integer
        const memberId = parseInt(subscriptionData.memberId);
        const subscriptionTypeId = parseInt(subscriptionData.subscriptionTypeId);

        if (isNaN(memberId) || memberId <= 0) {
          console.log('❌ Invalid memberId:', subscriptionData.memberId, 'parsed as:', memberId);
          return res.status(400).json({
            success: false,
            message: `Invalid memberId: ${subscriptionData.memberId}`,
          });
        }

        if (isNaN(subscriptionTypeId) || subscriptionTypeId <= 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid subscriptionTypeId",
          });
        }

        console.log('🔍 Looking for subscription type ID:', subscriptionTypeId);
        // جلب بيانات نوع الاشتراك
        const subscriptionType = await GymSubscriptionType.findByPk(subscriptionTypeId);
        if (!subscriptionType) {
          console.log('❌ Subscription type not found');
          return res.status(400).json({
            success: false,
            message: "Subscription type not found",
          });
        }
        console.log('✅ Subscription type found:', subscriptionType.name);

        console.log('🔍 Looking for member...');
        
        // محاولة البحث عن Member باستخدام ID أولاً
        let member = await Member.findByPk(memberId);
        
        // إذا لم يتم العثور عليه، حاول البحث باستخدام User ID (memberId قد يكون User ID)
        if (!member) {
          console.log('⚠️ Member not found with ID, trying to find by User ID...');
          // البحث عن User أولاً
          const user = await User.findByPk(memberId);
          if (user && user.phoneNumber) {
            console.log('🔍 User found, searching for Member by phone:', user.phoneNumber);
            // تنظيف رقم الهاتف
            const cleanPhone = user.phoneNumber.trim().replace(/[\s\-\(\)\+]/g, '');
            // البحث عن Member برقم الهاتف
            member = await Member.findOne({
              where: {
                [Op.or]: [
                  { phone: cleanPhone },
                  { phone: cleanPhone.startsWith('0') ? cleanPhone.substring(1) : '0' + cleanPhone }
                ]
              }
            });
          }
        }
        
        if (!member) {
          console.log('❌ Member not found');
          return res.status(400).json({
            success: false,
            message: `Member not found. Please create a member first.`,
          });
        }
        console.log('✅ Member found:', member.name, 'ID:', member.id);

        // تحويل البيانات
        subscriptionData.subscriptionStartDate = subscriptionData.startDate;
        subscriptionData.branchId = member.branchId;
        subscriptionData.customerName = member.name;
        subscriptionData.subscriptionType = subscriptionType.name;
        subscriptionData.subscriptionValue = subscriptionType.price;
        subscriptionData.memberId = member.id; // استخدام Member ID الصحيح

        // حساب تاريخ الانتهاء (startDate + days)
        const startDate = new Date(subscriptionData.startDate);
        const days = subscriptionType.days || 0;
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + days);
        subscriptionData.subscriptionEndDate = endDate.toISOString().split('T')[0];

        // تنظيف الحقول القديمة
        delete subscriptionData.startDate;
        delete subscriptionData.subscriptionTypeId;
      } catch (error) {
        console.error("Error converting subscription data:", error);
        return res.status(500).json({
          success: false,
          message: "Error processing subscription data",
          error: error.message,
        });
      }
    }

    // تحويل الحقول الفارغة إلى null للحقول الاختيارية
    if (subscriptionData.subscriptionStartDate === "" || subscriptionData.subscriptionStartDate === null) subscriptionData.subscriptionStartDate = null;
    if (subscriptionData.subscriptionEndDate === "" || subscriptionData.subscriptionEndDate === null) subscriptionData.subscriptionEndDate = null;
    if (subscriptionData.receiptNumber === "" || subscriptionData.receiptNumber === null) subscriptionData.receiptNumber = null;
    if (subscriptionData.employeeId === "" || subscriptionData.employeeId === null || subscriptionData.employeeId === "null") subscriptionData.employeeId = null;
    if (subscriptionData.customerName === "" || subscriptionData.customerName === null) subscriptionData.customerName = null;
    
    // معالجة الحقول الجديدة
    if (subscriptionData.categoryId === "" || subscriptionData.categoryId === null || subscriptionData.categoryId === "null") subscriptionData.categoryId = null;
    if (subscriptionData.trainerCommissionType === "" || subscriptionData.trainerCommissionType === null) subscriptionData.trainerCommissionType = "percentage";
    if (subscriptionData.trainerCommissionValue === "" || subscriptionData.trainerCommissionValue === null) subscriptionData.trainerCommissionValue = 0;
    
    // Convert subscriptionValue, discountValue, paidAmount to numbers
    if (subscriptionData.subscriptionValue) subscriptionData.subscriptionValue = parseFloat(subscriptionData.subscriptionValue) || 0;
    if (subscriptionData.discountValue) subscriptionData.discountValue = parseFloat(subscriptionData.discountValue) || 0;
    if (subscriptionData.paidAmount) subscriptionData.paidAmount = parseFloat(subscriptionData.paidAmount) || 0;
    if (subscriptionData.trainerCommissionValue) subscriptionData.trainerCommissionValue = parseFloat(subscriptionData.trainerCommissionValue) || 0;

    // تحويل الأرقام
    if (subscriptionData.branchId) subscriptionData.branchId = parseInt(subscriptionData.branchId);
    if (subscriptionData.employeeId) subscriptionData.employeeId = parseInt(subscriptionData.employeeId);
    if (subscriptionData.categoryId) subscriptionData.categoryId = parseInt(subscriptionData.categoryId);
    
    // Generate subscription number if not provided
    if (!subscriptionData.subscriptionNumber) {
      const lastGymSubscription = await GymSubscription.findOne({
        order: [["id", "DESC"]],
      });
      const nextId = lastGymSubscription ? lastGymSubscription.id + 1 : 1;
      subscriptionData.subscriptionNumber = `SUB${String(nextId).padStart(6, "0")}`;
    }

    // Validate required fields
    if (!subscriptionData.branchId || !subscriptionData.customerName || !subscriptionData.subscriptionStartDate || !subscriptionData.subscriptionEndDate) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: branchId, customerName, subscriptionStartDate, and subscriptionEndDate are required",
      });
    }

    // Flag to تمييز الاشتراكات الخاصة عن العادية
    if (typeof subscriptionData.isSpecial === "undefined" || subscriptionData.isSpecial === null) {
      subscriptionData.isSpecial = false;
    } else {
      subscriptionData.isSpecial = subscriptionData.isSpecial === true || subscriptionData.isSpecial === "true";
    }

    // Calculate remaining amount
    const subscriptionValue = parseFloat(subscriptionData.subscriptionValue) || 0;
    const discountValue = subscriptionData.discountEnabled ? (parseFloat(subscriptionData.discountValue) || 0) : 0;
    const paidAmount = parseFloat(subscriptionData.paidAmount) || 0;
    subscriptionData.remainingAmount = subscriptionValue - discountValue - paidAmount;

    // Calculate status (only if not provided in request)
    if (!subscriptionData.status) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(subscriptionData.subscriptionStartDate);
      const endDate = new Date(subscriptionData.subscriptionEndDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      if (today < startDate) {
        subscriptionData.status = "upcoming";
      } else if (today > endDate) {
        subscriptionData.status = "expired";
      } else {
        subscriptionData.status = "active";
      }
    }

    console.log('📝 بيانات الاشتراك بعد المعالجة:', subscriptionData);
    console.log('💾 محاولة إنشاء الاشتراك في قاعدة البيانات...');
    
    const subscription = await GymSubscription.create(subscriptionData);
    
    const subscriptionWithRelations = await GymSubscription.findByPk(subscription.id, {
      include: [
        { model: Branch, as: "branch" },
        { model: Employee, as: "employee" },
      ],
    });

    // إنشاء إشعار تلقائي للعضو عند إنشاء اشتراك جديد
    const { createNotification } = require("./appManagementController");
    if (subscription.memberId) {
      await createNotification({
        notificationType: "subscription",
        receiverId: subscription.memberId,
        receiverType: "member",
        title: "اشتراك جديد",
        content: `تم إنشاء اشتراك جديد لك في ${subscriptionWithRelations.branch?.name || "الصالة"}`,
        relatedItemId: subscription.id,
        relatedItemType: "GymSubscription",
        priority: "normal",
      });
    }

    // إنشاء القيد المحاسبي التلقائي
    try {
      const subscriptionType = subscriptionData.isSpecial ? "special" : "normal";
      await createSubscriptionJournalEntry(
        {
          subscriptionNumber: subscription.subscriptionNumber,
          paidAmount: subscription.paidAmount,
          subscriptionValue: subscription.subscriptionValue,
          discountValue: subscription.discountValue,
          paymentMethod: subscription.paymentMethod || "cash",
          branchId: subscription.branchId,
          createdBy: req.user?.id || subscriptionData.createdBy || null,
          registrationDate: subscription.registrationDate,
        },
        subscriptionType
      );
    } catch (accountingError) {
      console.error("⚠️ Error creating accounting entry (subscription will still be created):", accountingError);
      // Don't fail the subscription creation if accounting fails
      // The subscription is already created, just log the error
    }

    res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      data: subscriptionWithRelations,
    });
  } catch (error) {
    console.error("❌ Error creating subscription:", error);
    console.error("❌ Error details:", {
      message: error.message,
      name: error.name,
      errors: error.errors,
      stack: error.stack
    });
    
    // Handle Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => err.message).join(', ');
      return res.status(400).json({
        success: false,
        message: `Validation error: ${validationErrors}`,
        errors: error.errors
      });
    }

    // Handle Sequelize unique constraint errors
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: `Duplicate entry: ${error.errors[0]?.message || 'This value already exists'}`,
      });
    }

    // Handle foreign key constraint errors
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({
        success: false,
        message: `Invalid reference: The selected branch or employee does not exist`,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error creating subscription",
      error: error.message,
    });
  }
};

// Update subscription
exports.updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await GymSubscription.findByPk(id);
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    // معالجة الحقول الجديدة
    const updateData = req.body;
    if (updateData.categoryId === "" || updateData.categoryId === null || updateData.categoryId === "null") updateData.categoryId = null;
    if (updateData.trainerCommissionType === "" || updateData.trainerCommissionType === null) updateData.trainerCommissionType = "percentage";
    if (updateData.trainerCommissionValue === "" || updateData.trainerCommissionValue === null) updateData.trainerCommissionValue = 0;
    
    // تحويل الأرقام
    if (updateData.categoryId) updateData.categoryId = parseInt(updateData.categoryId);
    if (updateData.trainerCommissionValue) updateData.trainerCommissionValue = parseFloat(updateData.trainerCommissionValue) || 0;

    // Recalculate remaining amount if values changed
    if (updateData.subscriptionValue !== undefined || updateData.discountValue !== undefined || updateData.paidAmount !== undefined) {
      const subscriptionValue = parseFloat(updateData.subscriptionValue || subscription.subscriptionValue) || 0;
      const discountValue = updateData.discountEnabled ? (parseFloat(updateData.discountValue || subscription.discountValue) || 0) : 0;
      const paidAmount = parseFloat(updateData.paidAmount || subscription.paidAmount) || 0;
      updateData.remainingAmount = subscriptionValue - discountValue - paidAmount;
    }

    // Recalculate status if dates changed
    if (updateData.subscriptionStartDate || updateData.subscriptionEndDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(updateData.subscriptionStartDate || subscription.subscriptionStartDate);
      const endDate = new Date(updateData.subscriptionEndDate || subscription.subscriptionEndDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      if (today < startDate) {
        updateData.status = "upcoming";
      } else if (today > endDate) {
        updateData.status = "expired";
      } else {
        updateData.status = "active";
      }
    }

    await subscription.update(updateData);
    
    const subscriptionWithRelations = await GymSubscription.findByPk(id, {
      include: [
        { model: Branch, as: "branch" },
        { model: Employee, as: "employee" },
      ],
    });

    res.json({
      success: true,
      message: "Subscription updated successfully",
      data: subscriptionWithRelations,
    });
  } catch (error) {
    console.error("Error updating subscription:", error);
    res.status(500).json({
      success: false,
      message: "Error updating subscription",
      error: error.message,
    });
  }
};

// Delete subscription
exports.deleteSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await GymSubscription.findByPk(id);
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    await subscription.destroy();

    res.json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting subscription:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting subscription",
      error: error.message,
    });
  }
};

// Get subscription statistics
exports.getSubscriptionStatistics = async (req, res) => {
  try {
    const { isSpecial } = req.query;

    const where = {};
    // معالجة isSpecial فقط إذا كان موجوداً في الـ query
    // إذا كان العمود غير موجود في قاعدة البيانات، سيتم تجاهله تلقائياً في catch
    if (typeof isSpecial !== "undefined" && isSpecial !== null && isSpecial !== "") {
      // معالجة isSpecial بشكل صحيح سواء كانت "true", "false", true, false
      if (isSpecial === "false" || isSpecial === false) {
        where.isSpecial = false;
      } else if (isSpecial === "true" || isSpecial === true) {
        where.isSpecial = true;
    }
    }

    let subscriptions;
    try {
      subscriptions = await GymSubscription.findAll({ where });
    } catch (dbError) {
      // إذا كان الخطأ بسبب عدم وجود العمود isSpecial، نعيد المحاولة بدون الفلتر
      if (dbError.name === 'SequelizeDatabaseError' && dbError.original && dbError.original.sqlMessage && dbError.original.sqlMessage.includes('isSpecial')) {
        console.warn("isSpecial column does not exist in database, ignoring filter");
        delete where.isSpecial;
        subscriptions = await GymSubscription.findAll({ where });
      } else {
        throw dbError; // إذا كان الخطأ لأسباب أخرى، نرميه
      }
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let total = subscriptions.length;
    let active = 0;
    let expired = 0;
    let upcoming = 0;
    let totalValue = 0;
    let totalPaid = 0;
    let totalRemaining = 0;
    let monthlyCount = 0;
    let yearlyCount = 0;

    subscriptions.forEach(sub => {
      // التحقق من وجود التواريخ قبل معالجتها
      if (!sub.subscriptionStartDate || !sub.subscriptionEndDate) {
        return; // تخطي هذا الاشتراك إذا لم تكن التواريخ موجودة
      }

      const startDate = new Date(sub.subscriptionStartDate);
      const endDate = new Date(sub.subscriptionEndDate);
      
      // التحقق من صحة التواريخ
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return; // تخطي هذا الاشتراك إذا كانت التواريخ غير صحيحة
      }

      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      if (today < startDate) {
        upcoming++;
      } else if (today > endDate) {
        expired++;
      } else {
        active++;
      }

      totalValue += parseFloat(sub.subscriptionValue || 0);
      totalPaid += parseFloat(sub.paidAmount || 0);
      totalRemaining += parseFloat(sub.remainingAmount || 0);

      // Calculate if monthly or yearly (approximately)
      const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      if (daysDiff <= 35) {
        monthlyCount++;
      } else if (daysDiff >= 360) {
        yearlyCount++;
      }
    });

    res.json({
      success: true,
      data: {
        total,
        active,
        expired,
        upcoming,
        totalValue,
        totalPaid,
        totalRemaining,
        monthlyCount,
        yearlyCount,
      },
    });
  } catch (error) {
    console.error("Error fetching subscription statistics:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subscription statistics",
      error: error.message,
    });
  }
};
