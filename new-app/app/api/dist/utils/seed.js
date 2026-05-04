import dotenv from 'dotenv';
import { connectDB, disconnectDB } from './db.js';
import { Category, DEFAULT_CATEGORIES } from '../models/Category.js';
dotenv.config({ path: '.env.local', override: true });
async function seed() {
    try {
        await connectDB();
        console.log('✓ Connected to MongoDB');
        // Align indexes with the current schema before inserting duplicate names
        await Category.syncIndexes();
        console.log('✓ Synced category indexes');
        // Clear existing categories
        await Category.deleteMany({});
        console.log('✓ Cleared existing categories');
        // Insert default categories
        const created = await Category.insertMany(DEFAULT_CATEGORIES);
        console.log(`✓ Created ${created.length} categories:`);
        created.forEach((cat) => {
            console.log(`  - ${cat.name} (${cat.type})`);
        });
        console.log('\n✓ Seed completed successfully');
    }
    catch (error) {
        console.error('✗ Seed failed:', error);
        process.exit(1);
    }
    finally {
        await disconnectDB();
    }
}
seed();
//# sourceMappingURL=seed.js.map