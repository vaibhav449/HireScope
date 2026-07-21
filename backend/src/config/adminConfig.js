const mongoose = require('mongoose');
const Admin = require('../models/admin');
require('dotenv').config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: 'admin' });
        if (existingAdmin) {
            console.log('Admin already exists');
            return;
        }

        // Create new admin
        const admin = new Admin({
            username: 'admin',
            email: 'admin@interview.com',
            password: 'admin123' // Change this in production!
        });

        await admin.save();
        console.log('Admin created successfully');
        console.log('Username: admin');
        console.log('Password: admin123');
        
    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        mongoose.disconnect();
    }
};

createAdmin();