// Import necessary packages
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

// --- CONFIGURATION ---
const app = express();
const port = 3000;
// Your connection string with the new password
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is required');
}
const dbName = 'blogDB'; // You can name your database anything
const postsCollectionName = 'posts';

// --- MIDDLEWARE ---
app.use(cors()); // Allows requests from your front-end
app.use(express.json()); // Allows the server to understand JSON data

// --- DATABASE CONNECTION ---
let db;
async function connectToDb() {
    try {
        const client = new MongoClient(mongoUri);
        await client.connect();
        db = client.db(dbName);
        console.log(`Successfully connected to MongoDB Atlas database: ${dbName}`);

        // --- START: ADDED SEED DATA LOGIC ---
        // Check if the posts collection is empty and add seed data if it is
        const postsCollection = db.collection(postsCollectionName);
        const postCount = await postsCollection.countDocuments();

        if (postCount === 0) {
            console.log('No posts found. Seeding database with sample data...');
            await postsCollection.insertMany([
                {
                    title: "My First Blog Post",
                    author: "AdminUser",
                    category: "Technology",
                    imageUrl: "https://placehold.co/800x450/e0e7ff/4338ca?text=First+Post",
                    content: "<p>This is the content of the first blog post. You can edit this post or delete it.</p><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla.</p>",
                    date: new Date(),
                    comments: [
                        {
                            id: new ObjectId(),
                            user: "Commenter1",
                            text: "This is a great first post!",
                            status: "approved",
                            replies: []
                        }
                    ]
                },
                {
                    title: "Understanding Node.js",
                    author: "AdminUser",
                    category: "Development",
                    imageUrl: "https://placehold.co/800x450/d1fae5/047857?text=Node.js",
                    content: "<p>Node.js is a powerful JavaScript runtime. This post will explore some of its features.</p><p>Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis. Fusce suscipit. Nunc feugiat mi a tellus consequat imperdiet. Vestibulum sapien. Proin quam. Etiam ultrices. Suspendisse in justo eu magna luctus suscipit.</p>",
                    date: new Date(new Date().getTime() - 86400000), // Set to one day ago
                    comments: []
                }
            ]);
            console.log('Database seeded successfully.');
        }
        // --- END: ADDED SEED DATA LOGIC ---

    } catch (err) {
        console.error('Failed to connect to MongoDB Atlas', err);
        process.exit(1); // Exit the process if DB connection fails
    }
}

// --- API ROUTES ---

// GET all posts
app.get('/api/posts', async (req, res) => {
    try {
        const posts = await db.collection(postsCollectionName).find({}).sort({ date: -1 }).toArray();
        res.json(posts);
    } catch (err) {
        res.status(500).json({ message: 'Failed to retrieve posts', error: err });
    }
});

// CREATE a new post
app.post('/api/posts', async (req, res) => {
    try {
        const newPost = {
            ...req.body,
            date: new Date(), // Set the current date
            comments: [] // Initialize with an empty comments array
        };
        const result = await db.collection(postsCollectionName).insertOne(newPost);
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: 'Failed to create post', error: err });
    }
});

// UPDATE a post
app.put('/api/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Make sure not to update the _id field
        const { _id, ...updateDataPayload } = req.body;
        const updateData = { $set: updateDataPayload };
        const result = await db.collection(postsCollectionName).updateOne({ _id: new ObjectId(id) }, updateData);
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: 'Failed to update post', error: err });
    }
});


// DELETE a post
app.delete('/api/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.collection(postsCollectionName).deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.status(204).send(); // 204 No Content
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete post', error: err });
    }
});

// CREATE a new comment on a post
app.post('/api/posts/:id/comments', async (req, res) => {
    try {
        const { id } = req.params;
        const newComment = {
            id: new ObjectId(), // Generate a unique ID for the comment
            ...req.body,
            status: 'approved',
            replies: []
        };
        const result = await db.collection(postsCollectionName).updateOne(
            { _id: new ObjectId(id) },
            { $push: { comments: newComment } }
        );
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }
        // Fetch and return the updated post
        const updatedPost = await db.collection(postsCollectionName).findOne({ _id: new ObjectId(id) });
        res.status(201).json(updatedPost);

    } catch (err) {
        res.status(500).json({ message: 'Failed to add comment', error: err });
    }
});

// --- START SERVER ---
connectToDb().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});