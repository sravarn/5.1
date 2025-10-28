// app.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

// --- 1. Database Connection ---

async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ MongoDB connected successfully!');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        // Exit process if connection fails
        process.exit(1);
    }
}

// --- 2. Schema and Model Definition ---

// Define the Product Schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required.'],
        trim: true,
        unique: true // Ensure product names are unique
    },
    price: {
        type: Number,
        required: [true, 'Price is required.'],
        min: [0.01, 'Price must be greater than zero.']
    },
    category: {
        type: String,
        required: true,
        enum: ['Electronics', 'Apparel', 'Home Goods', 'Books'],
        default: 'Home Goods'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create the Product Model
const Product = mongoose.model('Product', productSchema);

// --- 3. CRUD Operations ---

/**
 * C (Create): Adds a new product to the database.
 * @param {object} productData - The product data (name, price, category).
 */
async function createProduct(productData) {
    try {
        console.log(`\n➡️ Attempting to create product: ${productData.name}...`);
        const newProduct = await Product.create(productData);
        console.log('✨ Product added successfully:', newProduct);
        return newProduct;
    } catch (error) {
        console.error('❌ CREATE operation failed:', error.message);
    }
}

/**
 * R (Read All): Retrieves all products from the database.
 */
async function readAllProducts() {
    try {
        console.log('\n➡️ Retrieving all products...');
        const products = await Product.find({});
        console.log(`📋 Found ${products.length} products:`);
        // Log products concisely
        products.forEach(p => console.log(`   ID: ${p._id}, Name: ${p.name}, Price: $${p.price}`));
        return products;
    } catch (error) {
        console.error('❌ READ operation failed:', error.message);
    }
}

/**
 * U (Update): Finds a product by ID and updates its properties.
 * @param {string} id - The MongoDB _id of the product to update.
 * @param {object} updateData - The fields to update (e.g., { price: 49.99 }).
 */
async function updateProduct(id, updateData) {
    try {
        console.log(`\n➡️ Attempting to update product ID: ${id}...`);
        
        // Find by ID and update. { new: true } returns the document *after* the update.
        const updatedProduct = await Product.findByIdAndUpdate(
            id, 
            updateData, 
            { new: true, runValidators: true } // runValidators ensures schema validation is performed on update
        );

        if (!updatedProduct) {
            console.log(`⚠️ Product with ID ${id} not found.`);
            return null;
        }

        console.log('🔄 Product updated successfully:', updatedProduct);
        return updatedProduct;
    } catch (error) {
        // Handle CastError for invalid ID format or validation errors
        console.error('❌ UPDATE operation failed:', error.message);
    }
}

/**
 * D (Delete): Finds a product by ID and removes it.
 * @param {string} id - The MongoDB _id of the product to delete.
 */
async function deleteProduct(id) {
    try {
        console.log(`\n➡️ Attempting to delete product ID: ${id}...`);
        
        const result = await Product.findByIdAndDelete(id);

        if (!result) {
            console.log(`⚠️ Product with ID ${id} not found.`);
            return false;
        }

        console.log(`🗑️ Product deleted successfully: ${result.name}`);
        return true;
    } catch (error) {
        // Handle CastError for invalid ID format
        console.error('❌ DELETE operation failed:', error.message);
        return false;
    }
}


// --- 4. Execution Logic (Demonstration) ---

async function runDemonstration() {
    await connectDB();

    // 1. CREATE Operations (Add Products)
    let shirt = await createProduct({ 
        name: 'Cotton T-Shirt', 
        price: 19.99, 
        category: 'Apparel' 
    });

    let phone = await createProduct({ 
        name: 'Smartphone X', 
        price: 799.00, 
        category: 'Electronics' 
    });
    
    // Demonstrate validation error (missing name)
    await createProduct({ 
        price: 5.00, 
        category: 'Books' 
    });


    // 2. READ Operation (Retrieve All)
    await readAllProducts();


    // 3
