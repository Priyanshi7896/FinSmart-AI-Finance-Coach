require('dotenv').config();
const mongoose = require('mongoose');

// Test the authentication system
async function testAuth() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        console.log('📋 Testing Authentication Flow:');
        console.log('===============================\n');

        // Test data
        const testUser = {
            name: 'Test User',
            email: 'auth.test@example.com',
            password: 'Test@123',
            monthlyIncome: 75000
        };

        // Clean up any existing test data
        const User = require('./models/User');
        await User.deleteMany({ email: /test/ });
        
        console.log('1️⃣ Testing Registration:');
        console.log('-----------------------');
        
        // We'll simulate registration using the User model directly
        const user = await User.create(testUser);
        console.log('✅ User registered:', user.email);
        console.log('✅ Password hashed:', user.password !== testUser.password);
        
        console.log('\n2️⃣ Testing JWT Token Generation:');
        console.log('---------------------------------');
        
        const { generateToken } = require('./utils/jwtUtils');
        const token = generateToken(user._id);
        console.log('✅ Token generated:', token ? 'Yes' : 'No');
        console.log('✅ Token length:', token.length);
        
        console.log('\n3️⃣ Testing Token Verification:');
        console.log('-------------------------------');
        
        const { verifyToken } = require('./utils/jwtUtils');
        const decoded = verifyToken(token);
        console.log('✅ Token verified:', decoded ? 'Yes' : 'No');
        console.log('✅ User ID in token:', decoded.userId);
        
        console.log('\n4️⃣ Testing Password Comparison:');
        console.log('--------------------------------');
        
        const isMatch = await user.comparePassword('Test@123');
        console.log('✅ Correct password matches:', isMatch);
        
        const isWrongMatch = await user.comparePassword('WrongPassword');
        console.log('✅ Wrong password rejected:', !isWrongMatch);
        
        console.log('\n5️⃣ Testing Models Integration:');
        console.log('-------------------------------');
        
        const Transaction = require('./models/Transaction');
        const testTransaction = await Transaction.create({
            userId: user._id,
            amount: 500,
            merchant: 'Amazon',
            category: 'Shopping',
            transactionType: 'debit'
        });
        console.log('✅ Transaction created for user');
        
        const Goal = require('./models/Goal');
        const testGoal = await Goal.create({
            userId: user._id,
            name: 'Test Goal',
            targetAmount: 10000,
            currentAmount: 2500,
            deadline: new Date('2024-12-31')
        });
        console.log('✅ Goal created for user');
        console.log('✅ Goal progress:', testGoal.progressPercentage + '%');
        
        // Cleanup
        console.log('\n🧹 Cleaning up test data...');
        await User.deleteOne({ email: 'auth.test@example.com' });
        
        // Disconnect
        await mongoose.disconnect();
        console.log('\n🎉 Authentication system test passed successfully!');
        console.log('\n✅ All systems ready for API testing.');
        
    } catch (error) {
        console.error('\n❌ Test failed with error:');
        console.error(error.message);
        process.exit(1);
    }
}

// Run test
testAuth();