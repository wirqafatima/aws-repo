import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User.js';
import { Article } from '../models/Article.js';
import { createSlug } from './slugify.js';
import { calculateReadingTime } from './readingTime.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_blog';

const seed = async () => {
  try {
    console.log(`Connecting to ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB. Starting database seed...');

    await User.deleteMany({});
    await Article.deleteMany({});

    console.log('Cleared existing data.');

    // Create Demo Users
    const user1 = await User.create({
      name: 'Elena Rostova',
      email: 'elena@example.com',
      password: 'Password123!',
      bio: 'Staff Systems Architect & Tech Writer. Passionate about distributed systems, cloud computing, and developer ergonomics.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      role: 'admin',
    });

    const user2 = await User.create({
      name: 'Marcus Vance',
      email: 'marcus@example.com',
      password: 'Password123!',
      bio: 'Product Designer turned Full-Stack Engineer. Writing about UI architectures, micro-interactions, and design systems.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      role: 'user',
    });

    const sampleArticles = [
      {
        title: 'Architecting Resilient Microservices with Event Streams',
        subtitle: 'How decoupling distributed services using event-driven architectures eliminates cascading failures in high-throughput applications.',
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
        tags: ['architecture', 'backend', 'devops', 'microservices'],
        author: user1._id,
        status: 'published',
        content: `### The Inevitability of Network Failure

In distributed architectures, failures are not exceptions—they are standard operating conditions. When service $A$ makes a synchronous HTTP request to service $B$, which calls service $C$, the latency and failure probabilities compound exponentially.

\`\`\`javascript
// Synchronous chain: high blast radius
async function handleOrder(order) {
  const inventory = await inventoryService.reserve(order.items);
  const payment = await paymentService.charge(order.total);
  const notification = await notificationService.sendReceipt(order.customer);
  return { status: 'confirmed' };
}
\`\`\`

#### The Event-Driven Alternative

By introducing durable append-only logs, services communicate through immutable state changes. Service $A$ records that an event occurred and immediately acknowledges the user's action.

> **Key Takeaway**: Decoupling write paths from read-model projections allows independent scaling and zero-downtime rolling deploys.

\`\`\`javascript
// Decoupled event emission
await eventBroker.publish('OrderPlaced', {
  orderId: 'ord_987654',
  items: order.items,
  amount: order.total,
  timestamp: Date.now()
});
\`\`\`

#### Conclusion
Building resilient systems requires embracing asynchronous boundaries. Start small with non-critical pipelines before transitioning core transactional paths.`,
      },
      {
        title: 'Mastering Modern Typography and Spacing in Editorial Web Apps',
        subtitle: 'A practical framework for establishing fluid typography, harmonic baseline grids, and intentional reading experiences.',
        coverImage: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
        tags: ['design', 'frontend', 'typography', 'css'],
        author: user2._id,
        status: 'published',
        content: `### The Art of Long-Form Legibility

Reading on screens is physically demanding. Great editorial design respects human eye fatigue by establishing a strict hierarchy between display typefaces and continuous prose.

1. **Optimal Measure**: Keep paragraphs between 55 and 75 characters per line.
2. **Harmonic Line Heights**: Serifs demand 1.6 to 1.75 line-height; sans-serifs breathe comfortably at 1.5.
3. **Contrast with Restraint**: High contrast black-on-pure-white can cause glare; charcoal against warm off-white provides superior comfort.

\`\`\`css
/* Clean editorial container */
.article-prose {
  max-width: 68ch;
  line-height: 1.7;
  color: #1e293b;
  letter-spacing: -0.011em;
}
\`\`\`

Design is not simply what it looks like—it is how effortlessly the reader absorbs the idea.`,
      },
      {
        title: 'Full-Stack Performance Optimization for High-Growth Apps',
        subtitle: 'Profiling database query plans, HTTP compression strategies, and asset hydration benchmarks.',
        coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        tags: ['performance', 'fullstack', 'database', 'node'],
        author: user1._id,
        status: 'published',
        content: `### Locating the Real Bottlenecks

Premature optimization wastes engineering cycles, but unmonitored database latency quietly ruins user satisfaction.

- **Indexes**: Are your queries using compound index prefixes?
- **Projection**: Are you retrieving huge arrays or unneeded fields?
- **Gzip / Brotli**: Ensure static responses and large JSON payloads are compressed before transmission.

Always measure before and after applying optimizations!`,
      },
      {
        title: 'Draft: Upcoming Thoughts on Edge Computing and AI Workloads',
        subtitle: 'Evaluating latency profiles when dispatching small LLM models to regional edge workers.',
        coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
        tags: ['ai', 'edge', 'draft'],
        author: user2._id,
        status: 'draft',
        content: `Work in progress notes on edge inference and model quantizations...`,
      },
    ];

    for (const art of sampleArticles) {
      const slug = createSlug(art.title);
      const readingTime = calculateReadingTime(art.content);
      const article = await Article.create({
        ...art,
        slug,
        readingTime,
        viewsCount: Math.floor(Math.random() * 450) + 20,
        likes: [user1._id],
      });

      // Add a sample comment
      article.comments.push({
        user: user2._id,
        text: 'Fantastic analysis! The event decoupling pattern has solved numerous issues on our team as well.',
      });
      await article.save();
    }

    console.log('Seed completed successfully!');
    console.log('Demo Login Credentials:');
    console.log('  Admin User: elena@example.com / Password123!');
    console.log('  Regular User: marcus@example.com / Password123!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();

