import mongoose from 'mongoose';
export async function connectDB() {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker';
    const maxRetries = 5;
    let retries = 0;
    while (retries < maxRetries) {
        try {
            await mongoose.connect(mongoURI, {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
                retryWrites: true,
                w: 'majority',
            });
            console.log('✓ Connected to MongoDB');
            return;
        }
        catch (error) {
            retries++;
            if (retries >= maxRetries) {
                console.error('MongoDB connection failed after', maxRetries, 'attempts');
                throw error;
            }
            console.log(`Retrying MongoDB connection (${retries}/${maxRetries})...`);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }
}
export async function disconnectDB() {
    try {
        await mongoose.disconnect();
    }
    catch (error) {
        console.error('MongoDB disconnection error:', error);
        throw error;
    }
}
//# sourceMappingURL=db.js.map