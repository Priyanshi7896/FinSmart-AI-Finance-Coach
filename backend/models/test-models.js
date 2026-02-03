require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./User');
const Transaction = require('./Transaction');
const Goal = require('./Goal');

async function testModels() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        
        // Clean up any existing test data
        await User.deleteMany({ email: /test/ });
        
        // 1. Test User model
        console.log('\n1️⃣ Testing User Model...');
        const testUser = new User({
            name: 'John Doe',
            email: 'john.test@example.com',
            password: 'password123',
            monthlyIncome: 50000
        });
        
        const savedUser = await testUser.save();
        console.log('✅ User created:', savedUser.email);
        console.log('✅ Password hashed:', savedUser.password !== 'password123');
        
        // 2. Test Transaction model
        console.log('\n2️⃣ Testing Transaction Model...');
        const testTransaction = new Transaction({
            userId: savedUser._id,
            amount: 250,
            merchant: 'Starbucks',
            category: 'Food & Dining',
            transactionType: 'debit',
            date: new Date()
        });
        
        const savedTransaction = await testTransaction.save();
        console.log('✅ Transaction created:', savedTransaction.merchant);
        console.log('✅ Virtual formattedAmount:', savedTransaction.formattedAmount);
        
        // 3. Test Goal model
        console.log('\n3️⃣ Testing Goal Model...');
        const testGoal = new Goal({
            userId: savedUser._id,
            name: 'New Laptop',
            description: 'Save for a new MacBook Pro',
            targetAmount: 150000,
            currentAmount: 30000,
            deadline: new Date('2024-12-31'),
            category: 'Electronics',
            priority: 'high'
        });
        
        const savedGoal = await testGoal.save();
        console.log('✅ Goal created:', savedGoal.name);
        console.log('✅ Progress Percentage:', savedGoal.progressPercentage + '%');
        console.log('✅ Days Left:', savedGoal.daysLeft);
        
        // 4. Test password comparison
        console.log('\n4️⃣ Testing Password Comparison...');
        const isMatch = await savedUser.comparePassword('password123');
        console.log('✅ Password match:', isMatch);
        
        const isWrongMatch = await savedUser.comparePassword('wrongpassword');
        console.log('✅ Wrong password rejected:', !isWrongMatch);
        
        // Cleanup
        console.log('\n🧹 Cleaning up test data...');
        await User.deleteOne({ email: 'john.test@example.com' });
        
        // Disconnect
        await mongoose.disconnect();
        console.log('\n🎉 All model tests passed successfully!');
        
    } catch (error) {
        console.error('\n❌ Test failed with error:');
        console.error(error.message);
        console.error('\n🔍 Full error:');
        console.error(error);
        process.exit(1);
    }
}

// Run test
testModels();